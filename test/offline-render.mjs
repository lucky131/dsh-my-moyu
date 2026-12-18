// 离线单测：把 client.js 放进假环境跑一遍渲染，校验倒计时状态、设置页字段与拖动实现的结构约束。
// 用法：node test/offline-render.mjs
// 不涉及浏览器、不截图，只断言 React 元素树里的文本与属性。
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');

let mod = null;
globalThis.window = { __ModuleLoader__: { load: (m) => { mod = m; } } };
globalThis.document = {
  head: { appendChild() {} },
  createElement: () => ({ setAttribute() {}, textContent: '', parentNode: null }),
  documentElement: {},
};
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
vm.runInThisContext(code, { filename: 'client.js' });

const React = {
  Fragment: 'fragment',
  createElement: (type, props, ...kids) => ({ type, props: props || {}, kids }),
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useEffect: () => {},
  useRef: (init) => ({ current: init }),
};

const plugin = mod.factory(() => React);
if (!plugin || plugin.name !== 'work-countdown') throw new Error('factory 返回对象不对');

const seats = {};
const SEAT_NAMES = [
  'conversation.session.header.utilities',
  'shell.overlay',
  'settings.section',
  'settings.section.icon',
];
const ctx = {
  effect(fn) { fn(); },
  get(key) { if (key === 'locale') return null; return null; },
  slots: {
    inject(slot, cb) { cb(); },
    register(meta, comp) {
      if (!meta.id || typeof meta.id !== 'string') throw new Error('缺 id');
      if (SEAT_NAMES.indexOf(meta.name) < 0) throw new Error('未知席位: ' + meta.name);
      seats[meta.name] = comp;
      return () => {};
    },
  },
};
plugin.apply(ctx);
for (const need of SEAT_NAMES) {
  if (typeof seats[need] !== 'function') throw new Error('没注册席位: ' + need);
}

const ZH = {
  'label.start': '上班',
  'label.end': '下班',
  'state.before': '距上班',
  'state.down': '距下班',
  'state.done': '已下班',
  'state.rest': '休息日',
  'panel.today': '今天',
  'panel.tomorrow': '明天',
  'panel.after': '后天',
};
const t = (k) => ZH[k] || k;
const RealDate = Date;

function walk(el, out = []) {
  if (!el || typeof el !== 'object') return out;
  out.push(el);
  for (const kid of el.kids || []) walk(kid, out);
  return out;
}

// 席位回调返回的是「席位元素」，其 type 才是真正的组件；组件返回 Fragment(pill, panel)
function seatTree(slot, props) {
  const slotEl = seats[slot](props);
  return slotEl.type(slotEl.props);
}

function findPill(tree) {
  const pill = walk(tree).find((el) => el.props && typeof el.props['data-kind'] === 'string');
  if (!pill) throw new Error('没找到胶囊节点');
  return pill;
}

function renderAt(localIso) {
  const fixed = new RealDate(localIso).getTime();
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [fixed])); }
    static now() { return fixed; }
  };
  try {
    return findPill(seatTree('conversation.session.header.utilities', { ctx, t }));
  } finally {
    globalThis.Date = RealDate;
  }
}

function text(el) {
  if (el === null || el === undefined) return '';
  if (typeof el === 'string') return el;
  return (el.kids || []).map(text).join(' ');
}

let failed = 0;
const check = (ok, label, detail) => {
  if (!ok) failed += 1;
  console.log((ok ? 'PASS ' : 'FAIL ') + label + (ok || !detail ? '' : ' → ' + detail));
};

const cases = [
  // 2026-11-18 是周三
  ['2026-11-18T08:00:00', 'before', '距上班 01:00:00'],
  ['2026-11-18T10:00:00', 'work', '距下班 08:00:00'],
  ['2026-11-18T17:45:00', 'work', '距下班 00:15:00'],
  ['2026-11-18T19:00:00', 'done', '已下班'],
  // 2026-11-21 是周六
  ['2026-11-21T10:00:00', 'rest', '休息日'],
];
for (const [iso, kind, want] of cases) {
  const el = renderAt(iso);
  const got = text(el).replace(/\s+/g, ' ').trim();
  check(el.props['data-kind'] === kind && got === want, iso, 'kind=' + el.props['data-kind'] + ' text="' + got + '"');
}

const soon = renderAt('2026-11-18T17:45:00');
check(soon.props['data-tone'] === '', '快下班不再变绿（色调恒为空）', String(soon.props['data-tone']));

const tip = renderAt('2026-11-18T10:00:00').props.title;
check(tip === '上班 09:00 · 下班 18:00', '悬停提示给出班次', tip);

// 无天气数据时不该出现分隔线与天气块
const noWx = renderAt('2026-11-18T10:00:00');
check(!walk(noWx).some((el) => el.props && el.props.className === 'wcd-wx'), '无天气时不画天气块');
// 按需求去掉左侧蓝点与天气前的灰竖线，两组改为 space-evenly 均分居中
check(!walk(noWx).some((el) => el.props && el.props.className === 'wcd-sep'), '不再画天气分隔线');
check(!walk(noWx).some((el) => el.props && el.props.className === 'wcd-dot'), '不再画状态蓝点');
check(code.includes('.wcd-row1{display:flex;align-items:center;justify-content:space-evenly'),
  '第一行两组用 space-evenly 均分居中', '第一行没改成 space-evenly');

// 进度条已按需求移除：既没有节点也没有样式
check(!walk(noWx).some((el) => String(el.props && el.props.className).indexOf('wcd-progress') >= 0),
  '胶囊上没有进度条节点');
check(code.indexOf('wcd-progress') < 0, '样式里也没有进度条');

// 设置页：上班/下班/工作日/显示秒/悬浮/城市/显示天气 = 7 个控件
const page = seatTree('settings.section', { ctx, t });
const inputs = walk(page).filter((el) => el.type === 'input');
check(inputs.length === 12, '设置页 12 个输入', '实际 ' + inputs.length);
const byType = (type) => inputs.filter((el) => el.props.type === type);
const times = byType('time');
check(times.length === 2 && times[0].props.value === '09:00' && times[1].props.value === '18:00',
  '时间输入 09:00 / 18:00', times.map((x) => x.props.value).join(' / '));
const texts = byType('text');
check(texts.length === 3, '三个文本输入（工作日 + 城市 + 预猜测词组）', '实际 ' + texts.length);
check(texts[0] && texts[0].props.value === '1,2,3,4,5', '工作日输入', texts[0] && texts[0].props.value);
check(texts[1] && texts[1].props.value === '', '城市默认空', texts[1] && texts[1].props.value);
check(texts[2] && texts[2].props.value === '' && /一个,东南西北,年月日/.test(String(texts[2] && texts[2].props.placeholder)),
  '预猜测词组默认空 + 占位示例', texts[2] && JSON.stringify(texts[2].props.value) + ' / ' + String(texts[2] && texts[2].props.placeholder));
const ranges = byType('range');
const volumeRange = ranges.filter(function (el) { return el.props.value === '70'; });
check(ranges.length === 2 && volumeRange.length === 1, '音量滑杆默认 70%（另有请求超时滑杆）', ranges.map(function (el) { return el.props.value; }).join(' / '));
const checks = byType('checkbox');
check(checks.length === 5, '五个开关', '实际 ' + checks.length);
check(checks[0].props.checked === true, '显示秒默认勾选', String(checks[0] && checks[0].props.checked));
check(checks[1].props.checked === false, '悬浮胶囊默认不勾选', String(checks[1] && checks[1].props.checked));
check(checks[2].props.checked === true, '显示天气默认勾选', String(checks[2] && checks[2].props.checked));
const saveBtn = walk(page).filter((el) => el.type === 'button').pop();
check(!!saveBtn && saveBtn.props.disabled === true, '未改动时保存按钮禁用', String(saveBtn && saveBtn.props.disabled));

// 预猜测词组：配置字段、设置项、弹窗按钮、一键连猜整条链
check(code.includes("'settings.encPresets'") && code.includes('encPresetList(props.presets)') &&
  code.includes('presets: cfg.encPresets') && code.includes('guessMany(Array.from(w))') &&
  code.includes('.wcd-enc-preset{'),
  '预猜测词组整条链路都在（设置项 / 按钮行 / 一键连猜）', '缺一环');
check(!code.includes("placeholder: t('enc.ph')") && !code.includes("'enc.ph'"),
  '猜百科输入框不再有 placeholder（i18n 键一并删掉）', '还有残留');
check(code.includes("'enc.all'") && code.includes('wcd-enc-preset-all') &&
  code.includes('guessMany(chars)'),
  '快速猜词末尾有蓝色「全猜」按钮，合并所有词组的字一次猜完', '缺全猜');
// 空格过滤：词组与输入框中间的空白都清掉，空格不算字也不上按钮
check(code.includes("s.replace(/\\s+/g, '')") &&
  code.includes("String(input || '').replace(/\\s+/g, '')") &&
  code.includes('return ENC_PUNCT.indexOf(ch) >= 0 || /\\s/.test(ch)'),
  '猜百科全链路滤空格（词组、输入框、单字判定）', '空格过滤缺失');
// 正文剥外语括号：猫（英语：cat）这类泄底提示不上屏，正文句子里的正常英文不碰
check(code.includes('function encStripForeign') &&
  code.includes('var s = encStripForeign(lines[i].trim());') &&
  code.includes('var ENC_FOREIGN_LANG ='),
  '正文先剥外语括号再切段（语言标记词 + 纯外文括号两条规则）', '外语括号未过滤');

// 默认头部模式：浮窗席位必须返回 null，不能多画一颗胶囊
const floatEl = seatTree('shell.overlay', { ctx, t });
check(floatEl === null, '头部模式下浮窗席位返回 null', String(floatEl));

// —— 拖动实现的结构守卫 ——
// 曾经的事故：pointerdown 把 getBoundingClientRect() 的视口坐标直接塞进 top，
// 与「calc(标题栏 + 偏移)」的锚边坐标差一个标题栏高度（win32 = 40px），点一下就往下掉 40px。
// 现在位移只能走 transform，锚边只能走 anchorStyle，这两条不能破。
check(code.includes("style.transform = 'translate('"), '拖动只通过 transform 位移', '没找到 transform 赋值');
check(code.includes('style = anchorStyle(cfg);'), '锚边样式只由 anchorStyle(cfg) 给出', '调用方式变了');
check(!/anchorStyle\(cfg,\s*drag\)/.test(code), 'anchorStyle 不再接收拖动坐标', '仍有绝对坐标分支');
check(code.includes('s.offsetX - drag.dx') && code.includes('s.offsetX + drag.dx'), '右/左锚的水平换算都在', '缺一侧');
check(code.includes('s.offsetY - drag.dy') && code.includes('s.offsetY + drag.dy'), '下/上锚的垂直换算都在', '缺一侧');
check(code.includes('var caughtUp = !!pending') && code.includes('if (dragging) {'),
  '落点写回前保持位移、追上后同帧切换', '缺 caughtUp 同帧切换');
check(code.includes('if (!movedRef.current && (Math.abs(dx) > 3'), '点击与拖动按 3px 阈值区分', '缺阈值判断');
check(code.includes("el.addEventListener('wheel', onWheel, { passive: false })"),
  '面板滚轮用非被动原生监听（否则 preventDefault 无效）', '缺原生 wheel 监听');

// —— 本轮设计要求：宽度统一 / 首格高亮 / 隐藏滚动条 / 彩色图标 ——
check(code.includes('width:320px'), '浮窗简单页与详情面板同宽 320（够放 32px 图标 + 12px 加粗中文的 3 列按钮）', '没找到 320 宽');
check(code.includes('var W = Math.min(320'), '详情面板宽度回到 320', '宽度不是 320');
check(code.includes('rect.left + rect.width / 2 - W / 2'), '面板与卡片中线对齐（水平居中）', '还是左缘对齐');
check(code.includes("'data-first': i === 0"), '24h 首格单独标记', '缺 data-first');
check(code.includes('scrollbar-width:none') && code.includes('::-webkit-scrollbar{display:none'),
  '滚动条两条规则都隐藏', '缺一条');
check(/wcd-cell-wx[\s\S]{0,200}WeatherGlyph/.test(code), '逐小时格子：天气文字下方有图标', '图标不在文字之后');
check(/wcd-day-wx[\s\S]{0,160}WeatherGlyph/.test(code), '逐日格子同样带图标', '缺图标');
check(code.includes('const WX_COLOR') && code.includes("clear: '#F2A93B'"), '图标有独立配色表', '缺配色');
check(code.includes("'data-work': mark || 'false'") && code.includes('.wcd-cell[data-work="start"]'),
  '工作时段整点加 1px 边框', '缺标记');
check(code.includes('mm > 30 ? h + 1 : h'), '半点及以前落到较早整点（8:30 → 8:00）', '取整规则不对');
check(code.includes("panel.work.start") && code.includes("panel.work.end"),
  '边框有上班/下班说明', '缺 tooltip 文案');
check(code.includes('const HOUR_TINT') && code.includes('function hourTint') && code.includes('function hourTone'),
  '24h 每格按小时取纯色底', '缺底色表');
check(!/\.wcd-cell\[data-first="true"\]\{background/.test(code), '当前小时不再铺底色', '还留着当前小时背景');
check(code.includes('data-light="night"'), '夜间格子文字转浅色', '缺浅色文字');
check(code.includes('mask-image:linear-gradient'), '右缘渐隐改用 mask', '还是白色遮罩');

// —— 本轮：纯白卡面 / 摄氏度 / 不可选中 / 拖拽横滑 ——
check(code.includes('--wcd-bg:#fff') && code.includes('.wcd-pill,.wcd-panel,.wcd-mask,.wcd-kbd-win{'),
  '胶囊、详情面板与键盘浮窗共用同一套纯白配色', '没有共用白底变量');
check(code.includes("+ '°C'"), '温度带摄氏度单位', '还是只有 °');
check(/\.wcd-panel\{[\s\S]{0,400}user-select:none/.test(code), '面板禁止选中文字', '面板没关选中');
check(code.includes("el.addEventListener('pointerdown', onDown)") && code.includes('el.scrollLeft = pan.left - dx'),
  '横条支持按住拖拽滑动', '缺 pointer 拖拽');
check(!/\.wcd-strip\{[^}]*cursor:grab/.test(code), '横条不再用抓取光标（统一默认箭头）', '横条仍有 grab 光标');
check(code.includes('cursor:default;animation:wcd-pop'), '面板内容统一默认箭头', '面板没设 cursor:default');

// —— 本轮：OCG 用量三环 ——
check(code.includes('function UsageRing') && code.includes('strokeDashoffset'), '用量环用 dashoffset 画弧', '缺环实现');
check(code.includes("'usage.5h'") && code.includes("'usage.week'") && code.includes("'usage.month'"),
  '三窗口标签齐全', '缺标签');
check(!code.includes("isFloat && usageReady") && code.includes('className: \'wcd-usage-block\''),
  '余量只在详情面板出现，主面板不显示', '主面板还有余量渲染');
check(code.includes('body.push(usageBlock)') && /body\.push\(usageBlock\)[\s\S]{0,80}body\.push\(/.test(code),
  '详情页用量块排在天气之前', '顺序不对');
check(code.includes("'settings.usage'"), '设置页有「显示用量」开关', '缺开关');
check(code.includes('#ef4444') && code.includes('#f59e0b') && code.includes('#4c8dff'),
  '用量环按 70 / 90 分档变色', '缺档位色');
check(!/\[data-tone=/.test(code), '已移除整组 tone 样式', '还留着 tone 规则');
check(code.includes("'usage.loading'"), '提示区分「正在获取」与「未配置」', '缺 loading 文案');

// —— 宿主：凭据服务用 inject 等待，而不是点查后当成没配 ——
const hostCode = fs.readFileSync(new URL('../index.js', import.meta.url), 'utf8');
check(hostCode.includes('ctx.inject(["credentials"]'), '凭据服务用 inject 等待就绪', '仍是点查');
check(hostCode.includes('keyStatus: "loading"'), '未就绪时写 loading 而不是 missing', '缺 loading 态');
check(hostCode.includes('USAGE_RETRY_DELAYS') && hostCode.includes('1000, 2000, 4000'),
  '未就绪时有快速重试阶梯', '缺阶梯');

// —— 本轮：主面板手势 + 木鱼 ——
check(code.includes(".wcd-float{position:fixed;z-index:30;pointer-events:auto;cursor:default"),
  '主面板鼠标手势为默认箭头', '仍是抓取光标');
check(code.split('user-select:none;-webkit-user-select:none').length >= 3,
  '主面板/详情页都不支持选中文字', '缺 user-select');
check(code.includes('var KNOCK_B64 = "') && code.includes('decodeAudioData'),
  '木鱼音源内嵌 base64 并解码（零网络请求）', '缺内嵌音源');
check(code.includes('function playKnockSynth'),
  '解码失败时有合成音兜底', '缺兜底');
check(code.includes('var FishIcon = pixelIcon(ICON_BUTTON)') && /\.wcd-fish\{[^}]*cursor:pointer/.test(code),
  '木鱼图标 + pointer 手势', '缺图标或手势');
check(code.includes('@keyframes wcd-bonk') && code.includes("key: 'fish' + bonk"),
  '点击触发弹跳动画（换 key 重放）', '缺动画重放');
check(code.includes('onPointerDown: function (e) { e.stopPropagation(); }'),
  '敲木鱼不会冒泡去开合面板/启动拖动', '缺冒泡阻断');
check(code.includes("className: 'wcd-merit-layer'") && code.includes('@keyframes wcd-merit'),
  '功德飘字层与上浮动画', '缺飘字');
check(code.includes("className: 'wcd-tool wcd-fish'") && code.indexOf("className: 'wcd-fish-wrap'") < code.indexOf("className: 'wcd-tool wcd-fish'"),
  '飘字层包住木鱼且不参与重挂', '结构不对');
check(code.includes('addMerit') && code.includes('slice(-8)') && code.includes('dropMerit'),
  '连敲多条 + 动画结束自清理', '缺入队或清理');
check(code.includes("'fish.merit'") && code.includes('功德+1'),
  '文案「功德+1」已入字典', '缺文案');



// —— 卦象：数据完整性与离线保证 ——
const guaSrc = code.match(/var GUA = \[([\s\S]*?)\n    \];/);
check(!!guaSrc, '六十四卦数据已内嵌', '缺 GUA 表');
if (guaSrc) {
  const guas = eval('[' + guaSrc[1] + ']');
  check(guas.length === 64, '64 卦齐全', '实际 ' + guas.length);
  check(new Set(guas.map((g) => g[2])).size === 64, '六爻位串两两不同', '有重复');
  check(guas.every((g) => g[3] && g[4] && g[5]), '每卦都有卦象名/卦辞/白话', '有缺项');
  const by = (n) => guas.find((g) => g[0] === n);
  check(by(1)[2] === '111111' && by(2)[2] === '000000', '乾坤位串正确', '乾坤位串错');
  check(by(3)[2] === '100010' && by(3)[4].indexOf('利建侯') >= 0, '屯卦归位（不再串到蒙）', '屯卦数据仍错');
  check(by(4)[2] === '010001' && by(4)[4].indexOf('童蒙') >= 0, '蒙卦归位', '蒙卦数据仍错');
  check(by(63)[2] === '101010' && by(64)[2] === '010101', '既济/未济位串正确', '终两卦位串错');
  check(by(64)[4].indexOf('小狐') >= 0, '未济卦辞正确', '未济卦辞错');
  check(!guas.some((g) => /(?<!便)宜|无咎|不利/.test(g[5])), '白话是口语，不含文言腔', '仍有文言词');
  check(guas.every((g) => g[5].length >= 110 && g[5].indexOf('｜') < 0),
    '每卦是一整段散文（≥110 字、无分栏）', '有短文或残留分栏');
}
// 抽卦必须纯离线；全文件唯一的网络调用只能是猜百科取题（求闻百科 API）
const fetchCount = (code.match(/\bfetch\(/g) || []).length;
check(
  fetchCount === 1 && code.includes("'https://www.qiuwenbaike.cn/api.php'"),
  '抽卦不含任何网络调用（纯离线），唯一的 fetch 只给猜百科取题用',
  '发现多余的网络调用：fetch ' + fetchCount + ' 处',
);
check(code.includes('function pickGua') && code.includes('getRandomValues'), '抽签用本地系统熵池', '缺随机源');
check(code.includes('k === 0 || k === 3'), '铜钱法：老阴/老阳为动爻', '缺动爻判定');
check(code.includes('changed: find(changedPattern)'), '本卦与变卦同时查表', '缺变卦');
check(code.includes('data-move') && code.includes('.wcd-yao-row[data-move="true"]'),
  '动爻在爻图上标蓝', '缺动爻标记');
check(code.includes('gua.primary') && code.includes('gua.changed'), '弹窗标注本卦/变卦', '缺标签');
check(code.includes('changed[5]'), '变卦也带白话解读', '缺变卦白话');
check(code.includes('var TubeIcon = pixelIcon(ICON_TUBE)') && code.includes("'tube.title'"), '签筒已就位', '缺签筒');
check(code.includes('function GuaModal') && code.includes('.wcd-mask{position:fixed'), '卦象弹窗已就位', '缺弹窗');


// —— 塔罗：22 张大阿卡那 × 正逆位 ——
const tarotSrc = code.match(/var TAROT = \[([\s\S]*?)\n    \];/);
check(!!tarotSrc, '塔罗数据已内嵌', '缺 TAROT 表');
if (tarotSrc) {
  const cards = eval('[' + tarotSrc[1] + ']');
  check(cards.length === 22, '大阿卡那 22 张齐全', '实际 ' + cards.length);
  check(cards.every((c) => c.length === 4 && c[0] && c[2] && c[3]), '每张都有正位与逆位解读', '有缺项');
  check(cards.every((c) => c[2] !== c[3]), '正逆解读不重复', '有雷同');
  check(new Set(cards.map((c) => c[0])).size === 22, '牌名不重复', '有重牌');
  check(cards.every((c) => c[2].length >= 70 && c[3].length >= 70 &&
    c[2].indexOf('｜') < 0 && c[3].indexOf('｜') < 0),
    '塔罗正逆位各是一整段散文', '有短文或残留分栏');
}
check(code.includes('function pickSpread') && code.includes('rand(2) === 1') && code.includes('deck'),
  '抽三张不重复且五五开正逆', '抽牌逻辑不对');
const posSrc = code.match(/var TAROT_POS = \[([\s\S]*?)\n    \];/);
check(!!posSrc, '位置专属解读表已内嵌', '缺 TAROT_POS');
if (posSrc) {
  const body = posSrc[1];
  check((body.match(/past: \[/g) || []).length === 22, '22 张牌都有位置解读', '条数不对');
  check((body.match(/present: \[/g) || []).length === 22 && (body.match(/future: \[/g) || []).length === 22,
    '每张牌三个位置齐全', '缺位置');
  const strs = body.match(/'[^']*'/g) || [];
  check(strs.length >= 132 && strs.every((s) => s.length > 16), '132 段解读都有实质内容', '有过短占位');
}
check(code.includes('var TarotIcon = pixelIcon(ICON_TAROT)') && code.includes("'tarot.title'"), '塔罗牌图标与入口已就位', '缺图标');
check(code.includes('function TarotModal') && code.includes("'tarot.reversed'"), '塔罗弹窗已就位', '缺弹窗');
check(code.indexOf("className: 'wcd-tool wcd-tarot'") > code.indexOf("className: 'wcd-tool wcd-tube'"),
  '塔罗牌排在签筒右侧', '顺序不对');


// —— 塔罗牌面：22 张图已内嵌，逆位靠 180° 旋转 ——
const imgSrc = code.match(/var TAROT_IMG = \[([\s\S]*?)\n    \];/);
check(!!imgSrc, '22 张牌面已内嵌', '缺 TAROT_IMG');
if (imgSrc) {
  const imgs = eval('[' + imgSrc[1] + ']');
  check(imgs.length === 22, '牌面图 22 张', '实际 ' + imgs.length);
  check(imgs.every((x) => x.indexOf('data:image/png;base64,') === 0), '全部是内嵌 data URI（无外链）', '有非内嵌项');
}
check(code.includes('.wcd-tarot-img[data-rev="true"]{transform:rotate(180deg)}'), '逆位用 180° 旋转', '缺旋转样式');
check(code.indexOf('"wcd-tarot-badge"') > code.indexOf('"wcd-tarot-face"'),
  '正逆位标识在牌面下方', '标识还在标题行');
check(code.includes("src: TAROT_IMG[it.index]"), '弹窗按抽到的牌号取图', '取图逻辑不对');


// —— 黄历：宿主算、客户端只画 ——
check(hostCode.includes('vendor/lunar.cjs') && hostCode.includes('function computeAlmanac'),
  '宿主内联黄历库并本地计算', '缺黄历计算');
check(hostCode.includes('refreshAlmanac') && hostCode.includes('almanac: z'),
  '黄历快照每日写入配置', '缺快照写入');
check(code.includes('function normalizeAlmanac') && code.includes('almanacBlock'),
  '客户端渲染黄历块', '缺黄历块');
check(code.indexOf('props.almanacBlock) body.push') < code.indexOf('if (usageBlock) body.push'),
  '黄历排在详情页最顶上（用量之前）', '顺序不对');
check(code.includes('.wcd-al-tag[data-k="yi"]') && code.includes('.wcd-al-tag[data-k="ji"]'),
  '宜/忌有区分配色', '缺配色');
// —— 详情面板：hover 开合、200ms 防抖、淡入淡出 ——
check(code.includes('onPointerEnter: function (e) { openPanel(e.currentTarget); }'),
  '详情面板由 hover 展开', '仍是点击展开');
check(code.includes('HOVER_HIDE_MS = 200'), '移出累计 200ms 才收起', '缺防抖');
check(code.includes(`'data-out': props.leaving`) && code.includes('.wcd-panel[data-out="true"]{animation:wcd-fade-out'),
  '收起先淡出再卸载', '缺淡出');
// 阴影统一成同一档 .07，虚化距离统一压到原来的 2/3（便笺 26→20、浮窗 36→24、面板 56→37、拖动 54→36）
check(
  code.includes('box-shadow:0 20px 37px rgba(15,23,42,.07)') &&
    code.includes('box-shadow:0 10px 24px rgba(15,23,42,.07)') &&
    code.includes('box-shadow:0 14px 31px rgba(15,23,42,.07)') &&
    code.includes('box-shadow:0 18px 36px rgba(15,23,42,.07)') &&
    code.includes('box-shadow:0 10px 20px rgba(15,23,42,.07)') &&
    !/rgba\(15,23,42,\.(05|09|12|14)\)\}*;?box|box-shadow:0 20px 56px/.test(code),
  '阴影统一：同一档透明度 + 虚化压到 2/3',
  '阴影没统一',
);
check(code.includes(`className: 'wcd-grip'`) && code.includes('.wcd-float:hover .wcd-grip'),
  '顶部拖拽把手 hover 淡入', '缺把手');
check(code.includes('padding:16px 12px;') && !code.includes('padding:16px 12px 10px'),
  '收起态上下内边距相等（都 16px）', '上下边距不一致');check(code.includes('.wcd-float > .wcd-fish-row{') && code.includes('max-height:0;opacity:0'),
  '浮窗工具行默认收起', '没收起');
check(code.includes('.wcd-float[data-expand="true"] > .wcd-fish-row{') && code.includes('transition:max-height'),
  '工具行随详情页一起展开/收起', '缺展开规则');
check(code.includes("'data-expand': open && !leaving"), '工具行与淡出共用同一生命周期（200ms 防抖）', '没接入防抖');
check(code.indexOf('overflow:visible}') > code.indexOf('data-expand="true"] > .wcd-fish-row'),
  '展开后工具行放开裁剪（功德飘字不被切）', '仍在裁剪');
check(code.includes('new ResizeObserver') && code.includes('panelPlacement') && code.includes('ro.observe(el)'),
  '详情页跟随浮窗高度重算位置', '缺尺寸跟随');

// —— 键盘统计：只数本窗口按键，全键盘布局，设置页可重置 ——
check(code.includes("document.addEventListener('keydown', onKeyDown, true)"), '只统计本窗口内的按键', '缺 keydown 监听');
check(code.includes('e.repeat'), '长按不重复计数', '缺 repeat 过滤');
check(code.includes('KEY_MAIN') && code.includes('KEY_NAV') && code.includes('KEY_PAD') &&
  code.includes("'F12'") && code.includes("'ArrowUp'") && code.includes("'Numpad0'"),
  '全键盘布局（主键区 / 辅助区 / 小键盘）', '布局不全');
check(code.includes('grid-template-columns:repeat(3,32px)') &&
  code.includes('grid-template-columns:repeat(4,32px)'),
  '辅助区/小键盘严格 grid（3 列 / 4 列）', '布局约束缺失');
check(code.includes("flex: '0 0 calc(var(--u) * ' + w + ')'") &&
  code.includes('width:calc(var(--u) * 15 + 14 * 3px)'),
  '特殊键定宽、其余键自动等分、容器固定 15 单位', '仍是逐键固定宽度');
check(code.includes('function CropSprite') && code.includes("sym('wcd-crop-5-carrot'") &&
  code.includes("sym('wcd-crop-4-tomato'") && code.includes("sym('wcd-crop-5-cabbage'") &&
  code.includes("href: '#' + symId"),
  '6 档作物图 + 番茄/卷心菜皮肤', '缺作物 sprite');
check(!code.includes("code === 'KeyA'") && code.includes('CROP_KINDS'),
  '作物种类改为首次按下时随机', '仍有固定分配');
check(code.includes("sym('wcd-crop-4-potato'") && code.includes("sym('wcd-crop-5-potato'"),
  '土豆两档图形', '缺土豆 sprite');
check(code.includes("'data-ripe': tier >= 5") && code.includes('@keyframes wcd-ripe-pulse'),
  '满级植物金色呼吸光', '缺满级发光');
check(code.includes("'keymap.ripe': '可收获'") && code.includes('tier >= 5 ? t(\'keymap.ripe\')'),
  '满级键名改为「可收获」', '缺可收获文案');
check(code.includes('var t = props.t || function (key) { return key; };') &&
  code.includes('t: props.t'),
  'KeyBoard 自带 t 兜底（防止打开键盘崩溃）', '缺 t 兜底');
check(code.includes('var RIPE_AT = 1000;') && code.includes('function keyStatsHasRipe()') &&
  code.includes("className: 'wcd-tool-dot'"),
  '有可收获植物时入口挂红点', '缺可收获红点');
check(hostCode.includes('cropStock: z') && code.includes('parseStock(hit.value.cropStock)'),
  '作物库存可本地保存', '缺 cropStock 字段');
check(code.includes("className: 'wcd-stock'") && code.includes('CROP_KINDS.map'),
  '键盘底部横向展示每种作物数量', '缺库存条');
check(code.includes('CROP_STOCK = {};') && code.includes("STOCK_DIRTY = true;"),
  '清空数据时一并清空库存', '缺清空联动');
check(code.includes('.wcd-plot-key[data-ripe="true"]{color:#e8b31e'),
  '可收获是金色纯文字（无发光无动画）', '样式不对');
check(hostCode.includes('keyCrops: z') && code.includes('parseLooks(hit.value.keyCrops)'),
  '每格外观可本地保存', '缺 keyCrops 字段');
check(code.includes('var KEY_LOOKS = {};') && code.includes('KEY_LOOKS[code] = randomLook();'),
  '首次按下时随机初始化外观', '缺首次初始化');
check(code.includes('KEY_LOOKS[kk] = randomLook();'),
  '已有植物加载时统一随机化一次', '缺迁移');
check(!code.includes('codeHash('),
  '不再按 code 哈希生成外观', '仍有 codeHash 引用');
check(code.includes('function tap(code)') && code.includes('if (n >= RIPE_AT) {') &&
  code.includes('delete KEY_STATS[code]') && code.includes('delete KEY_LOOKS[code]') &&
  code.includes('addStock('),
  '点击满级格子收获：库存 +1、该格清零回荒地', '缺收获逻辑');
check(code.includes('KEY_STATS[code] = n + 1;') &&
  code.includes('if (!KEY_LOOKS[code]) KEY_LOOKS[code] = randomLook();'),
  '未满级的格子点一下次数 +1，荒地顺手播种', '缺手动 +1');
check(code.includes("'keymap.harvest': '点击收获'") &&
  code.includes('onClick: function () { tap(code); }') &&
  code.includes('onClick: function () { tap(item.c); }'),
  '主键区和小键盘格子都挂了点击，满级收获、未满级 +1', '缺点击绑定');
check(code.includes('var tickState = React.useState(0)') &&
  code.includes('flushKeyStats(props.ctx);') && code.includes('ctx: props.ctx'),
  '点击后立刻重渲染并落盘', '缺即时刷新');
check(!code.includes('keymap.tap') &&
  code.includes("(tier >= 5 ? ' · ' + t('keymap.harvest') : '')"),
  '悬停提示不再出现「点击 +1」字样', '仍有 +1 提示');
check(hostCode.includes('const hard = setTimeout(') && hostCode.includes('function done(fn, value)'),
  '请求有硬超时兜底（DNS/握手挂住也能恢复）', '缺硬超时');
check(hostCode.includes('if (inflight && Date.now() - inflightAt < 90000) return inflight;') &&
  hostCode.includes('if (usageInflight && Date.now() - usageInflightAt < 90000) return usageInflight;'),
  '卡死的 inflight 90 秒后自动重建', '缺 inflight 自愈');
check(code.includes('function tierOf') && code.includes('if (v < 10) return 1') &&
  code.includes('if (v < 50) return 2') && code.includes('if (v < 200) return 3') &&
  code.includes('if (v < 1000) return 4') && code.includes('if (v <= 0) return 0'),
  '固定阈值 1/10/50/200/1000 分六档', '阈值不对');
check(code.includes('border-radius:12px;') && code.includes('background:#e9f1dc'),
  '键盘外围有浅色田埂', '缺田埂');
check(code.includes("content:attr(data-tip)") && code.includes("'data-tip': label"),
  '自定义气泡提示（不用原生 title）', '缺气泡');
check(code.includes('@keyframes wcd-jelly') && code.includes('cursor:pointer'),
  '指针 + 果冻动画', '缺交互动效');
check(code.includes("className: 'wcd-tool wcd-farm'") && code.includes('var FarmIcon = pixelIcon(ICON_TOMATO)'),
  '键盘入口在工具行（键盘农场）', '缺入口');
check(code.includes('function KbdPanel') && code.includes("className: 'wcd-kbd-win'"),
  '键盘是独立浮窗，可单独开关', '缺独立浮窗');
check(code.includes("className: 'wcd-kbd-grip'") && code.includes('.wcd-kbd-grip{position:absolute'),
  '键盘浮窗有三横线拖动把手', '缺把手');
check(code.includes('function harvestAll(ctx)') &&
  code.includes("className: 'wcd-kbd-reap'") && code.includes('.wcd-kbd-reap{position:absolute') &&
  code.includes("'keymap.reap': '一键收割'") && code.includes("'keymap.reap': 'Harvest all'") &&
  code.includes('ripe: ripeOn') && code.includes('onReaped: function () { setRipeOn(keyStatsHasRipe()); }'),
  '把手左侧有一键收割按钮（满级全收、收完立刻回灰）', '缺一键收割');
check(code.includes('setPointerCapture') && code.includes('onPointerMove: onMove'),
  '把手支持按住拖动', '缺拖动实现');
check(code.includes('function resetKeyStats') && code.includes("'settings.keymap.reset'"), '设置页有重置按钮', '缺重置');
check(hostCode.includes('keyStats: z'), '配置里有 keyStats 字段', '缺配置字段');
check(code.includes('persistKeyStats') && code.includes('flushKeyStats'), '统计节流写回配置', '缺写回');
check(code.indexOf("className: 'wcd-grip'") < code.indexOf("className: 'wcd-row1'"),
  '把手排在主面板最顶上', '顺序不对');
check(!/Object\.assign\(attrs, handlers\)/.test(code), '拖动只挂在把手上', '主面板仍整体可拖');
check(
  code.includes("h(RefreshBtn, {") && code.includes("label: t('panel.refresh')") &&
    code.includes("label: t('usage.refresh')"),
  '天气与用量首行各有手动刷新按钮',
  '缺刷新按钮',
);
check(
  code.includes('function RefreshIcon') && code.includes('M2.4 8.6A6 6 0 0 1 12 4.2') &&
    code.includes('M13.6 7.4A6 6 0 0 1 4 11.8'),
  '刷新图标是两段半圆弧箭头',
  '图标不是双半弧',
);
check(
  code.includes("function manualRefresh(which)") && code.includes('persistPing(ctx);'),
  '手动刷新写 ping 让宿主立刻补刷',
  '缺补刷通路',
);
check(
  code.includes('function RefreshOk()') && code.includes("className: 'wcd-refresh-ok'") &&
    code.includes('props.ok ? h(RefreshOk) : null'),
  '刷新成功时在按钮左侧显示绿色对勾',
  '缺成功对勾',
);
check(
  code.includes("'.wcd-refresh-ok{color:#2f9e44;") && code.includes('.wcd-refresh-group{display:inline-flex'),
  '对勾是绿色且与按钮同组靠右',
  '缺对勾样式',
);
check(
  code.includes("patchSide(setOkMap, 'wx', false); }, 1000);") &&
    code.includes("patchSide(setOkMap, 'usage', false); }, 1000);"),
  '两边对勾各管各的，一秒后自动消失',
  '缺自动消失',
);
check(
  code.includes("if (!((cfg.weather && cfg.weather.error) || '')) patchSide(setOkMap, 'wx', true);") &&
    code.includes("if (!((cfg.usage && cfg.usage.error) || '')) patchSide(setOkMap, 'usage', true);"),
  '只有请求成功、没有 error 才闪对勾',
  '缺成功判定',
);
check(
  code.includes('var spinState = React.useState({ wx: 0, usage: 0 });') &&
    code.includes('var okState = React.useState({ wx: false, usage: false });') &&
    code.includes('function patchSide(setter, which, value)') &&
    !/refreshSpin|refreshOk/.test(code),
  '两个刷新的转圈与对勾相互独立，点一个不影响另一个',
  '仍共用同一份转圈状态',
);
check(
  code.includes('function snapSig(snap)') &&
    code.includes("var doneWx = spinMap.wx > 0 && prev.wx !== null && wxSig !== prev.wx;") &&
    code.includes("var doneUsage = spinMap.usage > 0 && prev.usage !== null && usageSig !== prev.usage;"),
  '转圈在对应快照变化（成功 or 失败）时停止',
  '没按各自快照判断结束',
);
check(
  code.includes("var spinLimitMs = (Number(cfg.requestTimeoutSeconds) || 30) * 1000;") &&
    code.includes("var id = setTimeout(function () { patchSide(setSpinMap, 'wx', 0); }, spinLimitMs);") &&
    code.includes("var id = setTimeout(function () { patchSide(setSpinMap, 'usage', 0); }, spinLimitMs);"),
  '转圈兜底跟随请求超时配置',
  '缺转圈兜底或没跟随配置',
);
check(
  hostCode.includes("error: describeError(e), errorAt: new Date().toISOString()"),
  '用量失败也带 errorAt，客户端据此结束转圈',
  '用量失败没有时间戳',
);
check(
  hostCode.includes("const direct = startJsonRequest(url, null, \"直连\");") &&
    hostCode.includes("const proxied = startJsonRequest(url, new TunnelAgent(host, 443), \"代理\");"),
  '直连与代理两条通道同时发起',
  '没有并发两个通道',
);
check(
  hostCode.includes("function win(value)") && hostCode.includes("direct.abort();") &&
    hostCode.includes("proxied.abort();") && hostCode.includes("resolve(value);"),
  '谁先返回用谁的数据，另一条立刻掐掉',
  '赢了之后没取消另一条',
);
check(
  hostCode.includes("errs.push(label") && hostCode.includes("pending === 0") &&
    hostCode.includes("reject(new Error(errs.join(\"；\")));"),
  '两个通道都失败才报错，错误里带两边原因',
  '失败判定或错误信息不对',
);
check(
  hostCode.includes("const RACE_TIMEOUT_MS = 30000;") &&
    hostCode.includes("class TunnelAgent extends https.Agent") &&
    hostCode.includes('"CONNECT " + this._host'),
  '总超时 30 秒，代理走 CONNECT 隧道',
  '缺 30 秒预算或隧道实现',
);
check(
  hostCode.includes("requestTimeoutSeconds: z") && hostCode.includes(".default(30)") &&
    hostCode.includes("requestTimeoutSeconds, 30)) || 30)) * 1000") &&
    hostCode.includes("setRaceTimeout(current.timeoutMs);"),
  '请求超时是配置项，默认 30 秒，刷新时读配置',
  '超时没有做成配置项',
);
check(
  code.includes("'settings.timeout': '请求超时（秒）'") &&
    code.includes("requestTimeoutSeconds: clamp(toNumber(v.requestTimeoutSeconds, 30), 5, 120)"),
  '设置页可调请求超时（5~120 秒）',
  '设置页缺超时输入',
);
check(
  code.includes("t('panel.error') + wx.error") && code.includes("t('usage.error') + usage.error") &&
    code.includes("'.wcd-err{"),
  '失败原因以红字显示在首行下方，成功自动消失',
  '缺失败提示',
);

const almanacSrc = hostCode.slice(hostCode.indexOf('function computeAlmanac'), hostCode.indexOf('function emptyUsage'));
check(!/fetch\(|XMLHttpRequest/.test(almanacSrc), '黄历计算全程不联网', '黄历里出现网络调用');

check(
  !/hookStats|mergeHookStats|moyu-keyhook|HOOK_ON/.test(hostCode + code),
  '已回退为窗口内统计，不再拉起系统级钩子',
  '仍残留全局钩子代码',
);
check(
  code.includes("document.addEventListener('keydown', onKeyDown, true)") && code.includes('if (!e || e.repeat) return;'),
  '按键只在 DSH 窗口内监听，长按不重复计数',
  '缺窗口内键盘监听',
);

check(
  /\.wcd-tool\{[^}]*width:32px;height:32px/.test(code) &&
    code.includes('.wcd-tool > svg:not(.wcd-tool-dot),.wcd-tool > img{width:100%;height:100%}') &&
    code.includes('.wcd-tool .wcd-tool-dot{width:10px;height:10px}'),
  '工具按钮统一 32×32 盒子，可收获红点不被撑大',
  '工具按钮盒子尺寸没统一',
);

// 七个工具图标改用用户自绘的 16×16 像素图：必须内联成 data URI，客户端没有可引用的插件目录 URL
const pixelNames = ['FishIcon', 'TubeIcon', 'TarotIcon', 'FarmIcon', 'NoteIcon', 'RgbIcon', 'ClockIcon'];
const pixelIcons = pixelNames.map((name) => {
  const m = new RegExp('var ' + name + ' = pixelIcon\\((ICON_[A-Z]+)\\);').exec(code);
  const iconConst = m ? m[1] : '';
  const dm = iconConst
    ? new RegExp('var ' + iconConst + ' = "(data:image/png;base64,[^"]{40,})";').exec(code)
    : null;
  return { name, iconConst, hasData: !!dm };
});
check(
  pixelIcons.every((it) => it.iconConst && it.hasData),
  '七个工具图标都内联成 png data URI',
  '有图标没内联：' + pixelIcons.filter((it) => !it.hasData).map((it) => it.name).join(' / '),
);
check(
  /function pixelIcon\(src\)/.test(code) &&
    code.includes("imageRendering: 'pixelated'") &&
    /width: 32,/.test(code) &&
    /height: 32,/.test(code),
  '像素图标统一 32×32 并按 pixelated 放大',
  '像素图标没有统一的 32×32 盒子或缺少 pixelated',
);
check(
  !/function FishIcon\(\)/.test(code) && !/function TubeIcon\(\)/.test(code),
  '手绘 SVG 图标已移除',
  '还残留手绘 SVG 图标函数',
);

// 排版：一行 3 个的网格；每个按钮自己是一块圆角，宽度由等宽网格列撑满（不套外层容器）
check(
  /\.wcd-fish-row\{[^}]*display:grid/.test(code) &&
    /\.wcd-fish-row\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/.test(code) &&
    /\.wcd-tool-card\{[^}]*border-radius:9px/.test(code) &&
    /\.wcd-tool-card\{[^}]*width:100%/.test(code) &&
    /\.wcd-tool-card\{[^}]*flex-direction:row/.test(code),
  '工具排成一行 3 个的等宽网格，每个按钮单独圆角、图标与文字左右布局',
  '工具行不是 3 列等宽网格，或按钮没有单独的圆角/左右布局',
);
// 每个工具 = 圆角小卡：图标 + 中文标签，14 个都要有
const TOOL_LABELS = ['tool.fish', 'tool.tube', 'tool.tarot', 'tool.note', 'tool.farm', 'tool.rgb', 'tool.ts', 'tool.b64', 'tool.encyclopedia', 'tool.sudoku', 'tool.draw', 'tool.poke', 'tool.gem', 'tool.poem', 'tool.poker'];
const toolCardCount = (code.match(/className: 'wcd-tool-card'/g) || []).length;
const toolLabelCount = (code.match(/className: 'wcd-tool-label'/g) || []).length;
check(
  toolCardCount === 15 &&
    toolLabelCount === 15 &&
    TOOL_LABELS.every((k) => code.includes("'" + k + "'")),
  '十五个工具都有「图标 + 中文」的圆角卡，标签齐全',
  '工具卡或中文标签数量不对：卡 ' + toolCardCount + ' / 标签 ' + toolLabelCount,
);
// 工具卡标签单字化：木/卦/塔/笺/农/色/戳/64/猜/数/画/宝/消（宝、消本就单字）
check(
  code.includes("'tool.fish': '木'") &&
    code.includes("'tool.note': '笺'") &&
    code.includes("'tool.b64': '64'") &&
    code.includes("'tool.sudoku': '数'") &&
    code.includes("'tool.draw': '画'"),
  '工具卡标签已单字化（抽检木/笺/64/数/画）',
  '工具卡标签没有单字化',
);
// 顺序必须是木鱼 → 算卦 → 塔罗牌 → 便笺 → 农场 → 取色 → 时间戳 → Base64 → 猜百科 → 数独 → 像素画 → 宝可梦 → 消消乐
check(
  TOOL_LABELS.every((k, i) => i === 0 || code.indexOf("'" + k + "'") > code.indexOf("'" + TOOL_LABELS[i - 1] + "'")),
  '工具顺序与指定一致（木鱼→算卦→塔罗牌→便笺→农场→取色→时间戳→Base64→猜百科→数独→像素画→宝可梦→消消乐）',
  '工具顺序不对',
);
check(
  /\.wcd-float\[data-expand="true"\] > \.wcd-fish-row\{[^}]*max-height:260px/.test(code),
  '展开高度放得下四行工具按钮',
  '展开高度装不下四行',
);
// 像素画板：16×16 画布 + 拖画（buttons 位判断）+ 离屏 canvas 导出落盘 + 透明背景按需垫底
check(
  code.includes('function PixModal') &&
    code.includes('function pixExport') &&
    code.includes('var PIX_SIZE = 16') &&
    code.includes('repeat(16,24px)') &&
    code.includes('justify-content:center') &&
    code.includes('if (game.bg)') &&
    code.includes('e.buttons & 1') &&
    code.includes('e.buttons & 2') &&
    code.includes('onContextMenu') &&
    code.includes("a.download = 'pix-art-'") &&
    (code.match(/className: 'wcd-pix-grid'/g) || []).length === 1,
  '像素画板齐全：24px 格、轨道居中、拖画、透明/背景导出落盘',
  '像素画板缺件',
);
// 宝可梦属性查询：18 属性官方配色 + 机器核对的相性矩阵内联 + 拼音三路检索 + 六档分桶
check(
  code.includes('function PokeModal') &&
    code.includes("var POKE_TYPES = ['一般', '火', '水', '草', '电', '冰', '格斗', '毒', '地面', '飞行', '超能', '虫', '岩石', '幽灵', '龙', '恶', '钢', '妖精']") &&
    // 18 属性徽章/色块统一固定宽度
    code.includes('.wcd-poke-badge{display:inline-block;width:50px;') &&
    code.includes('.wcd-poke-cell{width:62px;') &&
    code.includes('var POKE_CHART = [[1,1,') &&
    code.includes('var POKE_DEX = [') &&
    // 编号|种名|英文名|拼音|首字母|形态… 新格式 + 编号索引 + 进化链
    code.includes("{ id: +psegs[0], n: psegs[1], en: psegs[2], py: psegs[3], ab: psegs[4], forms: pforms }") &&
    code.includes('var POKE_BY_ID = {};') &&
    code.includes('var POKE_CHAINS = ') &&
    code.includes('var POKE_CHAIN_OF = {};') &&
    code.includes('function pokeChainPaths') &&
    code.includes('function chainFn') &&
    code.includes("h('div', { className: 'wcd-poke-chain-t' }, t('poke.evo'))") &&
    code.includes("'poke.evo': '进化链'") &&
    code.includes("'poke.evo': 'Evolution'") &&
    code.includes('d.en.toLowerCase().indexOf(q) >= 0') &&
    // 多音字人工修正：弹=炸弹 dàn、蛸=蟏蛸 xiāo，ü（绿/铝）转 v 不丢字；旧错拼清零
    code.includes('wasidan') &&
    code.includes('shuangdanwasi') &&
    code.includes('wanpileidan') &&
    code.includes('houbaodan') &&
    code.includes('lvmaochong') &&
    code.includes('lvganglong') &&
    code.includes('quanquanxiao') &&
    !code.includes('wasitan') &&
    !code.includes('quanquanshao') &&
    // 纯数字 = 图鉴编号严格查询（1 / 01 / 001 同指 #1）
    code.includes("/^\\d{1,4}$/.test(q)") &&
    code.includes('var numHit = POKE_BY_ID[+q];') &&
    code.includes('paths.length === 1 && paths[0].length === 1') &&
    code.includes('.wcd-poke-cnode[data-on="true"]') &&
    code.includes("className: 'wcd-poke-cnode'") &&
    code.includes('POKE_BY_ID[nd.id]') &&
    code.includes('function pokeSearch') &&
    code.includes('function pokeDefChart') &&
    code.includes('b[m].push(a)') &&
    code.includes("data-on': mode === 0 ? 'true' : 'false'") &&
    code.includes("data-on': mode === 1 ? 'true' : 'false'") &&
    code.includes("×0.25'") &&
    (code.match(/className: 'wcd-poke-badge'/g) || []).length === 1 &&
    code.includes('仅按属性计算，特性免疫（如飘浮免疫地面）不包含') &&
    code.includes('Data up to Gen IX') &&
    code.includes('var ICON_POKEMON') &&
    code.includes('h(PokeIcon)') &&
    code.includes('? h(PokeModal, {') &&
    code.includes('filter(function (m) { return b[m].length > 0; })') &&
    code.includes('.wcd-poke{width:480px;height:620px') &&
    code.includes('.wcd-poke-body{flex:1;min-height:0;overflow-y:auto}') &&
    !code.includes('overflow-x:hidden') &&
    // 18 属性自绘小图标 + 胶囊条 + 上下键导航 + inset 选中描边（不溢出不裁剪）
    code.includes('function pokeTypeIcon') &&
    code.includes('.wcd-poke-tico{width:12px;height:12px') &&
    code.includes('.wcd-poke-in.wcd-poke-inbar') &&
    code.includes("className: 'wcd-poke-in wcd-poke-inbar'") &&
    code.includes('.wcd-poke-pill{display:flex') &&
    code.includes('.wcd-poke-clear{margin-left:auto') &&
    code.includes("className: 'wcd-poke-clear'") &&
    code.includes('.wcd-poke-item[data-on="true"]{background:var(--wcd-hover)}') &&
    code.includes('setHi(Math.min(hi + 1, hits.length - 1))') &&
    code.includes('setPick(hits[Math.min(hi, hits.length - 1)])') &&
    // 清除宝可梦后输入框清空并自动聚焦
    code.includes("onClick: function () { setPick(null); setForm(0); setQ(''); }") &&
    code.includes('autoFocus: true') &&
    // Esc / 退格清除当前选中（deps 跟随 pick，只在选中态响应）
    code.includes("e.key !== 'Escape' && e.key !== 'Backspace'") &&
    code.includes('}, [pick]);') &&
    code.includes('.wcd-poke-cell[data-s="1"],.wcd-poke-cell[data-s="2"]{box-shadow:inset 0 0 0 2px #1f2328;opacity:1}') &&
    !code.includes('outline:2px dashed') &&
    !code.includes('outline-offset:1px') &&
    code.includes("className: 'wcd-poke-cells'") &&
    code.includes("4: '#15803d'") &&
    !code.includes('POKE_DARK') &&
    code.includes('wcd-poke-list{margin-top:4px') &&
    !code.includes('dismiss.close'),
  '宝可梦属性查询齐全：18 属性矩阵内联、拼音检索、双 Tab、六档分桶、免责标注',
  '宝可梦属性查询缺件',
);
// 消消乐：两点式交换 + run 交集检测（直3/直4/直5/L/T/十字）+ 开心消消乐田字 + 重力压实补新 + 三段动画
check(
  code.includes('function GemModal') &&
    code.includes('function gemFindMatches') &&
    code.includes('function gemHasMove') &&
    code.includes('function gemNewBoard') &&
    code.includes('function gemApplyGravity') &&
    // 8 色对象数组（c=主色填充、e=描边兼阴影底色），顺序红黄绿蓝橙紫青粉，取前 n 个（3–8 步进控制）
    code.includes('var GEM_COLORS = [') &&
    code.includes("{ c: '#ff4d4f', e: '#a8071a' },") &&
    code.includes("{ c: '#2dd4bf', e: '#006d75' },") &&
    code.includes("{ c: '#f472b6', e: '#9d174d' },") &&
    // 顺序断言：黄→绿→蓝→橙（indexOf 前后链）
    code.indexOf("{ c: '#ffd93d'") < code.indexOf("{ c: '#5cd465'") &&
    code.indexOf("{ c: '#5cd465'") < code.indexOf("{ c: '#4da3ff'") &&
    code.indexOf("{ c: '#4da3ff'") < code.indexOf("{ c: '#ff9a3d'") &&
    // 颜色语义 1..n（0 是空哨兵，n 由步进 3–8 控制）；渲染取色 -1 对齐数组
    code.split('color: ((Math.random() * n) | 0) + 1').length === 3 &&
    code.includes('GEM_COLORS[gem.color - 1]') &&
    // 颜色数偏好：localStorage 记忆（越界回 6）+ 步进 clamp 3–8 + 改 c 即重开新盘
    code.includes('function gemColorLoad()') &&
    code.includes("localStorage.getItem('wcd.gem.colors')") &&
    code.includes('return n >= 3 && n <= 8 ? n : 6;') &&
    code.includes('function stepColorN(d)') &&
    code.includes('Math.min(8, Math.max(3, colorN + d))') &&
    code.includes("localStorage.setItem('wcd.gem.colors', String(n))") &&
    code.includes('React.useState(gemColorLoad())') &&
    code.includes('gemNewBoard(gemColorLoad())') &&
    // SVG 切面宝石：正六边钻体（主色+深描边）→ 冠带提亮 → 右半暗面 → 左上贴面高光
    code.includes("points: '14,2.5 24,8.2 24,19.8 14,25.5 4,19.8 4,8.2'") &&
    code.includes('stroke: pal.e,') &&
    code.includes('strokeWidth: 2,') &&
    code.includes("points: '14,2.5 24,8.2 14,15 4,8.2', fill: 'rgba(255,255,255,.28)'") &&
    code.includes("points: '14,15 24,8.2 24,19.8 14,25.5', fill: 'rgba(0,0,0,.16)'") &&
    code.includes("points: '6.8,7.6 10.6,5.4 12.6,7 8.8,9.2', fill: 'rgba(255,255,255,.6)'") &&
    // 顶部步进控件：3/8 边界禁用
    code.includes("'wcd-gem-cpick'") &&
    code.includes('disabled: colorN <= 3') &&
    code.includes('disabled: colorN >= 8') &&
    // 田字 2×2 独立扫描（开心消消乐规则）
    code.includes('colors[i0] === colors[i0 + 1] && colors[i0] === colors[i0 + 10] && colors[i0] === colors[i0 + 11]') &&
    // 重力：col 顶→底收集（不穿层）+ freshIds 记新补位与落距（值=该列补入行数）
    code.includes('col 按顶→底收集') &&
    code.includes('freshIds[f * 10 + c] = fresh + 1') &&
    // 两点式：不相邻改选、无效交换回弹、busy/rm 锁、GEM_LAST 跨弹窗续盘
    code.includes('if (busy || rm) return;') &&
    code.includes('Math.abs(sr - r) + Math.abs(sc - c) !== 1') &&
    code.includes('setBusy(true);') &&
    code.includes('GEM_LAST = board;') &&
    // 位置动画全托管浏览器：children 按 id 稳定排序（DOM 永不被 React 挪）+ transform 过渡常开
    code.includes('slots.sort(function (a, b) {') &&
    code.includes('return a.g.id - b.g.id;') &&
    code.includes('.wcd-gem-g{position:absolute;left:0;top:0;width:28px;height:28px') &&
    !code.includes('@keyframes gem-swap') &&
    !code.includes('@keyframes gem-drop') &&
    !code.includes('data-sw') &&
    !code.includes("'--sx'") &&
    !code.includes("'--gd'") &&
    !code.includes('setSw(') &&
    !code.includes('setDrops(') &&
    // 面板宽度固定、高度 DOM 自适应（不设 height，内容撑开），杜绝估算定高裁切
    code.includes('.wcd-gem{width:360px;max-width:calc(100vw - 28px);padding:16px 18px 14px}') &&
    !code.includes('height:384px') &&
    // 消散 keyframe 原位缩小保留 + 新补双帧入场（起点帧在盘外上方，一帧后整列同帧起跑）
    code.includes('@keyframes gem-pop') &&
    // 消除迸发粒子：rm 同帧函数式追加（余烬并存不闪断）、每颗 6 粒单轮封顶 120、播完自摘、不吃事件
    code.includes('function gemBursts(rm, board)') &&
    code.includes('for (var p = 0; p < 6 && list.length < 120; p++)') &&
    code.includes('setBursts(function (prev) {') &&
    code.includes("prev.concat(gemBursts(m.mark, boardRef.current))") &&
    code.includes("'--bd': pt.dur + 'ms'") &&
    code.includes('onAnimationEnd: function () {') &&
    code.includes('.wcd-gem-burst{position:absolute;width:8px;height:8px;border-radius:50%;pointer-events:none;') &&
    code.includes('@keyframes gem-burst{from{transform:translate(0,0) scale(1);opacity:1}') &&
    code.includes('to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}') &&
    // 棋盘抖动：消除数放大幅度 6px 封顶、seq 函数式翻转（级联闭包不过期）、a/b 镜像轨迹奇偶重播
    code.includes('setShakeAmp(Math.min(6, nRm * 0.6));') &&
    code.includes('var nRm = 0;') &&
    code.includes("if (m.mark[q2]) nRm++;") &&
    code.includes('setShakeSeq(function (v) {') &&
    code.includes("'--sa': shakeAmp + 'px',") &&
    code.includes("shakeSeq % 2 ? 'gem-shake-a 280ms ease-out' : 'gem-shake-b 280ms ease-out'") &&
    code.includes('@keyframes gem-shake-a{0%{transform:translate(0,0)}') &&
    code.includes('@keyframes gem-shake-b{0%{transform:translate(0,0)}') &&
    code.includes('user-select:none;touch-action:manipulation;overflow:hidden}') &&
    !code.includes('@keyframes gem-in') &&
    code.includes('.wcd-gem-g[data-fresh="true"]{pointer-events:none}') &&
    // 整列一体双帧起跑：起点帧 fy=fromY 精准回放旧位（田字反向位移不跳变）、一帧后 dropped=true 整列同帧起跑
    code.includes('var moved = fromY && fromY[gi2] !== undefined;') &&
    code.includes('var fallMs = 260;') &&
    code.includes("transition: moved ? 'transform ' + fallMs + 'ms ease-out' : null") &&
    code.includes('var fy = !dropped && moved ? fromY[gi2] : gy;') &&
    code.includes('fromY[f * 10 + c] = f * GEM_CELL - (fresh + 1) * GEM_CELL;') &&
    code.includes('if (r3 >= fresh) fromY[r3 * 10 + c] = colFrom[r3 - fresh];') &&
    code.includes('setTimeout(function () {\n            setDropped(true);\n          }, 20);') &&
    !code.includes('freshDrop') &&
    // 级联终点清 fresh 标记 + 解锁
    code.includes('setRm(null);\n          setFreshIds(null);\n          setFromY(null);\n          setDropped(false);\n          setBusy(false);') &&
    // 宝石 button key=id 绑身份，选中描边，消散标记类
    code.includes('var GEM_CELL = 32') &&
    code.includes('key: gem.id') &&
    code.includes("'wcd-gem-g' + (popping ? ' wcd-gem-out' : '')") &&
    code.includes('var popping = rm && rm[gi2]') &&
    code.includes("'data-fresh': freshIds && freshIds[gi2] ? 'true' : 'false'") &&
    code.includes("data-on': sel === gi2 ? 'true' : 'false'") &&
    code.includes("className: 'wcd-rgb wcd-gem'") &&
    code.includes("h(GemIcon)") &&
    code.includes('? h(GemModal, {') &&
    code.includes("'tool.gem': '消'") &&
    code.includes("'tool.gem': 'Match'") &&
    code.includes("'gem.title': '消'") &&
    code.includes("'gem.new': '新盘'") &&
    code.includes("'gem.colors': '颜色'") &&
    code.includes("'gem.colors': 'Colors'"),
  '消消乐齐全：run 交集+田字消除、两点式交换、重力压实补新、id 稳定排序+浏览器过渡托管位置动画',
  '消消乐缺件',
);
// 诗词接龙：库内联 + 懒建首字/首音索引 + 三模式检索 + 数字调标调 + 弹窗与工具卡
check(
  code.includes('var POEM_BANK = {') &&
    code.includes('function poemEnsureIdx()') &&
    code.includes('function poemSearch(q, mode)') &&
    code.includes('function poemMark(py)') &&
    code.includes('function PoemModal(props)') &&
    code.includes('var POEM_TONE = [null') &&
    // 三模式检索语义：严格=首字全等；同调=首音全等；全调=首音去调
    code.includes("if (mode === 'strict') return idx.byChar.get(q) || [];") &&
    code.includes("if (mode === 'same') return idx.byPy.get(py) || [];") &&
    code.includes("p0.slice(0, -1) === base") &&
    // 返回 null 表示库中无此字（区别于空结果）
    code.includes('return null;') &&
    // 输入原样接受（不剥字符）、检索只取其中第一个汉字；触底续 30 条
    code.includes("var v = String(e.target.value || ''); // 不剥任何字符") &&
    code.includes("var key = (q.match(/[\\u4e00-\\u9fff]/) || [''])[0];") &&
    !code.includes('maxLength: 2') &&
    code.includes('Math.min(seen + 30, hits.length)') &&
    // 徽标：谐音命中且首字非查询字才显示（严格模式全隐）
    code.includes("mode !== 'strict' && first && first !== key") &&
    code.includes("first + ' · ' + poemMark(it.py)") &&
    // 挂载与工具卡
    code.includes('? h(PoemModal, {') &&
    code.includes('h(PoemIcon)') &&
    // i18n 双语
    code.includes("'tool.poem': '诗'") &&
    code.includes("'tool.poem': 'Poem'") &&
    code.includes("'poem.strict': '严格'") &&
    code.includes("'poem.loose': '谐音全调'") &&
    code.includes("'poem.nochar': '库中无此字'") &&
    code.includes("'poem.ph': 'Type freely; first character is used'") &&
    // CSS 关键类
    code.includes('.wcd-poem{width:420px') &&
    code.includes('.wcd-poem-list{flex:1;min-height:0;overflow-y:auto') &&
    code.includes('.wcd-poem-hit{'),
  '诗词接龙齐全：库内联、三模式检索、无限滚动、谐音徽标',
  '诗词接龙缺件',
);
// 弹窗固定高度 + 句尾复制小按钮（复用 copyText）：图标→绿对勾→1 秒回弹
check(
  code.includes('height:560px;max-height:80vh') &&
    code.includes('function PoemCopyIcon()') &&
    code.includes('function PoemCheckIcon()') &&
    code.includes("copyText(it.l.t)") &&
    code.includes("'data-ok': copied === n ? 'true' : 'false'") &&
    code.includes('}, 1000);') &&
    code.includes('.wcd-poem-copy[data-ok="true"]{color:#1a7f37}') &&
    code.includes("'poem.copy': '点击复制'") &&
    code.includes("'poem.copy': 'Click to copy'") &&
    // 旧整行点击复制已拆除
    !code.includes('data-copied'),
  '诗词弹窗定高内滚，句尾小按钮复制→绿勾→1 秒回弹',
  '固定高度或复制按钮缺件',
);
// 牌局（Balatro 演示版）：数据内联 + 判定/计分/商店引擎 + 规则小丑 + CSS 牌面
check(
  code.includes('var POKER_BANK = {') &&
    code.includes('function pokerEvalHand') &&
    code.includes('function pokerScoreHand') &&
    code.includes('function pokerJokerApply') &&
    code.includes('function pokerShopRoll') &&
    code.includes('function pokerNewDeck') &&
    code.includes('function pokerJokerHasType') &&
    code.includes("txt.indexOf('包含') >= 0") &&
    code.includes("jokers[j].k === 'j_four_fingers'") &&
    code.includes('var POKER_JOKER_POOL = POKER_BANK.cards.filter') &&
    code.includes("ctx.hands[type]") &&
    code.includes("ev.hands || {}") &&
    code.includes('POKER_BANK.ante_base[game.ante - 1]') &&
    code.includes('POKER_JOKER_POOL') &&
    // 拼写陷阱：官方键名是双 t（gluttenous），防手滑改回单 t
    code.includes('j_gluttenous_joker') &&
    !code.includes('j_gluttonous_joker') &&
    code.includes('function PokerModal(props)') &&
    code.includes('h(PokerIcon)') &&
    code.includes("'tool.poker': '牌'") &&
    code.includes("'tool.poker': 'Cards'") &&
    code.includes("'poker.blindS': '小盲'") &&
    code.includes("'poker.pickN': '选 {n} 张牌'") &&
    code.includes("'poker.redeal': '再来一局'") &&
    code.includes('h(PokerIcon, { className: \'wcd-rgb-ticon\' })') &&
    code.includes('.wcd-poker{width:640px') &&
    code.includes('.wcd-poker-card.on{transform:translateY(-10px)') &&
    code.includes('.wcd-poker-card.mcard-m_glass{') &&
    code.includes('.wcd-poker-card.ed-e_polychrome,.wcd-poker-jk.ed-e_polychrome{') &&
    code.includes('.wcd-poker-overlay{'),
  '牌局齐全：数据内联、判定/计分/商店引擎、规则小丑、CSS 牌面',
  '牌局缺件',
);
check(
  code.includes('chips += pokerNominal(card) + (card.bonus || 0)') &&
    code.includes("return card.r === 14 ? 11 : (card.r >= 11 ? 10 : card.r);") &&
    code.includes('function sortHand(mode)') &&
    code.includes("sortHand('rank')") &&
    code.includes("sortHand('suit')") &&
    code.includes("'poker.sortRank': '按点数'") &&
    code.includes("'poker.sortSuit': '按花色'") &&
    code.includes('wcd-tool wcd-poker-ico') &&
    !code.includes('wcd-tool wcd-poker-btn'),
  '计分牌筹码按牌值（JQK+10/A+11）结算，手牌支持点数/花色排序，入口图标类名不与弹窗按钮冲突',
  '筹码/排序/入口按钮缺件',
);
check(
  // 塔罗/幻灵/星球统一走 applyCardEffect：强化/花色转换/升阶/删牌/生成，星球升牌型
  code.includes('function applyCardEffect(kind, k, cards)') &&
    code.includes("cs[i3].enh = cfg.mod_conv") &&
    code.includes('var si = SUIT_IDX(cfg.suit_conv);') &&
    code.includes("cs[i2].r = cs[i2].r >= 14 ? 2 : cs[i2].r + 1") &&
    code.includes('cfg.remove_card') &&
    code.includes('game.levels[cfg.hand_type] = (game.levels[cfg.hand_type] || 1) + 1') &&
    code.includes("if (kind === 'planet' || cfg.hand_type)") &&
    code.includes('game.settle = st;') &&
    code.includes("game.phase = 'settle';") &&
    code.includes('function confirmSettle()') &&
    code.includes('game.money += st.total || 0;') &&
    code.includes('game.ante > 8') &&
    code.includes("'poker.win': '八轮全通，胜利！'"),
  '盲注推进/塔罗幻灵星球效果/八轮胜负判定齐全',
  '牌局流程缺件',
);
// 左侧预览只显示牌型基础筹码×倍率；历史出牌记录与盲注结算界面齐全
check(
  code.includes('// 即时预览：只展示当前牌型的基础筹码 × 基础倍率') &&
    code.includes('var evd = pokerEvalHand(cs, game.jokers || []);') &&
    code.includes("var tab = POKER_HAND_TAB[evd.type] || POKER_HAND_TAB['High Card'];") &&
    code.includes('var chips = tab.chips + (lv - 1) * tab.l_chips;') &&
    code.includes('var mult = tab.mult + (lv - 1) * tab.l_mult;') &&
    !code.slice(code.indexOf('function previewScore() {'), code.indexOf('function playHand()')).includes('pokerScoreHand') &&
    code.includes('game.roundHistory.push({ type: r.type, chips: r.chips, mult: r.mult, score: r.score });') &&
    code.includes("className: 'wcd-poker-history'") &&
    code.includes("className: 'wcd-poker-settle'") &&
    code.includes("t('poker.cashout')") &&
    code.includes("t('poker.baseReward')") &&
    code.includes("t('poker.interest')") &&
    code.includes("t('poker.jokerMoney')") &&
    code.includes("t('poker.totalReward')") &&
    code.includes('onClick: confirmSettle') &&
    code.includes('game.roundHistory = [];') &&
    code.includes("'.wcd-poker-history{") &&
    code.includes("'.wcd-poker-settle{"),
  '左侧预览只计算牌型基础筹码×倍率，出牌记录与盲注结算界面齐全',
  '预览/历史/结算缺件',
);
// 盲注选择界面显示每个盲注所需分数
check(
  code.includes("h('span', { className: 'wcd-poker-blindneed' }, t('poker.target') + ' ' + Math.round(POKER_BANK.ante_base[game.ante - 1] * bl.mult).toLocaleString())") &&
    code.includes('.wcd-poker-blindneed{'),
  '盲注界面每个盲注卡显示所需分数',
  '盲注所需分数缺件',
);
// 牌桌布局：左侧基础信息，右侧顶部小丑/消耗品，下方主舞台；出牌在左、弃牌在右
check(
  code.includes("className: 'wcd-poker-layout'") &&
    code.includes("className: 'wcd-poker-side'") &&
    code.includes("className: 'wcd-poker-main'") &&
    code.includes("className: 'wcd-poker-top'") &&
    code.includes("className: 'wcd-poker-topjokers'") &&
    code.includes("className: 'wcd-poker-topcons'") &&
    code.includes("className: 'wcd-poker-stage'") &&
    code.includes("key: 'p', className: 'wcd-poker-btn pri'") &&
    code.includes("key: 'd', className: 'wcd-poker-btn'") &&
    code.indexOf("key: 'p', className: 'wcd-poker-btn pri'") < code.indexOf("key: 'd', className: 'wcd-poker-btn'") &&
    code.includes("h('span', { className: 'wcd-poker-sbart', style: pokerBlindArt(sideBl) })") &&
    code.includes('.wcd-poker-side{') &&
    code.includes('.wcd-poker-top{') &&
    code.includes('.wcd-poker-stage{') &&
    code.includes('@media (max-width:760px){.wcd-poker-layout{'),
  '牌桌改为左信息栏 + 右上小丑/消耗品 + 下方主舞台，出牌在左/弃牌在右',
  '牌桌新布局缺件',
);
// 左下侧改为截图式 HUD：比赛信息/选项按钮 + 出牌/弃牌/金币/底注/回合，比赛信息面板列出全部牌型
check(
  code.includes("className: 'wcd-poker-hud'") &&
    code.includes("className: 'wcd-poker-hudbtn info'") &&
    code.includes("className: 'wcd-poker-hudbtn opt'") &&
    code.includes("setOverlay('info')") &&
    code.includes("setOverlay('opt')") &&
    code.includes("className: 'wcd-poker-stat wcd-poker-statmoney'") &&
    code.includes("h('i', null, '/8')") &&
    code.includes("(game.ante - 1) * 3 + game.blindStep + 1") &&
    code.includes("var allHands = POKER_BANK.hands.slice();") &&
    !code.includes("POKER_BANK.hands.slice().reverse()") &&
    code.includes("var hchips = hdef.chips + (hlv - 1) * (hdef.l_chips || 0);") &&
    code.includes("var hmult = hdef.mult + (hlv - 1) * (hdef.l_mult || 0);") &&
    code.includes("var hcnt = (game.handCounts && game.handCounts[hdef.name]) || 0;") &&
    code.includes("t('poker.handTimes')") &&
    code.includes("'poker.runinfo': '比赛信息'") &&
    code.includes("'poker.options': '选项'") &&
    code.includes("'poker.hudRound': '回合'") &&
    code.includes(".wcd-poker-hudbtn.info{background:linear-gradient(180deg,#ff8a6b") &&
    code.includes(".wcd-poker-hud{display:grid;grid-template-columns:66px minmax(0,1fr)") &&
    code.includes("overlay === 'opt' && (function () {"),
  '左下侧改为比赛信息/选项按钮 + 出牌/弃牌/金币/底注/回合网格，比赛信息面板展示全部牌型的等级、筹码×倍率与打出次数',
  '左下侧 HUD / 比赛信息面板缺件',
);
// 牌局贴图与商店分区：小丑/塔罗/星球/优惠券/卡包/手牌/盲注均用真实贴图；hover 显示效果；商店分四区
check(
  code.includes('var POKER_ART = {') &&
    code.includes('function pokerCardArt(card)') &&
    code.includes('function pokerDeckArt(c)') &&
    code.includes('function pokerBlindArt(bl)') &&
    code.includes('function pokerArtStyle(atlas, pos)') &&
    code.includes('function pokerDescLines(k, jk, game)') &&
    code.includes('function shopCost(it)') &&
    code.includes('pokerShopRoll(game.jokers.map(function (j) { return j.k; }), game.vouchers || [], game.voucherOffer, game.shopCount === 1, game.played, game.poolFlags)') &&
    code.includes('function pokerShopRerollJokers(g)') &&
    code.includes('pokerShopRerollJokers(game);') &&
    !code.includes('game.voucherOffer, false, game.played, game.poolFlags') &&
    code.includes('game.vouchers.push(it.k)') &&
    code.includes("it.kind === 'voucher' ? t('poker.vouchername')") &&
    code.includes("sec(t('poker.secJoker'), shopSections.joker, 'wcd-poker-secjoker')") &&
    code.includes("sec(t('poker.secCons'), shopSections.cons, 'wcd-poker-seccons')") &&
    code.includes("(it.kind === 'tarot' || it.kind === 'planet' || it.kind === 'spectral') ? 'cons' : 'joker';") &&
    code.includes("sec(t('poker.secVoucher'), shopSections.voucher, 'wcd-poker-secvoucher')") &&
    code.includes("sec(t('poker.secPack'), shopSections.pack, 'wcd-poker-secpack')") &&
    code.includes('onMouseEnter') &&
    code.includes("className: 'wcd-poker-tipbox'") &&
    code.includes('.wcd-poker-tipbox{') &&
    code.includes('.wcd-poker-gart{') &&
    code.includes('.wcd-poker-jart{') &&
    code.includes('.wcd-poker-cart{') &&
    code.includes('.wcd-poker-blindart{') &&
    code.includes('backgroundImage: \'url("\' + POKER_ART[a.key] + \'")'),
  '牌局卡牌/盲注使用真实贴图，商店 hover 展示效果并分为小丑/消耗/优惠券/卡包区，优惠券可购买',
  '牌局贴图/商店分区/悬浮提示缺件',
);
// 手牌默认按点数，弃牌/出牌/换盲补牌后沿用本局最后一次排序方式
check(
  code.includes("sortMode: 'rank'") &&
    code.includes('function applyHandSort()') &&
    code.includes("game.sortMode = mode === 'suit' ? 'suit' : 'rank'") &&
    code.includes('hand.sort(function (a, b) { return b.r - a.r || a.s - b.s; })') &&
    (code.match(/applyHandSort\(\);/g) || []).length >= 3,
  '手牌默认按点数排序，补牌与换盲沿用本局记住的点数/花色排序',
  '手牌自动排序/排序记忆缺件',
);
// 商店默认 3 小丑 + 1 优惠券 + 2 卡包；32 款卡包按原版权重抽取、首店必出普通小丑包；Showman 允许重复；标准包入牌组；灵魂浮层；优惠券按底注固定
check(
  code.includes('function pokerPackItems(packKey, ownedKeys, played, poolFlags)') &&
    code.includes('function pokerPickVoucher(ownedVouchers)') &&
    code.includes("tarot: 'p_arcana_normal_1', planet: 'p_celestial_normal_1'") &&
    code.includes("buffoon: 'p_buffoon_normal_1', spectral: 'p_spectral_normal_1'") &&
    code.includes('POKER_PACK_WEIGHTS') &&
    code.includes('p_spectral_mega_1: 0.07') &&
    code.includes('p_buffoon_mega_1: 0.15') &&
    code.includes('function pokerPickPack(firstShop)') &&
    code.includes("'p_buffoon_normal_' + (Math.random() < 0.5 ? 1 : 2)") &&
    code.includes('function pokerPackChoose(packKey)') &&
    code.includes("kind === 'planet' ? pokerPlanetPool(played)") &&
    code.includes("var count = (cfg.extra && typeof cfg.extra === 'number') ? cfg.extra : 2;") &&
    code.includes('var packKey = pokerPickPack(p === 0 && firstShop);') &&
    code.includes("var showman = ownedList.indexOf('j_ring_master') >= 0;") &&
    code.includes("var showman = (ownedKeys || []).indexOf('j_ring_master') >= 0;") &&
    code.includes('if (owned[jk] && !shopShowman) continue;') &&
    code.includes('POKER_SOUL_POS') &&
    code.includes('j_hologram: { x: 2, y: 9 }') &&
    code.includes('function pokerCardArtSoul(card, soulPos)') &&
    (code.match(/pokerCardArtSoul\(/g) || []).length >= 3 &&
    code.includes("if (game.packKind === 'standard')") &&
    code.includes('game.fullDeck.push(nc);') &&
    code.includes('pokerOnCardAdded(game, nc);') &&
    code.includes('standardCard ? pokerDeckArt(pk) : pokerCardArtSoul(pidx, POKER_SOUL_POS[pk])') &&
    (code.match(/if \(game\.packPickCount >= pokerPackChoose\(game\.packKey\)\) closePack\(\);/g) || []).length >= 4 &&
    code.includes('g.voucherOffer = pokerPickVoucher(g.vouchers)') &&
    code.includes('game.voucherOffer = pokerPickVoucher(game.vouchers || [])') &&
    code.includes('game.voucherOffer = null;') &&
    code.includes("if (game.packKind === 'buffoon')") &&
    code.includes('pokerAddJoker(game, game.packItems[i]);') &&
    !code.includes('// 消耗牌：塔罗/星球各半'),
  '商店 3 小丑 + 1 优惠券 + 2 卡包；32 款卡包按原版权重、首店普通小丑包、Showman 可重复、标准包入牌组、全息/传说灵魂浮层、优惠券按底注刷新',
  '商店默认配置/卡包种类与权重/首店包/标准包/Showman/灵魂浮层/优惠券缺件',
);
// 普通拓展包点数渲染与混沌小丑免费重掷修复
check(
  code.includes('pokerRankName(pk.r)') &&
    !code.includes('pokerCardRankName') &&
    code.includes("if (k === 'j_chaos') game.freeRerolls = (game.freeRerolls || 0) + 1;") &&
    code.includes("if (jk.k === 'j_chaos') game.freeRerolls = Math.max(0, (game.freeRerolls || 0) - 1);"),
  '普通拓展包不再调用未定义点数函数；混沌小丑购入立即获得一次免费重掷、卖出同步收回',
  '普通包渲染崩溃或混沌小丑免费重掷修复缺失',
);
// 标准包卡牌白底与卡文迪许卡池门槛
check(
  code.includes('.wcd-poker-gart.deck{background-color:#fff;box-sizing:border-box}') &&
    code.includes("className: 'wcd-poker-gart' + (standardCard ? ' deck' : '')") &&
    code.includes('function pokerPoolAllowed(k, poolFlags)') &&
    code.includes("if (k === 'j_cavendish') return !!flags.gros_michel_extinct;") &&
    code.includes("if (k === 'j_gros_michel') return !flags.gros_michel_extinct;") &&
    code.includes('if (!pokerPoolAllowed(jk, poolFlags)) continue;') &&
    code.includes('pokerPoolAllowed(k, poolFlags);') &&
    code.includes('game.poolFlags.gros_michel_extinct = true;') &&
    code.includes('poolFlags: {},') &&
    code.includes('if (!g.poolFlags || typeof g.poolFlags !== \'object\') g.poolFlags = {};') &&
    (code.match(/game\.played, game\.poolFlags\)/g) || []).length >= 2 && code.includes('pokerShopRollJoker(owned, exclude, g.poolFlags)'),
  '标准包牌面为白底；大麦克香蕉未灭绝时卡文迪许不进商店和卡包，灭绝后大麦克退出卡池',
  '标准包白底或卡文迪许卡池门槛缺失',
);
// 商店无独立消耗牌区：消耗牌仅由优惠券效果进入小丑同一卡池；消耗槽只显示图片且星球牌可选中使用/卖出
check(
  code.includes('function addCons(kind, pool, mult)') &&
    code.includes("vouchersOwned.indexOf('v_tarot_merchant') >= 0 ? 2 : 0") &&
    code.includes("addCons('tarot', POKER_TAROT_POOL, tarotMult);") &&
    code.includes("addCons('planet', pokerPlanetPool(played), planetMult);") &&
    !code.includes('// 商店消耗牌：2 张') &&
    code.includes("sec(t('poker.secCons'), shopSections.cons, 'wcd-poker-seccons')") &&
    code.includes("(it.kind === 'tarot' || it.kind === 'planet' || it.kind === 'spectral') ? 'cons' : 'joker';") &&
    code.includes("var canUse = (game.phase === 'play' || game.phase === 'shop') && canUseCard(cc.k);") &&
    !code.includes("h('span', { className: 'wcd-poker-consn' }, POKER_IDX[cc.k].zh),") &&
    code.includes('.wcd-poker-top .wcd-poker-cons{') &&
    code.includes('flex-direction:column;gap:2px;overflow:visible}') &&
    !code.includes('text-align:center;overflow:hidden}'),
  '商店取消消耗牌区、优惠券效果驱动的同池消耗牌、消耗槽仅图片且星球牌可使用/卖出',
  '商店消耗牌池或消耗槽交互缺件',
);
// Boss 分池：普通底注不抽最终 Boss，第 8 底注从最终 Boss 池抽
check(
  code.includes('function pokerPickBoss(ante)') &&
    code.includes('var pool = POKER_BANK.blinds.filter(function (b, i) {') &&
    code.includes("var isFinal = b.k.indexOf('bl_final_') === 0;") &&
    code.includes('return finalAnte ? isFinal : !isFinal;') &&
    code.includes('var boss = pokerPickBoss(1);') &&
    code.includes('game.boss = pokerPickBoss(game.ante);'),
  '普通底注只随机普通 Boss，最终 Boss 仅在第 8 底注出现',
  'Boss 分池逻辑缺失',
);

// 特殊星球解锁：打出过五条/同花葫芦/同花五条后，对应星球才会进星球包候选池
check(
  code.includes("var POKER_SECRET_PLANET = { c_planet_x: 'Five of a Kind', c_ceres: 'Flush House', c_eris: 'Flush Five' }") &&
    code.includes('function pokerPlanetPool(played)') &&
    code.includes('return !ht || !!(played && played[ht]);') &&
    code.includes(": kind === 'planet' ? pokerPlanetPool(played)") &&
    code.includes(": kind === 'spectral' ? POKER_SPECTRAL_POOL") &&
    code.includes('played: {},') &&
    code.includes('game.played[r.type] = 1;') &&
    code.includes('game.shopCount === 1, game.played, game.poolFlags);') &&
    code.includes('pokerShopRerollJokers(game);'),
  '特殊牌型的星球牌需本局打出过对应牌型后才会从星球包开出',
  '特殊星球解锁条件缺件',
);

// 本轮修复：镣铐 Boss 手牌上限-1、无滚动条+商店分区布局、卡包说明/三选一即用、
// 塔罗/幻灵包用临时手牌、拖拽排序、点击选中弹出操作、消耗牌选牌校验
check(
  code.includes("if (inBlind && game.phase === 'play' && game.blindStep === 2 && game.boss && game.boss.k === 'bl_manacle')") &&
    code.includes('game.hand = game.deck.splice(0, handLimit(true));') &&
    code.includes('.wcd-poker-side,.wcd-poker-body,.wcd-poker-stage,.wcd-poker-shop,.wcd-poker-packwrap{overflow:hidden}') &&
    code.includes('grid-template-areas:"joker joker" "voucher pack" "acts acts"') &&
    code.includes("if (c.set === 'Booster' && cfg.extra)") &&
    code.includes("return ['从最多' + cfg.extra + '张' + bname + '中选择' + pickN + '张', btail];") &&
    code.includes("var count = (cfg.extra && typeof cfg.extra === 'number') ? cfg.extra : 2;") &&
    code.includes("if (game.packKind === 'planet')") &&
    code.includes('game.packHand = applyCardEffect(game.packKind, k, game.packHand || []);') &&
    code.includes("function packUsesHand() { return game.phase === 'pack' && (game.packKind === 'tarot' || game.packKind === 'spectral'); }") &&
    code.includes("game.packHand = (it.packKind === 'tarot' || it.packKind === 'spectral') ? drawPackHand() : null;") &&
    code.includes("dragProps('hand', idx)") &&
    code.includes("dragProps('joker', ji)") &&
    code.includes("dragProps('cons', ci)") &&
    code.includes('var moved = arr.splice(from, 1)[0];') &&
    code.includes('arr.splice(to, 0, moved);') &&
    code.includes('game.selJoker = game.selJoker === idx ? -1 : idx;') &&
    code.includes('game.selCons = game.selCons === idx ? -1 : idx;') &&
    code.includes('.wcd-poker-pop{') &&
    code.includes("function canUseCard(k)") &&
    code.includes("function targetNeed(k)") &&
    code.includes('disabled: !canUse,') &&
    code.includes('if (!canUseCard(k)) return;'),
  '七项交互修复齐全：镣铐/无滚动条布局/卡包说明与即用/开包手牌/拖拽/选中弹出/使用校验',
  '牌局交互修复缺件',
);

// 巨蟒 Boss 抽 3 张、倒吊人最多删 2 张并修正说明、比赛信息牌型高→低、库存过剩买券即补位、开包手牌按当前规则排序
check(
  code.includes('function serpentDrawCount()') &&
    code.includes("if (game.blindStep !== 2 || !game.boss || game.boss.k !== 'bl_serpent' || game.bossDisabled) return 0;") &&
    code.includes('if ((game.handsPlayedRound || 0) > 0 || (game.discardsUsedRound || 0) > 0) return 3;') &&
    code.includes('var sdraw = afterAction ? serpentDrawCount() : 0;') &&
    (code.match(/drawTo8\(true\);/g) || []).length >= 2 &&
    code.includes("if (c.kind !== 'planet') drawTo8();") &&
    !code.includes("if (k === 'c_hanged_man') max = 1;") &&
    !code.includes("k === 'c_strength' || k === 'c_hanged_man' || cfg.suit_conv") &&
    code.includes("case 'c_hanged_man':") &&
    code.includes("return ['摧毁最多2张', '选定卡牌'];") &&
    code.includes('function pokerShopSlotCount(vouchersOwned)') &&
    code.includes("if (vs.indexOf('v_overstock_norm') >= 0) n++;") &&
    code.includes("if (vs.indexOf('v_overstock_plus') >= 0) n++;") &&
    code.includes('function pokerShopRollJoker(ownedKeys, excludeKeys, poolFlags)') &&
    code.includes('function pokerShopReplenish(g)') &&
    code.includes('var slotCount = pokerShopSlotCount(vouchersOwned);') &&
    code.includes("if (it.k === 'v_overstock_norm' || it.k === 'v_overstock_plus') pokerShopReplenish(game);") &&
    code.includes('function sortCardsByMode(arr)') &&
    code.includes('sortCardsByMode(game.hand);') &&
    code.includes('sortCardsByMode(drawn);') &&
    code.includes('var drawn = src.slice(0, Math.min(lim, src.length));'),
  '巨蟒/倒吊人/比赛信息排序/库存过剩补位/开包排序五项修复齐全',
  '五项修复存在缺件',
);

// 侠盗小丑按原版结算：只累加其他小丑的售价，单张时 +0；战斗中右键取消全部手牌选择
check(
  code.includes('function pokerSellValue(k, ed, extraValue)') &&
    code.includes("case 'j_swashbuckler':") &&
    code.includes('for (i = 0; i < all.length; i++) if (all[i] && all[i] !== ctx.selfJoker) total += pokerSellValue(all[i].k, all[i].ed, all[i].extra_value);') &&
    code.includes('function sellValue(k, ed, extraValue) { return pokerSellValue(k, ed, extraValue || 0); }') &&
    code.includes('// 战斗中右键一键取消所有已选手牌（不弹浏览器菜单）') &&
    code.includes('onContextMenu: function (e) {') &&
    code.includes('if (!game.sel || !Object.keys(game.sel).length) return;'),
  '侠盗只累加其他小丑售价且单张不生效，战斗右键取消所有选牌',
  '侠盗结算或右键取消选牌缺件',
);

// 原版小丑规则复刻：individual 逐张触发、奇偶/A 判定、主阶段条件、爆米花/拉面叠层自毁、触发顺序
check(
  code.includes('function pokerJokerIndividual(jk, ctx, card, state, copied)') &&
    code.includes('return pokerCardHasSuit(card, ancSuit, ctx.jokers) ?') &&
    code.includes('return (card.r <= 10 && card.r >= 2 && card.r % 2 === 0) ? { mult: ex } : null;') &&
    code.includes('if ((card.r <= 10 && card.r >= 2 && card.r % 2 === 1) || card.r === 14) return { chips: ex };') &&
    code.includes('return card.r === 14 ? { chips: ex.chips, mult: ex.mult } : null;') &&
    code.includes('return (ctx.discardsLeft || 0) === dr ? { mult: (ex && ex.mult) || 15 } : null;') &&
    code.includes('function pokerJokersOnDiscard(jokers, cards, game, state)') &&
    code.includes('if (cur - step <= 1) { jokers.splice(i, 1); break; }') &&
    code.includes('function pokerJokersEndRound(jokers, game)') &&
    code.includes('if (cur - step <= 0) destroy = true; else jk.mult = cur - step;') &&
    code.includes('for (var i4 = 0; i4 < effList.length; i4++) {') &&
    code.includes('var ir = pokerJokerIndividual(ie.src, ctx, card, { luckyTrigger: luckyTrigger, firstFace: firstFace, hits: rep, index: ci }, ie.copied);') &&
    code.includes('pokerJokersOnDiscard(game.jokers, discarded, game, { firstDiscard: firstDiscard });') &&
    code.includes('pokerJokersEndRound(game.jokers, game);') &&
    code.includes('var curM = jk.mult != null ? jk.mult : cfg.mult;') &&
    code.includes('var curX = jk.x_mult != null ? jk.x_mult : cfg.Xmult;') &&
    code.includes("lines[0] = '+' + pm + '倍率';") &&
    code.includes("lines[0] = 'X' + rx + '倍率';"),
  '小丑规则按官方顺序触发：150 小丑 individual 逐张/主阶段/弃牌/回合结束/叠层悬停显示',
  '原版小丑规则复刻缺件',
);

// 灵魂牌只生成传说小丑（rarity 4），不混入稀有牌
check(
  code.includes('var legends = POKER_JOKER_POOL.filter(function (jk) { return POKER_IDX[jk].rarity === 4; });') &&
    !code.includes('POKER_IDX[jk].rarity >= 3'),
  '灵魂牌只从传说小丑（rarity 4）中生成，不再混入英雄/部落等稀有牌',
  '灵魂牌生成池仍会抽到非传说小丑',
);

// 负片小丑：显示效果、附加售价、扩展小丑槽位；商店优惠券/卡包 1:2 同行；手牌取消悬停提示
check(
  code.includes('.wcd-poker-shop{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);grid-template-areas:"joker joker" "voucher pack" "acts acts"') &&
    !code.includes('var tipProps = {') &&
    code.includes('if (ed && POKER_IDX[ed]) lines = lines.concat(pokerDescLines(ed));') &&
    code.includes("(!jk.flipped && jk.ed) ? h('span', { key: 'shine', className: 'wcd-poker-shine' }) : null,") &&
    code.includes('var extra = { e_foil: 10, e_holo: 15, e_polychrome: 20, e_negative: 5 }[ed] || 0;') &&
    code.includes('game.money += sellValue(jk.k, jk.ed, jk.extra_value);') &&
    code.includes('function jokerSlots()') &&
    code.includes('for (var ji = 0; ji < jokerSlots(); ji++)') &&
    code.includes("game.jokers.length + '/' + jokerSlots()") &&
    code.includes('if (game.jokers.length >= jokerSlots()) return;') &&
    code.includes('.wcd-poker-jk.ed-e_negative .wcd-poker-shine'),
  '负片小丑显示/售价/槽位与商店1:2布局、手牌取消悬停提示齐全',
  '负片或新版商店/手牌悬停改动缺件',
);

// 叠层小丑悬停显示当前层数/数值；牌局 localStorage 自动存档，关闭重开后恢复整局
check(
  code.includes('function pokerJokerCurrentLine(jk, game)') &&
    code.includes('function pokerNumText(v)') &&
    code.includes('if (jk && k !== \'j_popcorn\' && k !== \'j_ramen\') {') &&
    code.includes('var curLine = pokerJokerCurrentLine(jk, game);') &&
    code.includes('if (curLine) lines.push(curLine);') &&
    code.includes('var lines = pokerDescLines(key, state, g);') &&
    code.includes("var POKER_SAVE_KEY = 'wcd.poker.save.v1';") &&
    code.includes('localStorage.setItem(POKER_SAVE_KEY, JSON.stringify(g));') &&
    code.includes('localStorage.getItem(POKER_SAVE_KEY)') &&
    code.includes('gRef.current = pokerLoadGame() || pokerNewGame();') &&
    code.includes('pokerSaveGame(gRef.current);') &&
    code.includes('POKER_UID = maxId;'),
  '叠层小丑悬停显示当前层数，牌局自动存档并在关闭重开后恢复',
  '叠层当前值提示或牌局存档/读档缺件',
);

// 描述修正：概率/叠层成长数值/占位符与当前回合目标花色点数按配置生成正确文案
check(
  code.includes('function pokerDescFix(k, jk, game)') &&
    code.includes('var fixed = pokerDescFix(k, jk, game);') &&
    code.includes("'有1/2的几率获得$2'") &&
    code.includes("'+' + num(eo.mult, 15) + '倍率'") &&
    code.includes("'X' + num(eo.Xmult, 3) + '倍率'") &&
    code.includes("'有1/' + num(eo.odds, 2) + '的几率给予X' + num(eo.Xmult, 1.5) + '倍率'") &&
    code.includes("'有1/' + num(eo.odds, 2) + '的几率给予$' + num(eo.dollars, 1)") &&
    code.includes("'这张小丑牌获得X' + num(ex, 0.1) + '倍率'") &&
    code.includes("'这张小丑牌获得+' + num(ex, 2) + '倍率'") &&
    code.includes("'手牌上限-' + num(eo.h_size, 2)") &&
    code.includes("'每弃掉一张' + suitLabel(casName) + '牌'") &&
    code.includes("lines: pokerDescLines(item.k, null, game),") &&
    code.includes("lines: pokerDescLines(key, null, game)") &&
    code.includes("return ['每弃掉' + num(eo.discards, 23) + '张牌'"),
  '小丑描述修正：概率/成长数值/占位符与当前目标花色点数按配置正确生成',
  '小丑描述修正缺件',
);

// 漏描述修复：灵质/幽灵/命运之轮/摔跤手/备用裤子/牌组/强化牌补充完整文案
check(
  code.includes("return ['给随机一张小丑牌', '添加负片版次', '手牌上限-1'];") &&
    code.includes("return ['生成一张随机的稀有小丑牌', '将其设为负片', '将资金变为$0'];") &&
    code.includes("return ['有1/4的几率', '给一张随机小丑牌', '添加闪箔、镭射或多彩版本'];") &&
    code.includes("return ['售出这张小丑牌', '会消除当前回合中', 'Boss盲注的限制条件'];") &&
    code.includes("return ['如果打出的牌中包含', '两对', '则这张小丑牌获得+' + num(ex, 2) + '倍率'];") &&
    code.includes("case 'm_glass':") &&
    code.includes("case 'm_lucky':") &&
    code.includes("case 'b_magic':") &&
    code.includes("case 'b_nebula':") &&
    code.includes("case 'b_zodiac':") &&
    code.includes("case 'b_anaglyph':"),
  '所有漏描述卡牌（灵质/幽灵/命运之轮/摔跤手/备用裤子/牌组/强化牌）文案已补齐',
  '仍有漏描述卡牌',
);

// 扑克牌强化/版次/蜡封悬停说明：概率使用静态字面量，普通牌不弹
check(
  code.includes('function pokerCardTip(c)') &&
    code.includes('var POKER_ENH_DESC = {') &&
    code.includes("m_bonus: ['+30筹码'],") &&
    code.includes("m_gold: ['回合结束时若留在手牌中', '获得$3'],") &&
    code.includes("m_lucky: ['计分时有1/5的几率 +20倍率', '有1/15的几率获得$20'],") &&
    code.includes("m_steel: ['留在手牌中时', '给予X1.5倍率'],") &&
    code.includes("m_glass: ['X2倍率', '计分后有1/4的几率被摧毁'],") &&
    code.includes('var POKER_ED_DESC = {') &&
    code.includes('var POKER_SEAL_DESC = {') &&
    code.includes("var cardHover = {") &&
    code.includes('if (tip) showTip(tip, e);') &&
    code.includes('}, cardHover, dragProps(\'hand\', idx))'),
  '扑克牌强化/版次/蜡封悬停说明齐全且概率为静态字面量',
  '扑克牌说明缺件',
);

// 扑克牌三层特效（强化/版次/蜡封）独立叠加显示，石头牌也保留版次与蜡封；任意一层存在时悬停显示分组说明
check(
  code.includes("if (c.seal) cls += ' seal-' + c.seal;") &&
    code.includes("if (c.enh === 'm_stone') {\n            inner.push(h('span', { key: 'stone', className: 'wcd-poker-stone' }));") &&
    code.includes("if (c.ed) inner.push(h('span', { key: 'shine', className: 'wcd-poker-shine' }));") &&
    code.includes("if (c.seal && POKER_SEAL_ZH[c.seal]) {") &&
    code.includes("inner.push(h('span', { key: 'seal', className: 'wcd-poker-seal s-' + c.seal }));") &&
    code.includes("'.wcd-poker-jk{height:104px;border-style:dashed;padding:4px;overflow:visible;position:relative}'") &&
    code.includes("'.wcd-poker-shine{position:absolute;inset:0;border-radius:5px;pointer-events:none;mix-blend-mode:screen;z-index:1}'") &&
    code.includes('.wcd-poker-face{filter:url(#wcd-card-ink)}') &&
    code.includes('.wcd-poker-card.ed-e_negative .wcd-poker-face{filter:invert(1)}') &&
    code.includes('.wcd-poker-card.mcard-m_bonus::before{background:#eef6ff url("data:image/svg+xml,') &&
    code.includes('%233b82f6') &&
    code.includes('.wcd-poker-card.mcard-m_mult::before{background:#fff1f0 url("data:image/svg+xml,') &&
    code.includes('%23e5484d') &&
    code.includes('M18%200%20L25%2015%20L11%2030') &&
    code.includes('M38%200%20L45%2015%20L31%2030') &&
    code.includes("id: 'wcd-card-ink'") &&
    code.includes("values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -1 -1 -1 0 2.4'") &&
    code.includes("h('feComposite', { 'in': 'ink', in2: 'SourceGraphic', operator: 'in' })") &&
    code.includes('.wcd-poker-card.ed-e_negative{box-shadow:0 0 0 2px #d0d7de,0 0 8px rgba(255,255,255,.28)}') &&
    code.includes('.wcd-poker-jk.ed-e_negative .wcd-poker-jart{filter:invert(1)}') &&
    code.includes('.wcd-poker-card.mcard-m_wild::before{background:linear-gradient(135deg,#ffd1dc,#fff3b0,#c7f2d0,#c9e4ff)}') &&
    code.includes("'.wcd-poker-seal{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;") &&
    code.includes("'.wcd-poker-seal.s-Red{background:radial-gradient(") &&
    code.includes("'.wcd-poker-seal.s-Gold{background:radial-gradient(") &&
    code.includes("'.wcd-poker-seal.s-Blue{background:radial-gradient(") &&
    code.includes("'.wcd-poker-seal.s-Purple{background:radial-gradient(") &&
    code.includes("lines.push('【强化】');") &&
    code.includes("lines.push('【版次】');") &&
    code.includes("lines.push('【蜡封】' + POKER_SEAL_DESC[c.seal]);") &&
    code.includes("if (c0.ed && POKER_IDX[c0.ed]) cLines = cLines.concat(pokerDescLines(c0.ed));") &&
    code.includes('.wcd-poker-cons.ed-e_negative .wcd-poker-cart{filter:invert(1)}') &&
    code.includes('.wcd-poker-cons.ed-e_negative{border-color:#d0d7de;box-shadow:0 0 8px rgba(255,255,255,.28)}'),
  '强化/版次/蜡封三层显示互不遮挡，石头牌保留版次蜡封，悬停说明按层分组',
  '三层特效叠加或说明缺件',
);

// 选项面板卡牌预览：随机点数花色、三维度各一行、单选强化/版次/蜡封、点击卡牌重随机
check(
  code.includes("var pvCardState = React.useState(function () {") &&
    code.includes("return pokerMakeCard(2 + ((Math.random() * 13) | 0), (Math.random() * 4) | 0, null, null, null);") &&
    code.includes("function rerollPreview() {") &&
    code.includes("function setPreviewPart(field, value) {") &&
    code.includes("'poker.previewTitle': '卡牌预览'") &&
    code.includes("'poker.previewTitle': 'Card Preview'") &&
    code.includes("var pvEnhs = ['m_bonus', 'm_mult', 'm_gold', 'm_lucky', 'm_steel', 'm_glass', 'm_wild', 'm_stone'];") &&
    code.includes("var pvEds = ['e_foil', 'e_holo', 'e_polychrome', 'e_negative'];") &&
    code.includes("var pvSeals = ['Red', 'Gold', 'Blue', 'Purple'];") &&
    code.includes("pvRow(t('poker.dimEnh'), pvEnhs, 'enh', pvCard.enh, pvName)") &&
    code.includes("pvRow(t('poker.dimEd'), pvEds, 'ed', pvCard.ed, pvName)") &&
    code.includes("pvRow(t('poker.dimSeal'), pvSeals, 'seal', pvCard.seal, function (k) { return POKER_SEAL_ZH[k] || k; })") &&
    code.includes("className: 'wcd-poker-pvcard',") &&
    code.includes("onClick: function () { rerollPreview(); hideTip(); },") &&
    code.includes("className: 'wcd-poker-pvopt' + (cur === k ? ' on' : '')") &&
    code.includes("'.wcd-poker-preview{display:flex;gap:14px;align-items:stretch;flex-wrap:wrap}'") &&
    code.includes("'.wcd-poker-pvcard{display:flex;align-items:center;justify-content:center;width:100%;height:122px;cursor:pointer;user-select:none}'") &&
    code.includes("'.wcd-poker-pvopt.on{background:linear-gradient(180deg,#ffe08a,#f2b04a);"),
  '选项面板卡牌预览：随机牌面、三维度单选、点击重随机',
  '选项面板卡牌预览缺件',
);

// 自检修复：小丑版次计分、安卡保留版次、幻灵可随机给任意小丑负片、幽灵生成负片稀有牌、小丑版次描边、商店消耗品独立分区
check(
  code.includes('// ===== context.joker_main（含 Blueprint/Brainstorm、棒球卡） =====') &&
    code.includes("if (outer.ed === 'e_polychrome') mult *= 1.5;") &&
    code.includes("if (outer.ed === 'e_foil') chips += 50;") &&
    code.includes('function pokerCopyJoker(jk, overrides)') &&
    code.includes('var copy1 = pokerCopyJoker(src);') &&
    code.includes('var copy2 = pokerCopyJoker(src);') &&
    code.includes("if (k === 'c_ectoplasm' && !(game.jokers || []).length) return false;") &&
    code.includes("game.jokers[(Math.random() * game.jokers.length) | 0].ed = 'e_negative';") &&
    code.includes("pokerAddJoker(game, rares[(Math.random() * rares.length) | 0], 'e_negative');") &&
    code.includes('.wcd-poker-card.ed-e_foil,.wcd-poker-jk.ed-e_foil{') &&
    code.includes('gridTemplateAreas: shopSections.cons.length') &&
    code.includes("sec(t('poker.secCons'), shopSections.cons, 'wcd-poker-seccons')"),
  '小丑版次计分/复制保留/幻灵负片目标/幽灵负片/描边/商店消耗品分区修复齐全',
  '自检逻辑修复缺件',
);

// 图标 base64 防手抄：内联串必须与 assets/icons 原文件逐字符一致
// （手抄错一个字符 → PNG 中段坏字节 → 解码器渐进渲染只显示上半截）
const gemB64 = fs.readFileSync(new URL('../assets/icons/gem.png', import.meta.url)).toString('base64');
const poemB64 = fs.readFileSync(new URL('../assets/icons/poem.png', import.meta.url)).toString('base64');
check(
  code.includes(gemB64) && code.includes(poemB64),
  '内联图标 base64 与原文件逐字符一致（gem/poem）',
  '有图标 base64 被抄坏——解码会只显示上半截',
);
// 数独：三档难度（简单=singles 可解保证 / 中等=34 提示 / 困难=26 提示深挖）+ singles-only 评分器
check(
  code.includes('function sudGrade') &&
    code.includes('sudMake(40, true)') &&
    code.includes('sudMake(26)') &&
    code.includes('sudMake(34)') &&
    code.includes("'sud.diffNow'") &&
    code.includes("'sud.easy'") &&
    code.includes("'sud.hard'"),
  '数独有三档难度、评分器与难度切换按钮',
  '数独难度分档不完整',
);
// 数独草稿：Ctrl+数字打草稿，位掩码按 1–9 有序，居中一行、字数越多字号越小
check(
  code.includes('function toggleMarks') &&
    code.includes('e.ctrlKey || e.metaKey') &&
    code.includes("'sud.draft'") &&
    code.includes('.wcd-sud-mk{') &&
    code.includes('.wcd-sud-mk[data-mk="long"]') &&
    code.includes('.wcd-sud-mk[data-mk="full"]') &&
    code.includes('data-multi'),
  '数独有 Ctrl 多选、草稿模式与分级字号',
  '数独草稿功能不完整',
);
// 数独拖选：Ctrl 放开=清空选择后滑过多选，Ctrl 按住=追加；难度偏好写 localStorage 跨刷新沿用
check(
  code.includes('onPointerEnter') &&
    code.includes('e.buttons & 1') &&
    code.includes('function sudPeers') &&
    code.includes("'wcd.sud.diff'"),
  '数独有拖拽多选与难度记忆',
  '数独拖选或难度记忆缺失',
);
// 数独收尾：选中格统一色 A、同数提示 B 更浅、WASD 同方向键、去红按钮清掉冲突草稿
check(
  code.includes("'sud.dered'") &&
    code.includes('function clearBadMarks') &&
    code.includes("k === 'w' || k === 'W'") &&
    code.includes('.wcd-sud-c[data-multi="true"]{background:#d2e2fe}') &&
    code.includes('.wcd-sud-c[data-same="true"]{background:#e2ebfd}') &&
    code.includes('(!game.multi || !game.multi.length)'),
  '数独有去红按钮、WASD 移动与统一选中配色',
  '数独去红/WASD/配色缺失',
);
// 数独标记：新题与去红之间的一键候选，未打草稿的空格写满 peers 排除后的候选
check(
  code.includes("'sud.demark'") &&
    code.includes('function fillAllMarks') &&
    code.includes('~badMaskOf(i) & 0x1ff') &&
    code.indexOf("t('sud.demark')") > code.indexOf("t('sud.new')") &&
    code.indexOf("t('sud.dered')") > code.indexOf("t('sud.demark')"),
  '数独有一键候选标记按钮',
  '数独标记按钮缺失',
);
// 数独撤销/重做：一次 setGame 记一步、选择不入栈、新题清历史、恢复保留选中格
check(
  code.includes("'sud.undo'") &&
    code.includes("'sud.redo'") &&
    code.includes('function snapGame') &&
    code.includes('function commitGame') &&
    code.includes('function undoSud') &&
    code.includes('function redoSud') &&
    code.includes('resetGame(sudNewGame(') &&
    code.includes('SUD_REDO.push(snapGame())') &&
    code.includes("e.key === 'z' || e.key === 'Z'") &&
    code.includes('if (e.shiftKey) redoSud()') &&
    // undo/redo 恢复时保留当前选中与多选（快照恢复行在两个函数里各一处）
    (code.match(/values: s\.values, sel: game\.sel/g) || []).length === 2,
  '数独有撤销/重做（一步=一次 setGame，选择不算步数）',
  '数独撤销/重做缺失',
);
// 撤销/重做图标：同一几何数据镜像，严格左右对称；按钮靠左、其余靠右中间留空
check(
  code.includes('matrix(-1 0 0 1 16 0)') &&
    code.includes("h('path', { d: 'M8 4.5 1.5 8 8 11.5z', fill: 'currentColor' })") &&
    code.includes('sudArrowIcon(false)') &&
    code.includes('sudArrowIcon(true)') &&
    code.includes('.wcd-sud-gap{flex:1}') &&
    // 撤销/重做在 wcd-sud-acts 容器之前（bar 直接子级，靠左）
    code.indexOf("className: 'wcd-sud-ud'") < code.indexOf("'wcd-sud-acts'") &&
    code.indexOf("t('sud.undo')") < code.indexOf("t('sud.diff')"),
  '数独撤销/重做靠左、其余靠右中间留空，图标左右镜像',
  '数独撤销/重做图标或位置缺失',
);
// 颜色转换：色环图标 + 居中弹窗 + 输入 r,g,b 自动算两种格式 + 一键复制
check(
  code.includes('var RgbIcon = pixelIcon(ICON_PALETTE)') && code.includes("'rgb.title'"),
  '颜色转换用调色板图标',
  '调色板图标缺失',
);
check(
  code.includes('function parseRgbInput(text)') &&
    code.includes("'rgb(' + rgb.join(', ') + ')'") &&
    code.includes('function hexOf(rgb)'),
  '输入 r,g,b 自动算出 rgb() 与 #hex 两种格式',
  '换算逻辑缺失',
);
check(
  code.includes("className: 'wcd-mask'") &&
    code.includes("className: 'wcd-rgb'") &&
    code.includes('function copyText(text)') &&
    code.includes("setRgbOpen(true)"),
  '点击图标在屏幕正中弹出小窗，可一键复制',
  '弹窗或复制缺失',
);
// placeholder 不写死具体颜色值，只说人话
check(
  !/rgb\.ph': '\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}'/.test(code) &&
    code.includes("placeholder: t('rgb.ph')"),
  '输入框 placeholder 不用具体数值',
  'placeholder 里还写着具体颜色值',
);
// 屏幕取色：原生 EyeDropper 吸全屏像素，宿主不支持时按钮整个隐藏
check(
  code.includes('typeof EyeDropper') &&
    code.includes('pickCustom(res && res.sRGBHex)') &&
    code.includes("className: 'wcd-rgb-drop'") &&
    code.includes("className: 'wcd-rgb-drop-svg'") &&
    !code.includes('⌖') &&
    code.includes("'rgb.pick': '屏幕取色'") &&
    code.includes("'rgb.pick': 'Pick from screen'") &&
    code.includes('.wcd-rgb-drop:disabled{display:none}'),
  '取色弹窗有屏幕取色按钮（内联 SVG 滴管），EyeDropper 缺失时隐藏',
  '屏幕取色缺失',
);
// 取色前先藏蒙版（免得吸到的是蒙罩后的颜色），取完/取消自动回来；期间 Esc 不误关弹窗
check(
  code.includes('.wcd-mask[data-picking="true"]{visibility:hidden}') &&
    code.includes("'data-picking': picking ? 'true' : 'false'") &&
    code.includes('enterPick(true)') &&
    code.includes('requestAnimationFrame(function () {') &&
    code.includes('enterPick(false)') &&
    code.includes('if (pickingRef.current) return;'),
  '滴管打开前蒙版先隐身，Esc 归滴管管',
  '取色期间蒙版隐藏缺失',
);
// 蒙版关闭：按下和松开都要在蒙版上；从窗口内按下拖到外面松开不许关
check(
  code.includes('function useMaskClose(onClose)') &&
    code.includes('downRef.current = e.target === e.currentTarget') &&
    code.includes('var hit = downRef.current && e.target === e.currentTarget') &&
    (code.match(/["']data-closing["']: dismiss\.closing \? ["']true["'] : ["']false["']/g) || []).length === 11 &&
    !/className: ["']wcd-mask["'], onClick: props\.onClose/.test(code),
  '蒙版只有在外侧按下并在外侧松开才关闭',
  '蒙版还是靠 click 关闭，拖出去松开会误关',
);
// 关闭也要有动画：× 和蒙版走同一个 requestClose，先淡出 160ms 再卸载
check(
  code.includes('function useModalDismiss(onClose)') &&
    code.includes('var MODAL_EXIT_MS = 160;') &&
    code.includes('animation:wcd-fade-out .16s ease-in forwards') &&
    code.includes('animation:wcd-pop-out .16s ease-in forwards') &&
    (code.match(/useModalDismiss\(props\.onClose\)/g) || []).length === 12 &&
    (code.match(/onClick: dismiss\.requestClose/g) || []).length >= 2,
  '弹窗关闭时有淡出动画（× 与点蒙版同一套）',
  '关闭还是直接卸载，没有淡出',
);

// —— 便笺 ——
// 时间戳：把两个纯函数抽出来实跑，验的是换算结果而不是「代码里有没有」
const pickFn = (name) => {
  const at = code.indexOf('function ' + name);
  if (at < 0) return '';
  let depth = 0;
  let started = false;
  for (let i = at; i < code.length; i++) {
    const ch = code[i];
    if (ch === '{') {
      depth++;
      started = true;
    } else if (ch === '}') {
      depth--;
      if (started && depth === 0) return code.slice(at, i + 1);
    }
  }
  return '';
};
const tsSource = pickFn('pad2') + '\n' + pickFn('formatStamp') + '\n' + pickFn('parseStamp');
const tsBox = {};
vm.runInNewContext(
  tsSource +
    '\nout = { sec: parseStamp("1750000000"), ms: parseStamp("1750000000000"), bad: parseStamp("12ab"), empty: parseStamp(""), fmt: formatStamp(1750000000000) };',
  tsBox,
);
const tsOut = tsBox.out || {};
check(
  tsOut.sec && tsOut.sec.ms === false && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(tsOut.sec.text),
  '秒级时间戳转成 YYYY-MM-DD HH:mm:ss',
  '秒级解析结果不对',
);
check(
  tsOut.ms && tsOut.ms.ms === true && tsOut.ms.text === tsOut.fmt,
  '13 位毫秒时间戳按毫秒解析，与同一时刻按秒解析的结果一致',
  '毫秒/秒判定不对',
);
check(tsOut.bad === null && tsOut.empty === null, '非纯数字或空输入不瞎算', '非法输入没被挡住');
// Base64：编解码抽出来实跑，验的是转换结果而不是「有没有这个函数」
const b64Table = (code.match(/var B64_TABLE = '([^']*)';/) || [])[1] || '';
const b64Source =
  "var B64_TABLE = '" +
  b64Table +
  "';\n" +
  pickFn('b64encode') +
  '\n' +
  pickFn('b64decode');
const b64Box = { TextEncoder, TextDecoder };
vm.runInNewContext(
  b64Source +
    '\nout = { enc: b64encode("你好世界"), dec: b64decode("5L2g5aW95LiW55WM"), asc: b64encode("hello"), back: b64decode("aGVsbG8="), bad: b64decode("abc!!!"), empty: b64decode("") };',
  b64Box,
);
const b64Out = b64Box.out || {};
check(
  b64Out.enc === '5L2g5aW95LiW55WM' && b64Out.asc === 'aGVsbG8=',
  'Base64：输入原文编码成密文（按 UTF-8 取字节，中文不乱码）',
  '编码结果不对',
);
check(
  b64Out.dec === '你好世界' && b64Out.back === 'hello',
  'Base64：输入密文解回原文',
  '解码结果不对',
);
check(
  b64Out.bad === '' && b64Out.empty === '',
  'Base64：非法或空密文返回空，不瞎猜方向',
  '非法输入没被挡住',
);
check(
  code.includes('var Base64Icon = pixelIcon(ICON_B64)') &&
    code.indexOf("className: 'wcd-tool wcd-b64-btn'") > code.indexOf("className: 'wcd-tool wcd-ts-btn'"),
  'Base64 用 base64 像素图标，排在时间戳右边',
  'Base64 图标缺失或顺序不对',
);
check(
  /function Base64Modal\(props\)[\s\S]*?placeholder: t\('b64\.ph\.text'\)[\s\S]*?className: 'wcd-b64-actions'[\s\S]*?placeholder: t\('b64\.ph\.b64'\)/.test(code),
  'Base64 弹窗上下两个输入框，按钮夹在中间',
  '上下两框或按钮位置不对',
);
check(
  /function Base64Modal\(props\)[\s\S]*?actBtn\('encode'\), actBtn\('decode'\)/.test(code) &&
    /function encode\(\)[\s\S]*?setCipher\(text \? b64encode\(text\) : ''\)/.test(code) &&
    /function decode\(\)[\s\S]*?if \(!out\) \{\s*setBad\(true\);/.test(code),
  'Base64：两个按钮分别走编码与解码，解不出文本时给红字',
  '编码/解码按钮没接上',
);
check(
  /function Base64Modal\(props\)[\s\S]{0,900}useMaskClose\(dismiss\.requestClose\)/.test(code) &&
    /function Base64Modal\(props\)[\s\S]{0,1600}e\.key === 'Escape'/.test(code),
  'Base64 弹窗沿用统一的蒙版关闭规则',
  '弹窗关闭没接上',
);
check(
  code.includes('var ClockIcon = pixelIcon(ICON_CLOCK)') &&
    code.indexOf("className: 'wcd-tool wcd-ts-btn'") > code.indexOf("className: 'wcd-tool wcd-rgb-btn'"),
  '时间戳用时钟图标，排在颜色转换右边',
  '时钟图标缺失或顺序不对',
);
check(
  code.indexOf("className: 'wcd-tool wcd-note-btn'") > 0 &&
    code.indexOf("className: 'wcd-tool wcd-note-btn'") < code.indexOf("className: 'wcd-tool wcd-farm'"),
  '便笺与农场已互换位置（便笺在左）',
  '便笺与农场的顺序不对',
);
check(
  code.includes('function addNote(ctx)') &&
    code.includes('NOTES.push({') &&
    /onClick: function \(e\) \{\s*e\.stopPropagation\(\);\s*addNote\(ctx\);/.test(code),
  '点击便笺按钮新建一个便笺（不合并、不开关）',
  '便笺按钮没接 addNote',
);
check(
  code.includes('NOTES.length ? h(NoteLayer, { notes: NOTES, ctx: ctx, t: t }) : null') &&
    code.includes("className: 'wcd-note-head'") &&
    code.includes("className: 'wcd-note-close'") &&
    code.includes("className: 'wcd-note-body'"),
  '便笺框有拖动横条、右上角关闭与正文输入区',
  '便笺框结构缺失',
);
check(
  (code.match(/className: 'wcd-note-grip-bar'/g) || []).length === 3,
  '便笺顶部中间是三横拖动把手',
  '三横把手数量不对',
);
check(
  /\.wcd-note\{[^}]*width:240px/.test(code) && code.includes('el.style.height = Math.max(52, el.scrollHeight)'),
  '便笺宽 240px，高度随文字变化',
  '便笺宽度或自适应高度缺失',
);
check(
  code.includes('setPointerCapture') &&
    code.includes('doneNote(ctx, note.id)') &&
    code.includes('persistNotes(ctx, JSON.stringify(NOTES), false)') &&
    hostCode.includes('notes: z'),
  '便笺可拖动、× 算办完、内容写进配置',
  '便笺交互或持久化缺失',
);

// —— 鼠标统计已移除 ——
check(
  !/mouseStats|MOUSE_STATS|MouseBlock|MouseGlyph|wcd-mouse/.test(code + hostCode),
  '鼠标统计功能已彻底移除',
  '仍残留鼠标统计代码',
);

// —— HMR 事务逃逸 ——
// 插件被热重载后，apply 期间创建的定时器会继承 HMR 的 AsyncLocalStorage 事务标记，
// 导致此后所有 settings.update 都被判成「HMR transactions cannot be nested」而静默失败。
// 这两个断言守着「写回能跳出事务」与「定时器在事务外创建」。
check(
  hostCode.includes('function withoutHmr(ctx, fn)') &&
    hostCode.includes('ctx.get("hmr")') &&
    hostCode.includes('return scope.run(undefined, fn);') &&
    hostCode.includes('await withoutHmr(ctx, function () {'),
  '写回配置时会跳出 HMR 事务，热重载后仍能刷新',
  '缺 HMR 事务逃逸（重启后只有第一次能写回）',
);
check(
  /return withoutHmr\(ctx, function \(\) \{[\s\S]{0,900}setInterval\(tick, 60000\)/.test(hostCode),
  '定时器在 HMR 事务外创建，不会继承事务标记',
  '定时器直接建在 apply 作用域里，会继承 HMR 事务标记',
);

// 行为验证：真的能清掉事务标记，且 await 链里不复原
{
  const { AsyncLocalStorage } = await import('node:async_hooks');
  const start = hostCode.indexOf('function withoutHmr');
  const tail = hostCode.indexOf('return scope.run(undefined, fn);', start);
  const end = hostCode.indexOf('}', tail) + 1;
  const withoutHmr = new Function(hostCode.slice(start, end) + '\nreturn withoutHmr;')();
  const als = new AsyncLocalStorage();
  const ctx = { get: (name) => (name === 'hmr' ? { executing: als } : null) };
  const seen = await als.run(true, () =>
    withoutHmr(ctx, async () => {
      await null;
      return String(als.getStore());
    }),
  );
  check(
    seen === 'undefined' && withoutHmr({ get: () => null }, () => 'ok') === 'ok',
    '事务标记能被真正清掉（同步与异步两层都生效）',
    '逃逸作用域里仍带着事务标记',
  );
}

// —— Boss 实际效果与终局直胜 ——
// 去掉银行数据那一行，确认每个 Boss 都真的接进了游戏逻辑，而不是只存在于卡池数据
const codeNoBank = code.split('\n').filter((line) => !line.includes('var POKER_BANK =')).join('\n');
const bossEffectKeys = [
  'bl_ox', 'bl_hook', 'bl_mouth', 'bl_fish', 'bl_club', 'bl_manacle',
  'bl_tooth', 'bl_house', 'bl_mark', 'bl_final_bell', 'bl_wheel', 'bl_arm',
  'bl_psychic', 'bl_goad', 'bl_water', 'bl_eye', 'bl_plant', 'bl_needle',
  'bl_head', 'bl_final_leaf', 'bl_window', 'bl_serpent', 'bl_pillar',
  'bl_flint', 'bl_final_acorn', 'bl_final_heart',
];
check(
  bossEffectKeys.every((k) => codeNoBank.includes("'" + k + "'")),
  '所有 Boss 效果均已接入实际逻辑（墙/紫罗兰船通过目标倍率生效）',
  '仍有 Boss 未接入逻辑',
);
check(
  /if \(bk === 'bl_water'\) game\.discardsLeft = 0;/.test(codeNoBank) &&
    /else if \(bk === 'bl_needle'\) game\.handsLeft = 1;/.test(codeNoBank) &&
    /else if \(bk === 'bl_final_acorn'\)/.test(codeNoBank) &&
    /if \(game\.boss\.k === 'bl_manacle' &&/.test(codeNoBank),
  'Boss 开局效果（水/针/橡果/手铐）已生效',
  'Boss 开局效果缺失',
);
check(
  /if \(bossK === 'bl_arm'\)/.test(codeNoBank) &&
    /if \(bossK === 'bl_psychic' && played\.length < 5\) voidHand = true;/.test(codeNoBank) &&
    /if \(bossK === 'bl_ox'/.test(codeNoBank) &&
    /if \(bossK === 'bl_hook'\)/.test(codeNoBank) &&
    /if \(bossK === 'bl_flint'\)/.test(codeNoBank) &&
    /if \(bossK === 'bl_tooth'\)/.test(codeNoBank),
  'Boss 计分阶段减益（手臂/灵媒/眼/嘴/牛/钩子/燧石/牙齿等）已生效',
  'Boss 计分减益缺失',
);
check(
  codeNoBank.includes('function pokerCardDebuffed') &&
    codeNoBank.includes("bl_club") &&
    codeNoBank.includes("bl_plant") &&
    codeNoBank.includes("bl_pillar") &&
    codeNoBank.includes("bl_final_leaf"),
  '花色/人头/支柱/翠绿之叶的牌面削弱已实现',
  '牌面削弱缺失',
);
check(
  /if \(game\.blindStep === 2 && game\.ante >= 8\) \{\s*game\.win = true;\s*game\.phase = 'win';\s*hideTip\(\);\s*touch\(\);\s*return;\s*\}\s*var heldGold/.test(codeNoBank),
  '终局 Boss 击败后直接胜利，不进入商店结算',
  '终局胜利仍会进入商店',
);
check(
  codeNoBank.includes('function pokerClearBlindStates') &&
    codeNoBank.includes('function pokerClearHeartDebuff') &&
    codeNoBank.includes('pokerClearBlindStates(game);'),
  '离开盲注会清理翻面/强制/红心禁用等 Boss 临时状态',
  'Boss 临时状态缺少清理',
);
check(
  codeNoBank.includes("if (game.phase === 'play' && bossOn('bl_final_bell') && game.forcedId === id && game.sel[id]) return;") &&
    codeNoBank.includes('function pokerMaintainForced()'),
  '天蓝铃铛强制选牌且不可取消',
  '天蓝铃铛交互缺失',
);
// 盲注选择界面显示 Boss 效果文案，动态占位符（公牛/车轮）也已补全
check(
  codeNoBank.includes('function pokerBossDescLines(bl, game)') &&
    codeNoBank.includes("out = out.replace(/^\\/7/, '1/7');") &&
    codeNoBank.includes("var blFx = bi === 2 ? pokerBossDescLines(bl, game) : [];") &&
    codeNoBank.includes("blFx.length ? h('span', { className: 'wcd-poker-blindfx' }, blFx.join(' ')) : null,") &&
    codeNoBank.includes("var sideBlText = pokerBossDescLines(sideBl, game).join(' ');") &&
    codeNoBank.includes('.wcd-poker-blindfx{'),
  '盲注界面与侧栏均显示 Boss 效果文案，公牛/车轮占位符已补全',
  'Boss 效果文案展示缺失',
);

// 翻面牌只显示牌背与选中态，不显示任何强化/版次/蜡封/禁用等特效
check(
  /function cardCls\(c\) \{[\s\S]{0,420}if \(!c\.flipped\) \{[\s\S]{0,360}if \(c\.enh\)/.test(code) &&
    code.includes("(!jk.flipped && jk.ed ? ' ed-' + jk.ed : '')") &&
    code.includes("(!jk.flipped && jk.bossDebuff ? ' debuff' : '')") &&
    code.includes("(!jk.flipped && jk.bossDebuff) ? h('span', { key: 'debuff', className: 'wcd-poker-jdebufftag' }, '禁用') : null,") &&
    code.includes("'.wcd-poker-card.flipped{border-color:rgba(255,255,255,.35);box-shadow:0 1px 2px rgba(0,0,0,.08)}'") &&
    code.includes("'.wcd-poker-card.flipped.on{box-shadow:0 0 0 2px #4c8dff,0 4px 8px rgba(0,0,0,.12)}'"),
  '翻面手牌/小丑不显示强化、版次、蜡封、禁用等任何特效，仅保留牌背与选中态',
  '翻面牌仍会显示特效类或外圈光效',
);
// 商店刷新只重掷小丑区，优惠券/卡包/消耗牌保持不动
check(
  code.includes('function pokerShopRerollJokers(g)') &&
    code.includes("var kept = g.shop.filter(function (it) { return it && it.kind !== 'joker'; });") &&
    code.includes('var target = Math.max(0, pokerShopSlotCount(g.vouchers || []) - keptCards);') &&
    code.includes('var pick = pokerShopRollJoker(owned, exclude, g.poolFlags);') &&
    code.includes('g.shop = fresh.concat(kept);') &&
    /function rerollShop\(\) \{[\s\S]{0,420}pokerShopRerollJokers\(game\);/.test(code),
  '商店刷新只重掷小丑区，优惠券/卡包/消耗牌保持不动并补足小丑槽位',
  '商店刷新仍会替换优惠券或卡包',
);

// 削弱牌：不去色、不贴文字，牌面叠加两根斜矩形组成的红色 X，层级高于蜡封
check(
  code.includes("// 削弱牌不去色、不贴文字，只在牌面叠加红色 X（两根斜矩形交叉，层级高于蜡封）") &&
    !code.includes('.wcd-poker-card.debuff .wcd-poker-face') &&
    !code.includes('.wcd-poker-card.debuff[class*="mcard-m_"]') &&
    !code.includes('.wcd-poker-card.debuff.ed-e_negative') &&
    !code.includes('wcd-poker-debufftag') &&
    code.includes("'.wcd-poker-debuffx{position:absolute;inset:0;z-index:4;pointer-events:none}'") &&
    code.includes("'.wcd-poker-debuffbar{position:absolute;left:50%;top:50%;width:96px;height:8px;margin:-4px 0 0 -48px;border-radius:2px;background:#e5484d;") &&
    code.includes("'.wcd-poker-debuffbar.x1{transform:rotate(45deg)}'") &&
    code.includes("'.wcd-poker-debuffbar.x2{transform:rotate(-45deg)}'") &&
    code.includes("className: 'wcd-poker-debuffx'") &&
    code.includes("className: 'wcd-poker-debuffbar x1'") &&
    code.includes("className: 'wcd-poker-debuffbar x2'") &&
    code.includes("'.wcd-poker-seal{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;"),
  '削弱牌取消去色与文字标签，以高于蜡封的层级叠加红色斜矩形 X',
  '削弱牌仍去色/显示文字或红色 X 层级缺件',
);
// 削弱牌：仍可凑牌型，但计分、版次/强化/蜡封、小丑联动钩子都不触发
check(
  code.includes('if (pokerCardDebuffed(card, game, jokers)) continue;') &&
    code.includes('if (!pokerCardDebuffed(scoringCards[rfc], game, jokers) && pokerIsFace(scoringCards[rfc], jokers)) { rtbFace = true; break; }') &&
    code.includes('if (!pokerCardDebuffed(scoringCards[mc], game, jokers) && pokerIsFace(scoringCards[mc], jokers) && scoringCards[mc].enh !== \'m_gold\')') &&
    code.includes('if (pokerCardDebuffed(vcard, game, jokers)) continue;') &&
    code.includes('if (!pokerCardDebuffed(scoringCards[ff], game, jokers) && pokerIsFace(scoringCards[ff], jokers)) { firstFace = scoringCards[ff]; break; }') &&
    code.includes("if (hc0.enh === 'm_stone') continue;") &&
    !code.includes("if (hc0.enh === 'm_stone' || pokerCardDebuffed(hc0, game, jokers)) continue;") &&
    code.includes('if (!pc || pc.enh === \'m_stone\' || pokerCardDebuffed(pc, ctx.game, ctx.jokers)) continue;') &&
    code.includes("if (fc.enh === 'm_wild' && pokerCardDebuffed(fc, ctx.game, ctx.jokers)) continue;") &&
    code.includes('if (!jk || jk.bossDebuff) continue;') &&
    code.includes('if (pokerCardDebuffed(cards[c], game, jokers)) continue;') &&
    code.includes('if (!pokerCardDebuffed(cards[m], game, jokers) && cards[m].r === rank)') &&
    code.includes('if (!pokerCardDebuffed(cards[h], game, jokers) && cards[h].r === 11)') &&
    code.includes('if (!pokerCardDebuffed(cards[f], game, jokers) && pokerIsFace(cards[f], jokers)) faces++;') &&
    code.includes('if (pokerCardDebuffed(cards[p], game, jokers)) continue;') &&
    code.includes('if (pokerCardDebuffed(roundHeld[rh], game, game.jokers)) continue;'),
  '削弱牌不触发筹码/版次/强化/蜡封及小丑联动钩子，且不占用 Photograph/举拳等联动判定',
  '削弱牌仍会触发小丑联动或回合结束效果',
);

// 手牌/小丑/消耗品始终单行，超宽时自动重叠；右下角牌组按钮与牌组查看面板
check(
  code.includes('function PokerOverlapRow(props)') &&
    code.includes("new ResizeObserver(measure)") &&
    code.includes('Math.max(-(cardW - minVisible), Math.min(gap, raw))') &&
    code.includes("h(PokerOverlapRow, { className: 'wcd-poker-hand', cardWidth: 66, gap: 4, minVisible: 14 }, handNodes)") &&
    code.includes("h(PokerOverlapRow, { className: 'wcd-poker-jrow', cardWidth: 68, gap: 6, minVisible: 16 }, jokerNodes)") &&
    code.includes("h(PokerOverlapRow, { className: 'wcd-poker-crow', cardWidth: 68, gap: 6, minVisible: 14 }, consNodes)") &&
    code.includes("'.wcd-poker-top .wcd-poker-jk{flex:none;width:68px;height:92px;") &&
    code.includes("'.wcd-poker-top .wcd-poker-cons{flex:none;width:68px;height:92px;") &&
    code.includes("'.wcd-poker-hand{display:flex;gap:0;flex-wrap:nowrap;overflow:visible;width:100%;justify-content:center;align-items:flex-end;padding:26px 0 8px;min-height:0}'") &&
    !code.includes(".wcd-poker-jrow,.wcd-poker-crow{flex-wrap:wrap}") &&
    code.includes("'.wcd-poker-ovrow>*:hover{z-index:8}'"),
  '手牌、小丑栏、消耗品牌均为单行排列并在空间不足时自动重叠',
  '手牌/小丑/消耗品仍会换行或缺少重叠容器',
);
check(
  code.includes("className: 'wcd-poker-deckbtn'") &&
    code.includes("h('span', { className: 'wcd-poker-deckcount' }, (game.deck ? game.deck.length : 0) + '/' + (game.fullDeck ? game.fullDeck.length : 0))") &&
    code.includes("overlay === 'deck' && (function () {") &&
    code.includes("['Spades', '♠', 'black'],") &&
    code.includes("['Hearts', '♥', 'red'],") &&
    code.includes("['Diamonds', '♦', 'red'],") &&
    code.includes("['Clubs', '♣', 'black'],") &&
    code.includes("var list = deckAll.filter(function (c) { return c.s === si; }).sort(function (a, b) { return b.r - a.r; });") &&
    code.includes("var rankOrder = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];") &&
    code.includes("'.wcd-poker-deckbtn{position:absolute;right:16px;bottom:14px;") &&
    code.includes("'.wcd-poker-deckpanel{"),
  '右下角牌组按钮显示剩余/总数，牌组面板按四花色分行、每行 A→2 排序并统计点数与花色数量',
  '牌组按钮或牌组查看面板缺失',
);
// 印错小丑文案补充随机倍率范围
check(
  code.includes("case 'j_misprint':") &&
    code.includes("return ['随机0~23倍率'];"),
  '印错小丑显示【随机0~23倍率】说明',
  '印错小丑缺少随机倍率描述',
);

// 未选择手牌时弃牌不扣次数；手牌区上移，避免与右下角牌组按钮重叠
check(
  code.includes('var hasSelected = game.hand.some(function (c) { return !!game.sel[c.id]; });') &&
    code.includes('if (!hasSelected) return;'),
  '未选择任何手牌时点击弃牌不会扣除弃牌次数',
  '未选择手牌时弃牌仍会扣除次数或触发弃牌流程',
);
check(
  code.includes("'.wcd-poker-felt{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;padding-bottom:44px}'"),
  '手牌区已上移，为右下角牌组按钮留出空间',
  '手牌区仍可能与右下角牌组按钮重叠',
);

// 拖动排序增加 6px 死区：小位移算点击不算拖拽
check(
  code.includes('function dragProps(type, idx)') &&
    code.includes("'data-drag-type': type,") &&
    code.includes("'data-drag-idx': idx,") &&
    code.includes('if (dx * dx + dy * dy < 36) return;') &&
    code.includes('var dragMovedRef = React.useRef(false);') &&
    code.includes('onClickCapture: function (e) {') &&
    code.includes('document.elementFromPoint') &&
    code.includes("'.wcd-poker-dragging{opacity:.5}'") &&
    !code.includes('onDragStart: function (e) {'),
  '拖动排序带 6px 死区，死区内按点击处理，超过死区才触发拖拽排序',
  '拖动死区或点击判定缺失',
);

// 消耗品图填满槽位、卡牌术士复制计数、补齐并实现 8 张塔罗
var tarotPoolMatch = code.match(/var POKER_TAROT_POOL = \[([\s\S]*?)\];/);
var tarotPoolKeys = tarotPoolMatch ? (tarotPoolMatch[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
var needTarots = ['c_fool', 'c_high_priestess', 'c_emperor', 'c_hermit', 'c_wheel_of_fortune', 'c_death', 'c_temperance', 'c_judgement'];
check(
  code.includes("'.wcd-poker-top .wcd-poker-cart{width:58px;height:78px;border-radius:5px}'") &&
    code.includes("'.wcd-poker-top .wcd-poker-consn{font-size:8px;line-height:8px;max-width:60px;") &&
    tarotPoolKeys.length === 22 &&
    needTarots.every(function (k) { return tarotPoolKeys.indexOf(k) >= 0; }) &&
    code.includes("var carto = 0, cartoEffs = pokerEffectiveList(jokers);") &&
    code.includes("if (cartoEffs[i].src && cartoEffs[i].src.k === 'j_cartomancer') carto++;") &&
    code.includes('function pokerCreateCons(game, kind, key)') &&
    code.includes('function pokerLastUsedKey(game)') &&
    code.includes("if (typeof g.lastConsumable !== 'string') g.lastConsumable = null;") &&
    code.includes('lastConsumable: null,') &&
    code.includes("if (k === 'c_fool') {") &&
    code.includes("if (k === 'c_high_priestess' || k === 'c_emperor') {") &&
    code.includes("if (k === 'c_hermit') {") &&
    code.includes("if (k === 'c_temperance') {") &&
    code.includes("if (k === 'c_wheel_of_fortune') {") &&
    code.includes("if (k === 'c_judgement') {") &&
    code.includes("if (k === 'c_fool' && !pokerLastUsedKey(game)) return false;") &&
    code.includes("if (k === 'c_judgement' && (game.jokers || []).length >= jokerSlots()) return false;") &&
    code.includes("if (k === 'c_wheel_of_fortune' && !(game.jokers || []).length) return false;") &&
    code.includes('// 先移出消耗牌区，让生成的牌能用上刚释放的槽位') &&
    code.includes('pokerRemoveFromRun(game, removedCards[ir], true);') &&
    code.includes("case 'c_high_priestess':") &&
    code.includes("case 'c_judgement':") &&
    code.includes('game.lastConsumable = k;'),
  '消耗品图片填满槽位、卡牌术士复制计数生效、8 张缺失塔罗全部入池并实现效果与说明',
  '消耗品尺寸、卡牌术士复制或塔罗补齐缺件',
);

// 商店刷新价递增/免费刷新优先/愚者与节制描述动态提示
check(
  code.includes('function rerollBaseCost()') &&
    code.includes("if (vk !== 'v_reroll_surplus' && vk !== 'v_reroll_glut') continue;") &&
    code.includes('return rerollBaseCost() + Math.max(0, game.rerollCount || 0);') &&
    code.includes('shopCount: 0, rerollCount: 0, played: {},') &&
    code.includes("if (typeof g.rerollCount !== 'number') g.rerollCount = 0;") &&
    /function rerollShop\(\) \{[\s\S]{0,650}if \(free\) game\.freeRerolls--;[\s\S]{0,200}else \{[\s\S]{0,160}game\.rerollCount = \(game\.rerollCount \|\| 0\) \+ 1;/.test(code) &&
    (code.match(/game\.rerollCount = 0;/g) || []).length >= 2 &&
    code.includes('disabled: (game.freeRerolls || 0) <= 0 && !canAffordShop(rc2)') &&
    code.includes('function pokerTemperanceValue(game)') &&
    code.includes("return '上一张：' + (lkName ? ((POKER_IDX[lkName] || {}).zh || lkName) : '无');") &&
    code.includes("if (k === 'c_temperance') return '当前：可获得 $' + pokerTemperanceValue(g);") &&
    code.includes('game.money = (game.money || 0) + pokerTemperanceValue(game);') &&
    code.includes('var cLines = pokerDescLines(c0.k, c0, game);') &&
    code.includes("else if (!jk && (k === 'c_fool' || k === 'c_temperance') && game) {"),
  '商店刷新价递增且免费刷新优先不涨价、下一商店重置；愚者与节制悬停显示上一张和可得金币',
  '商店刷新价或愚者/节制动态描述缺件',
);

console.log(failed === 0 ? '\n全部通过' : '\n有 ' + failed + ' 项失败');
process.exit(failed === 0 ? 0 : 1);
