// 生成宝可梦属性查询离线库（assets/poke-bank.json）。
// 数据源：PokeAPI（pokeapi.co，免费公开接口）。生成阶段一次性抓取，运行时零请求。
// 种级中文译名取 species 端点 zh-hans；形态官方 form_names 全空，只能按 slug 后缀
// 拼官方命名模式，拼不出的打进日志人工核对，补 FORM_RULES 后重跑。
// 拼音字段用 pinyin-pro 预烤：先 `npm install --no-save pinyin-pro`。
// 用法：npm install --no-save pinyin-pro && node tools/gen-poke-bank.mjs
import fs from 'node:fs';

const API = 'https://pokeapi.co/api/v2';
const OUT = 'assets/poke-bank.json';

// 18 属性：slug 与官方中文名对照，相性矩阵行列顺序以此为准
const TYPES = [
  ['normal', '一般'], ['fire', '火'], ['water', '水'], ['grass', '草'], ['electric', '电'],
  ['ice', '冰'], ['fighting', '格斗'], ['poison', '毒'], ['ground', '地面'], ['flying', '飞行'],
  ['psychic', '超能'], ['bug', '虫'], ['rock', '岩石'], ['ghost', '幽灵'], ['dragon', '龙'],
  ['dark', '恶'], ['steel', '钢'], ['fairy', '妖精'],
];
const SLUG2ZH = new Map(TYPES);
const SLUG2IDX = new Map(TYPES.map(([s], i) => [s, i]));

// 形态命名规则：slug 后缀 → 官方中文模式（{N} 为种名）。只写有把握的，其余走日志。
const FORM_RULES = [
  [/-mega-x$/, '超级{N}X'], [/-mega-y$/, '超级{N}Y'], [/-mega$/, '超级{N}'],
  [/-gmax$/, '{N}（超极巨化的样子）'],
  [/-primal$/, '原始{N}'],
  [/-origin$/, '{N}（起源形态）'],
  [/-10$/, '{N}（10%形态）'], [/-50$/, '{N}（50%形态）'], [/-complete$/, '{N}（完全体形态）'],
  [/-incarnate$/, '{N}（化身形态）'], [/-therian$/, '{N}（灵兽形态）'],
  [/-alola$/, '{N}（阿罗拉的样子）'], [/-galar$/, '{N}（伽勒尔的样子）'],
  [/-hisui$/, '{N}（洗翠的样子）'], [/-paldea$/, '{N}（帕底亚的样子）'],
  [/-day$/, '{N}（白昼的样子）'], [/-dusk$/, '{N}（黄昏的样子）'], [/-midnight$/, '{N}（黑夜的样子）'],
  [/-hangry$/, '{N}（空腹的样子）'], [/-full-belly$/, '{N}（满腹的样子）'],
  [/-school$/, '{N}（鱼群的样子）'],
  [/-sky$/, '{N}（天空形态）'],
  [/-zen$/, '{N}（达摩模式）'], [/-standard$/, '{N}（普通模式）'],
  [/-attack$/, '{N}（攻击形态）'], [/-defense$/, '{N}（防御形态）'], [/-speed$/, '{N}（速度形态）'],
  [/-resolute$/, '{N}（觉悟的样子）'],
  [/-bloodmoon$/, '{N}（血月的样子）'],
  [/-eternamax$/, '{N}（无极巨化的样子）'],
  [/-sunshine$/, '{N}（日照的样子）'], [/-rainy$/, '{N}（雨水的样子）'], [/-snowy$/, '{N}（雪云的样子）'], [/-sunny$/, '{N}（太阳的样子）'],
];

// 精确白名单：优先于通配规则（necrozma-dusk 必须先于 -dusk$ 命中，官方是「黄昏之鬃」不是「黄昏的样子」）
const FORM_EXACT = new Map([
  ['rotom-heat', '{N}（加热的样子）'], ['rotom-wash', '{N}（清洗的样子）'],
  ['rotom-frost', '{N}（结冰的样子）'], ['rotom-fan', '{N}（旋转的样子）'], ['rotom-mow', '{N}（切割的样子）'],
  ['wormadam-sandy', '{N}（沙土外衣）'], ['wormadam-trash', '{N}（垃圾外衣）'],
  ['basculin-blue-striped', '{N}（蓝条纹的样子）'], ['basculin-white-striped', '{N}（白条纹的样子）'],
  ['kyurem-black', '黑{N}'], ['kyurem-white', '白{N}'],
  ['meloetta-pirouette', '{N}（步舞形态）'],
  ['greninja-battle-bond', '{N}（羁绊的样子）'],
  ['floette-eternal', '{N}（永恒之花）'],
  ['aegislash-blade', '{N}（刀剑形态）'],
  ['meowstic-female', '{N}（雌性的样子）'], ['indeedee-female', '{N}（雌性的样子）'],
  ['oinkologne-female', '{N}（雌性的样子）'], ['basculegion-female', '{N}（雌性的样子）'],
  ['pumpkaboo-small', '{N}（小尺寸）'], ['pumpkaboo-large', '{N}（大尺寸）'], ['pumpkaboo-super', '{N}（特大尺寸）'],
  ['gourgeist-small', '{N}（小尺寸）'], ['gourgeist-large', '{N}（大尺寸）'], ['gourgeist-super', '{N}（特大尺寸）'],
  ['hoopa-unbound', '{N}（解放形态）'],
  ['oricorio-pom-pom', '{N}（啦啦队风格）'], ['oricorio-pau', '{N}（呼啦风格）'], ['oricorio-sensu', '{N}（宅宅风格）'],
  ['toxtricity-low-key', '{N}（低调的样子）'],
  ['eiscue-noice', '{N}（解冻的样子）'],
  ['zamazenta-crowned', '{N}（盾之王）'], ['zacian-crowned', '{N}（剑之王）'],
  ['urshifu-rapid-strike', '{N}（连击）'], ['urshifu-single-strike', '{N}（一击）'],
  ['squawkabilly-blue-plumage', '{N}（蓝色的羽毛）'], ['squawkabilly-yellow-plumage', '{N}（黄色的羽毛）'],
  ['squawkabilly-white-plumage', '{N}（白色的羽毛）'], ['squawkabilly-green-plumage', '{N}（绿色的羽毛）'],
  ['maushold-family-of-three', '{N}（三口之家）'],
  ['palafin-hero', '{N}（英雄的样子）'],
  ['dudunsparce-three-segment', '{N}（三节的样子）'],
  ['tatsugiri-droopy', '{N}（下垂的样子）'], ['tatsugiri-stretchy', '{N}（伸展的样子）'],
  ['gimmighoul-roaming', '{N}（漫游的样子）'],
  ['ogerpon-wellspring-mask', '{N}（碧水面具）'], ['ogerpon-hearthflame-mask', '{N}（火炉面具）'],
  ['ogerpon-cornerstone-mask', '{N}（础岩面具）'],
  ['terapagos-terastal', '{N}（太晶的样子）'], ['terapagos-stellar', '{N}（星晶的样子）'],
  ['necrozma-dusk', '{N}（黄昏之鬃）'], ['necrozma-dawn', '{N}（拂晓之鬃）'], ['necrozma-ultra', '{N}（究极的样子）'],
  ['calyrex-ice', '{N}（骑雪暴马的样子）'], ['calyrex-shadow', '{N}（骑黑马王的样子）'],
  ['tauros-paldea-combat-breed', '{N}（帕底亚的样子·战斗种）'],
  ['tauros-paldea-blaze-breed', '{N}（帕底亚的样子·火焰种）'],
  ['tauros-paldea-aqua-breed', '{N}（帕底亚的样子·水波种）'],
  ['marowak-totem', '{N}（霸主）'],
  ['absol-mega-z', '超级{N}Z'], ['garchomp-mega-z', '超级{N}Z'],
]);

// 纯装饰/特性变种噪声：属性与默认形态相同时丢弃（不同则保留打日志，人工核对）
const FORM_DROP = new Set([
  'pikachu-rock-star', 'pikachu-belle', 'pikachu-pop-star', 'pikachu-phd', 'pikachu-libre',
  'pikachu-cosplay', 'pikachu-original-cap', 'pikachu-hoenn-cap', 'pikachu-sinnoh-cap',
  'pikachu-unova-cap', 'pikachu-kalos-cap', 'pikachu-alola-cap', 'pikachu-partner-cap',
  'pikachu-starter', 'pikachu-world-cap', 'eevee-starter',
  'gumshoos-totem', 'vikavolt-totem', 'ribombee-totem', 'araquanid-totem',
  'lurantis-totem', 'salazzle-totem', 'togedemaru-totem', 'mimikyu-totem-disguised',
  'mimikyu-totem-busted', 'kommo-o-totem', 'raticate-totem', 'wishiwashi-totem',
  'zygarde-10-power-construct', 'zygarde-50-power-construct', 'rockruff-own-tempo',
  'greninja-ash', 'lucario-mega-z',
  'magearna-original', 'zarude-dada', 'cramorant-gulping', 'cramorant-gorging',
  'minior-red-meteor', 'minior-orange-meteor', 'minior-yellow-meteor', 'minior-green-meteor',
  'minior-blue-meteor', 'minior-indigo-meteor', 'minior-violet-meteor',
  'minior-red', 'minior-orange', 'minior-yellow', 'minior-green', 'minior-blue',
  'minior-indigo', 'minior-violet', 'mimikyu-busted',
  'koraidon-limited-build', 'koraidon-sprinting-build', 'koraidon-swimming-build', 'koraidon-gliding-build',
  'miraidon-low-power-mode', 'miraidon-drive-mode', 'miraidon-aquatic-mode', 'miraidon-glide-mode',
]);

function ruleName(zh, slug) {
  for (const [re, tpl] of FORM_RULES) if (re.test(slug)) return tpl.replace('{N}', zh);
  return null; // 未匹配 → 日志人工核对
}

// ---- 进化链文案表：道具 / 触发方式（生成期直接翻成中文内联，运行时零翻译）----
const ITEM_ZH = new Map([
  ['fire-stone', '火之石'], ['water-stone', '水之石'], ['thunder-stone', '雷之石'], ['leaf-stone', '叶之石'],
  ['ice-stone', '冰之石'], ['sun-stone', '日之石'], ['moon-stone', '月之石'], ['shiny-stone', '光之石'],
  ['dusk-stone', '暗之石'], ['dawn-stone', '觉醒石'], ['oval-stone', '圆形石头'],
  ['kings-rock', '王者之证'], ['metal-coat', '金属膜'], ['dragon-scale', '龙之鳞片'], ['up-grade', '升级数据'],
  ['dubious-disc', '可疑补丁'], ['protector', '护具'], ['electirizer', '电力增强器'], ['magmarizer', '熔岩增强器'],
  ['razor-claw', '锐利之爪'], ['razor-fang', '锐利之牙'], ['reaper-cloth', '灵异手帕'],
  ['deep-sea-tooth', '深海之牙'], ['deep-sea-scale', '深海鳞片'], ['prism-scale', '美丽鳞片'],
  ['sachet', '芳香袋'], ['whipped-dream', '泡沫奶油'],
  ['sweet-apple', '甜甜苹果'], ['tart-apple', '酸酸苹果'], ['syrupy-apple', '蜜蜜苹果'],
  ['cracked-pot', '破裂的茶壶'], ['chipped-pot', '缺损的茶壶'],
  ['unremarkable-teacup', '凡俗茶碗'], ['masterpiece-teacup', '杰作茶碗'],
  ['galarica-cuff', '伽勒豆蔻手环'], ['galarica-wreath', '伽勒豆蔻花环'],
  ['black-augurite', '黑奇石'], ['peat-block', '泥炭块'],
  ['auspicious-armor', '庆祝之铠'], ['malicious-armor', '咒术之铠'],
  ["leader's-crest", '首领的证明'], ['metal-alloy', '金属合金'], ['link-cable', '连接线'],
  ['strawberry-sweet', '草莓糖'],
]);
const TRIGGER_ZH = new Map([
  ['level-up', '升级'], ['use-item', '使用'], ['trade', '通信交换'], ['shed', '脱壳'],
  ['spin', '旋转'], ['tower-of-darkness', '黑暗之塔挑战'], ['tower-of-waters', '水之塔挑战'],
  ['three-critical-hits', '三次会心'], ['agile-style-move', '刚疾招式'], ['strong-style-move', '刚强招式'],
  ['recoil-damage', '反伤累积'], ['other', '特殊条件'],
  ['use-move', '使用招式'], ['take-damage', '受到伤害'], ['in-battle-level-up', '战斗中升级'],
  ['three-defeated-bisharp', '击败首领劈斧参谋'], ['meltan-candies', '美录坦糖'], ['gimmighoul-coins', '收集 999 枚硬币'],
]);
const TIME_ZH = new Map([['day', '白天'], ['night', '夜晚'], ['full-moon', '满月']]);
// 链里出现过的全部地点（PokeAPI 地点端点无中文名，人工翻表，未知值记日志）
const LOCATION_ZH = new Map([
  ['mt-coronet', '天冠山'], ['eterna-forest', '百代森林'], ['sinnoh-route-217', '217号道路'],
  ['dusty-bowl', '尘土盆地'], ['vast-poni-canyon', '波尼大峡谷'], ['mount-lanakila', '拉纳基拉山'],
]);
// 招式中文名在线缓存：known_move 抓 moves 端点的 zh-hans 官方译名（不手背，防止翻错）
const MOVE_ZH = new Map();
async function moveZh(slug) {
  if (MOVE_ZH.has(slug)) return MOVE_ZH.get(slug);
  let zh = null;
  const m = await jget(API + '/move/' + slug + '/');
  if (m && m.names) {
    zh = (m.names.find(x => x.language.name === 'zh-hans') || m.names.find(x => x.language.name === 'zh-hant') || {}).name || null;
  }
  if (!zh) chainCondUnmatched.push('move:' + slug);
  MOVE_ZH.set(slug, zh || slug);
  return zh || slug;
}

// 一条进化条件 → 中文短语；表外的长尾条件兜底英文原词并记日志（人工补表重跑）
const chainCondUnmatched = [];
function condMark(d, preMove) {
  if (!d || !d.trigger) return '';
  const parts = [];
  const tr = TRIGGER_ZH.get(d.trigger.name);
  if (tr === undefined) chainCondUnmatched.push('trigger:' + d.trigger.name);
  parts.push(tr || d.trigger.name);
  if (d.min_level) parts.push('Lv.' + d.min_level);
  if (d.min_happiness) parts.push('亲密度' + d.min_happiness);
  if (d.item) {
    const z = ITEM_ZH.get(d.item.name);
    if (z === undefined) chainCondUnmatched.push('item:' + d.item.name);
    parts.push(z || d.item.name);
  }
  if (d.held_item) {
    const z = ITEM_ZH.get(d.held_item.name);
    if (z === undefined) chainCondUnmatched.push('held:' + d.held_item.name);
    parts.push('携带' + (z || d.held_item.name));
  }
  if (d.time_of_day) {
    const z = TIME_ZH.get(d.time_of_day);
    if (z === undefined) chainCondUnmatched.push('time:' + d.time_of_day);
    parts.push(z || d.time_of_day);
  }
  // 招式官方译名在 readNode 里预抓（moveZh），这里只拼
  if (d.known_move) parts.push('已知招式' + (preMove || d.known_move.name));
  if (d.known_move_type) parts.push('招式属性' + (SLUG2ZH.get(d.known_move_type.name) || d.known_move_type.name));
  if (d.location) {
    const z = LOCATION_ZH.get(d.location.name);
    if (z === undefined) chainCondUnmatched.push('location:' + d.location.name);
    parts.push('在' + (z || d.location.name));
  }
  if (d.min_affection) parts.push('亲密程度' + d.min_affection);
  if (d.needs_overworld_rain) parts.push('雨天');
  if (d.turn_upside_down) parts.push('倒置主机');
  return parts.join('·');
}

async function jget(url, tries = 3) {
  for (let k = 0; k < tries; k++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'dsh-my-moyu/poke-bank' } });
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
    } catch (e) { /* 网络抖动，退避重试 */ }
    await new Promise(res => setTimeout(res, 500 * (k + 1)));
  }
  throw new Error('抓取失败: ' + url);
}

// 并发池：n 个工人顺序认领任务
async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) {
      const k = i++;
      out[k] = await fn(items[k], k);
    }
  }));
  return out;
}

let pinyinFn = null;
try { const m = await import('pinyin-pro'); pinyinFn = m.pinyin; }
catch { console.error('缺 pinyin-pro：先执行 npm install --no-save pinyin-pro'); process.exit(1); }

// 多音字人工覆盖表：pinyin-pro 词典没有的宝可梦专有读法（弹=炸弹 dàn、蛸=蟏蛸 xiāo）
// 值为 [全拼, 首字母]；改这里重跑即可，不必动 bank.json
const PY_FIX = {
  '瓦斯弹': ['wasidan', 'wstd'],
  '双弹瓦斯': ['shuangdanwasi', 'sdws'],
  '顽皮雷弹': ['wanpileidan', 'wpld'],
  '吼爆弹': ['houbaodan', 'hbd'],
  '拳拳蛸': ['quanquanxiao', 'qqs'],
};

// ---- 1. 相性矩阵（18×18，攻方为行，值 ∈ 0 / 0.5 / 1 / 2）----
console.log('抓取相性矩阵…');
const chart = TYPES.map(() => TYPES.map(() => 1));
for (let a = 0; a < 18; a++) {
  const td = await jget(API + '/type/' + TYPES[a][0]);
  for (const r of td.damage_relations.double_damage_to) chart[a][SLUG2IDX.get(r.name)] = 2;
  for (const r of td.damage_relations.half_damage_to) chart[a][SLUG2IDX.get(r.name)] = 0.5;
  for (const r of td.damage_relations.no_damage_to) chart[a][SLUG2IDX.get(r.name)] = 0;
}

// ---- 2. 图鉴：种 → 中文名 + 拼音 + 首字母 + 形态属性列表 ----
console.log('抓取种列表…');
const list = (await jget(API + '/pokemon-species?limit=1300')).results;
console.log('共 ' + list.length + ' 种，开始并发抓取（10 并发，预计几分钟）…');
let done = 0;
const unmatched = [];
const dropped = [];
const dex = await pool(list, 10, async (spRef) => {
  const sp = await jget(spRef.url);
  const zhRow = (sp.names || []).find(n => n.language.name === 'zh-hans') ||
    (sp.names || []).find(n => n.language.name === 'zh-hant') ||
    (sp.names || []).find(n => n.language.name === 'en');
  const zh = zhRow ? zhRow.name : sp.name;
  // 英文名单独存一份（搜索兜底 + 展示用），种名兜底照旧走中文优先
  const enRow = (sp.names || []).find(n => n.language.name === 'en');
  const en = enRow ? enRow.name : '';
  const forms = [];
  const rawForms = [];
  for (const v of sp.varieties) {
    const p = await jget(v.pokemon.url);
    if (!p || !p.types || !p.types.length) continue;
    const ts = p.types.slice().sort((x, y) => x.slot - y.slot)
      .map(x => SLUG2ZH.get(x.type.name)).filter(Boolean);
    if (!ts.length) continue;
    rawForms.push({ slug: p.name, def: v.is_default, ts });
  }
  // 先拿到默认形态属性，才能安全判丢：噪声形态只有属性一致才丢
  const defForm = rawForms.find(f => f.def);
  for (const f of rawForms) {
    if (f.def) { forms.push({ n: zh, t: f.ts }); continue; }
    if (FORM_DROP.has(f.slug)) {
      if (defForm && f.ts.join() === defForm.ts.join()) { dropped.push(f.slug); continue; }
      unmatched.push(f.slug + '（属性与默认不同，未丢）');
      forms.push({ n: zh + '·' + f.slug, t: f.ts });
      continue;
    }
    const ex = FORM_EXACT.get(f.slug);
    const fn = ex ? ex.replace('{N}', zh) : ruleName(zh, f.slug);
    if (fn === null) unmatched.push(f.slug);
    forms.push({ n: fn || zh + '·' + f.slug, t: f.ts });
  }
  done++;
  if (done % 100 === 0) console.log('  …' + done + '/' + list.length);
  return { id: +sp.id, n: zh, en,
    // ü（绿 lǜ、铝 lǚ）pinyin-pro 输出带调字符，先转 v 再滤，避免整字被删
    py: PY_FIX[zh] ? PY_FIX[zh][0] : pinyinFn(zh, { toneType: 'none', type: 'string' }).replace(/ü/g, 'v').replace(/[^a-z]/g, ''),
    ab: PY_FIX[zh] ? PY_FIX[zh][1] : pinyinFn(zh, { pattern: 'first', toneType: 'none', type: 'string' }).replace(/ü/g, 'v').replace(/[^a-z]/g, ''),
           forms };
});

// ---- 3. 进化链：540 条树，节点引用种编号，条件翻成中文短语 ----
console.log('抓取进化链列表…');
const chainsList = (await jget(API + '/evolution-chain?limit=1000')).results;
console.log('共 ' + chainsList.length + ' 条链，并发抓取…');
const readNode = async (nd) => {
  // species url 形如 https://pokeapi.co/api/v2/pokemon-species/25/ → 尾段即编号
  const sid = +nd.species.url.split('/').filter(Boolean).pop();
  const d = (nd.evolution_details && nd.evolution_details[0]) || null;
  // 招式译名预抓（moveZh 内部有缓存，全库就十来个招式，秒级）
  const preMove = d && d.known_move ? await moveZh(d.known_move.name) : null;
  // 嵌套数组：[编号, 条件短语, [子节点…]]，根节点条件恒空
  const kids = [];
  for (const k of (nd.evolves_to || [])) kids.push(await readNode(k));
  return [sid, condMark(d, preMove), kids];
};
const chains = await pool(chainsList, 10, async (ref) => {
  const j = await jget(ref.url);
  return readNode(j.chain);
});
// 校验：链节点编号必须落在图鉴里（种全在 1–1025，洗翠/Mega 等形态不占链节点）
const dexIds = new Set(dex.map(d => d.id));
const chainMiss = [];
const walkChain = (nd) => {
  if (!dexIds.has(nd[0])) chainMiss.push('#' + nd[0]);
  nd[2].forEach(walkChain);
};
chains.forEach(walkChain);

const bank = { types: TYPES.map(x => x[1]), chart, dex, chains };
fs.writeFileSync(OUT, JSON.stringify(bank));
const formCount = dex.reduce((s, d) => s + d.forms.length, 0);
console.log('完成：' + dex.length + ' 种 / ' + formCount + ' 个形态（丢弃同属性装饰形态 ' + dropped.length + ' 条），' + OUT + ' ' + fs.statSync(OUT).size + ' 字节');
if (unmatched.length) {
  console.log('\n未匹配形态 slug（人工核对后补 FORM_RULES 重跑）：');
  unmatched.forEach(s => console.log('  ' + s));
} else {
  console.log('形态命名全部命中规则。');
}
if (chainMiss.length) {
  console.log('\n进化链引用了图鉴外的编号（人工核对）：');
  chainMiss.forEach(s => console.log('  ' + s));
} else {
  console.log('进化链节点全部命中图鉴。');
}
if (chainCondUnmatched.length) {
  const uniq = [...new Set(chainCondUnmatched)];
  console.log('\n进化条件表外词（人工核对后补 ITEM_ZH/TRIGGER_ZH 重跑）：');
  uniq.forEach(s => console.log('  ' + s));
} else {
  console.log('进化条件全部命中文案表。');
}
