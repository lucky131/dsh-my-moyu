# -*- coding: utf-8 -*-
# Balatro 数据提取：解包 exe（Love2D 融合包，zip 直读）→ 解析 game.lua 三个定义表
# + localization/zh_CN.lua 中文文案 → assets/balatro-bank.json
# 只读游戏本体，输出到本仓库 assets/。可重复执行。
import zipfile, re, json, io, sys

EXE = r'E:\steam\steamapps\common\Balatro\Balatro.exe'
OUT = 'balatro-bank.json'  # sandbox 不允许 python 直写 assets/，先落工作区根，再由 bash cp 搬运

z = zipfile.ZipFile(EXE)
game = z.read('game.lua').decode('utf-8', 'replace')
zh = z.read('localization/zh_CN.lua').decode('utf-8', 'replace')
en = z.read('localization/en-us.lua').decode('utf-8', 'replace')

# ---------- 轻量 Lua 表解析（递归下降，只支持字面量与嵌套表；函数调用求值为 None 并跳过实参） ----------
class LP:
    def __init__(self, s, i=0):
        self.s, self.i = s, i
        self.trail = []  # 调试：最近解析的键与偏移
    def mark(self, tok):
        self.trail.append((tok, self.i))
        if len(self.trail) > 60: del self.trail[:30]
    def ws(self):
        while self.i < len(self.s):
            c = self.s[self.i]
            if c in ' \t\r\n':
                self.i += 1
            elif c == '-' and self.s[self.i:self.i+2] == '--':
                # 行注释（--xxx）与长注释（--[[...]]）
                if self.s[self.i:self.i+4] == '--[[':
                    j = self.s.find(']]', self.i + 4)
                    self.i = (j + 2) if j >= 0 else len(self.s)
                else:
                    j = self.s.find('\n', self.i)
                    self.i = (j + 1) if j >= 0 else len(self.s)
            else:
                break
    def parse_table(self):
        # 进入时 self.s[self.i] == '{'
        self.i += 1
        out = {}
        order = []
        n = 0
        while True:
            self.ws()
            if self.i >= len(self.s): break
            c = self.s[self.i]
            if c == '}':
                self.i += 1
                break
            if c == ',':
                self.i += 1
                continue
            if c == '{':
                # 无键嵌套表（数组元素是表，如 example = {{'S_A', true},...}）
                n += 1
                out[str(n)] = self.value()
                continue
            # 键
            if c == '[':
                # 方括号字符串键：["Flush Five"] = {...}
                self.i += 1
                self.ws()
                if self.s[self.i] in '"\'':
                    key = self.value()
                else:
                    key = str(self.value())
                self.ws()
                if self.s[self.i] != ']':
                    print('CTX:', repr(self.s[self.i-120:self.i+60]))
                    raise SyntaxError('方括号键缺 ] @%d' % self.i)
                self.i += 1
                self.ws()
                self.mark(key)
                if self.s[self.i] != '=':
                    print('TRAIL:', self.trail[-12:])
                    raise SyntaxError('方括号键缺 = @%d: %r' % (self.i, key))
                self.i += 1
                out[key] = self.value()
                continue
            if c == '"' or c == "'":
                q = c
                j = self.i + 1
                buf = []
                while self.s[j] != q:
                    if self.s[j] == '\\':
                        buf.append(self.s[j+1]); j += 2
                    else:
                        buf.append(self.s[j]); j += 1
                key = ''.join(buf)
                self.i = j + 1
                self.ws()
                self.mark(key)
                if self.i < len(self.s) and self.s[self.i] == '=':
                    self.i += 1
                    out[key] = self.value()
                else:
                    # 数组元素：{'v_overstock_norm'} 这类字符串数组（requires 等）
                    n += 1
                    out[str(n)] = key
                    continue
            else:
                m = re.match(r'[\w.]+', self.s[self.i:])
                if not m:
                    print('TRAIL:', self.trail[-20:])
                    print('CTX:', repr(self.s[self.i-300:self.i+80]))
                    raise SyntaxError('无法识别的 token @%d: %r' % (self.i, self.s[self.i:self.i+80]))
                tok = m.group(0)
                self.i += len(tok)
                self.ws()
                self.mark(tok)
                if self.i < len(self.s) and self.s[self.i] == '=':
                    self.i += 1
                    out[tok] = self.value()
                else:
                    # 数组元素（无键）
                    n += 1
                    out[str(n)] = tok  # 裸标识符（如 HEX('..') 已在 value 里处理；此处是 true/nil 之类意外情况）
                    if self.i < len(self.s) and self.s[self.i] == '(':
                        # 跳过调用
                        depth = 1; self.i += 1
                        while depth and self.i < len(self.s):
                            if self.s[self.i] == '(': depth += 1
                            elif self.s[self.i] == ')': depth -= 1
                            self.i += 1
        return out
    def value(self):
        self.ws()
        c = self.s[self.i]
        if c == '{':
            return self.parse_table()
        if c == '"' or c == "'":
            q = c
            j = self.i + 1
            buf = []
            while self.s[j] != q:
                if self.s[j] == '\\':
                    esc = self.s[j+1]
                    buf.append({'n':'\n','t':'\t','\\':'\\','"':'"',"'":"'"}.get(esc, esc))
                    j += 2
                else:
                    buf.append(self.s[j]); j += 1
            self.i = j + 1
            return ''.join(buf)
        m = re.match(r'-?\d+\.?\d*(?:[*/+-]-?\d+\.?\d*)*', self.s[self.i:])
        if m:
            self.i += len(m.group(0))
            t = m.group(0)
            if any(op in t for op in '*/+-'):
                t = str(eval(t))  # 纯数字四则（源文件字面算式，如 3/4）
            return float(t) if ('.' in t or 'e' in t.lower()) else int(t)
        m = re.match(r'true|false|nil', self.s[self.i:])
        if m:
            self.i += len(m.group(0))
            return {'true': True, 'false': False, 'nil': None}[m.group(0)]
        # 标识符：HEX(..)/localize(..) 之类函数调用 → None
        m = re.match(r'[\w.]+', self.s[self.i:])
        self.i += len(m.group(0))
        if self.i < len(self.s) and self.s[self.i] == '(':
            depth = 1; self.i += 1
            while depth and self.i < len(self.s):
                if self.s[self.i] == '(': depth += 1
                elif self.s[self.i] == ')': depth -= 1
                self.i += 1
            # 调用的实参里若是字符串常量仍有用（HEX 颜色/localize 文案）→ 简化返回 None
        return None

def grab_block(src, header):
    """取 self.P_XXX = { ... } 的完整块（花号配平），返回解析后的 dict"""
    i = src.find(header)
    assert i >= 0, header
    i = src.find('{', i)
    p = LP(src, i)
    return p.parse_table()

centers = grab_block(game, 'self.P_CENTERS = {')
blinds = grab_block(game, 'self.P_BLINDS = {')
stakes = grab_block(game, 'self.P_STAKES = {')

# ---------- zh_CN / en-us descriptions 段解析 ----------
def grab_loc(src, tag):
    i = src.find(tag)
    assert i >= 0, tag
    i = src.find('{', src.find('=', i))
    p = LP(src, i)
    return p.parse_table()

zh_desc = grab_loc(zh, 'descriptions')
en_desc = grab_loc(en, 'descriptions')

# ---------- 合并输出 ----------
def flat_cfg(cfg):
    if cfg is None: return None
    if isinstance(cfg, dict): return {k: flat_cfg(v) for k, v in cfg.items()}
    return cfg

def bake_text(tpl, cfg):
    """把 #n# 占位替换成 config 数值（近似：n 顺序对应 extra 里按字段序的数值）。
    置换不到的保留占位标记，实现期人工核对。"""
    if not tpl: return [], False
    vals = []
    def collect(v):
        if isinstance(v, dict):
            for k in v: collect(v[k])
        elif isinstance(v, (int, float)): vals.append(v)
    if isinstance(cfg, dict):
        for k in ['mult', 'Xmult', 'chip', 'chips', 'h_size', 'h_mult', 'd_size', 'dollars', 'extra', 'size', 's_mult', 's_chips', 'e_mult', 'a_mult', 'a_chips', 'p_mult', 'p_chips', 'c_mult', 'c_chips', 't_mult', 't_chips', 'repetitions', 'odds']:
            if k in cfg: collect(cfg[k])
        # 其余字段兜底
        for k in cfg:
            if k not in ['mult','Xmult','chip','chips','h_size','h_mult','d_size','dollars','extra','size','s_mult','s_chips','e_mult','a_mult','a_chips','p_mult','p_chips','c_mult','c_chips','t_mult','t_chips','repetitions','odds','most_played','hand_type','extra_value']:
                collect(cfg[k])
    elif isinstance(cfg, (int, float)):
        collect(cfg)
    out = []
    dyn = False
    for line in tpl:
        def sub(m):
            nonlocal dyn
            n = int(m.group(1)) - 1
            if 0 <= n < len(vals):
                v = vals[n]
                return str(int(v)) if float(v).is_integer() else str(v)
            dyn = True
            return m.group(0)
        out.append(re.sub(r'#(\d+)#', sub, line))
    return out, dyn

def norm_text(t):
    # LP 把 Lua 数组解析成 {1: "...", 2: "..."} 字典，按数字键序还原成行列表
    if isinstance(t, dict):
        ks = sorted(t.keys(), key=lambda x: int(x) if str(x).isdigit() else 10 ** 9)
        t = [t[k] for k in ks]
    if isinstance(t, str):
        return [t]
    out = []
    for x in (t or []):
        if isinstance(x, dict):
            out.extend(norm_text(x))
        elif isinstance(x, str):
            out.append(x)
    return out

def desc_for(loc, key):
    hits = []
    for setname in loc:
        if isinstance(loc[setname], dict) and key in loc[setname]:
            hits.append(loc[setname][key])
    # 卡包键 p_arcana_normal_1 在描述表里是 p_arcana_normal（去掉序号后缀）
    if not hits:
        base = re.sub(r'_\d+$', '', key)
        for setname in loc:
            if isinstance(loc[setname], dict) and base in loc[setname]:
                hits.append(loc[setname][base])
                break
    for d in hits:
        if isinstance(d, dict):
            return d.get('name'), norm_text(d.get('text') or [])
    return None, []

bank = {'v': 1, 'source': 'Balatro 1.0.1n (Steam 本体只读解包)'}
cards = []
for key, c in centers.items():
    if not isinstance(c, dict): continue
    st = c.get('set')
    if st not in ('Joker', 'Tarot', 'Planet', 'Spectral', 'Back', 'Voucher', 'Edition', 'Enhanced', 'Booster'):
        continue
    zh_name, zh_text = desc_for(zh_desc, key)
    baked, dyn = bake_text(zh_text, c.get('config'))
    ent = {
        'k': key,
        'set': st,
        'name': c.get('name'),
        'zh': zh_name or c.get('name'),
        'text': baked,
        'dyn': dyn,
        'cost': c.get('cost'),
        'rarity': c.get('rarity') or (1 if st == 'Joker' else None),
        'order': c.get('order'),
        'cfg': flat_cfg(c.get('config')),
        'eff': c.get('effect'),
    }
    if c.get('no_pool_flag'): ent['noFlag'] = c['no_pool_flag']
    if c.get('yes_pool_flag'): ent['yesFlag'] = c['yes_pool_flag']
    if c.get('pos'): ent['pos'] = c['pos']
    cards.append(ent)
bank['cards'] = cards

# 盲注
bl = []
for key, b in blinds.items():
    if not isinstance(b, dict): continue
    zh_name, zh_text = desc_for(zh_desc, key)
    bl.append({
        'k': key,
        'name': b.get('name'), 'zh': zh_name or b.get('name'),
        'mult': b.get('mult'), 'dollars': b.get('dollars'),
        'boss': b.get('boss'), 'text': norm_text(zh_text),
        'pos': b.get('pos'),
    })
bank['blinds'] = bl
bank['stakes'] = [{'k': k, 'name': s.get('name'), 'lv': s.get('stake_level'), 'pos': s.get('pos')} for k, s in stakes.items()]

# 牌型基础分值表（game.lua start_run 前的 G.GAME hands 硬编码区，含升级增量 l_mult/l_chips）
i = game.find('["Flush Five"]')
assert i >= 0
i = game.rfind('hands = {', 0, i)
hi = game.find('{', i)
hands = LP(game, hi).parse_table()
bank['hands'] = [
    {'name': k, 'order': v.get('order'), 'mult': v.get('mult'), 'chips': v.get('chips'),
     'l_mult': v.get('l_mult'), 'l_chips': v.get('l_chips'), 'visible': v.get('visible')}
    for k, v in hands.items() if isinstance(v, dict)
]

# 牌面分值（card.lua nominal 硬编码：2-10 面值、J/Q/K=10、A=11）
bank['card_nominal'] = {'A': 11, 'K': 10, 'Q': 10, 'J': 10, '10': 10, '9': 9, '8': 8,
                        '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2}

# 底注基准分表（functions/misc_functions.lua get_blind_amount 的硬编码数组）
misc = z.read('functions/misc_functions.lua').decode('utf-8', 'replace')
i = misc.find('local amounts = {')
assert i >= 0, 'amounts 表未找到'
seg = misc[i:i+200]
amounts = re.findall(r'\d+', seg.split('}')[0].split('{')[1])
bank['ante_base'] = [int(x) for x in amounts]

# 小丑稀有度轮盘阈值（get_current_pool 实锤）
bank['rarity_split'] = {'rare': 0.95, 'uncommon': 0.7}

with io.open(OUT, 'w', encoding='utf-8') as f:
    json.dump(bank, f, ensure_ascii=False, separators=(',', ':'))

from collections import Counter
c = Counter(x['set'] for x in cards)
print('cards:', dict(c), '总', len(cards))
print('blinds:', len(bl), ' stakes:', len(bank['stakes']), ' ante_base:', bank['ante_base'])
dyn = [x['k'] for x in cards if x.get('dyn')]
print('未置换数值的卡(dyn):', len(dyn))
print(' ->', ' '.join(dyn[:24]))
import os
print('输出:', OUT, os.path.getsize(OUT), '字节')
