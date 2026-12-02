// 生成猜百科题库：按大类从求闻百科抓标题，逐条校验后写 assets/enc-bank.json
// 用法：
//   node tools/gen-enc-bank.mjs                 全量（默认每类 60 条）
//   node tools/gen-enc-bank.mjs --only=动物,植物 --target=20
// 数据来源 CC BY-SA 4.0（www.qiuwenbaike.cn），只存标题，不存正文
import { readFileSync, writeFileSync } from 'node:fs';

const API = 'https://www.qiuwenbaike.cn/api.php';
const PUNCT = '，。！？；：、（）《》“”‘’—…·,.!?;:()[]<>"\'~`@#$%^&*+=|\\/ ';
const REFS = /^(参考文献|参见|参考资料|外部链接|注释|延伸阅读|图集|画廊|参考|脚注)/;
const TITLE_BAD = /(列表|年表|消歧义|分类|索引|大事记|作品集)/;

// 大类 → 分类名候选 + 搜索词候选；分类名有简繁两种写法，能命中哪个算哪个
const PLAN = [
  { name: '动物', cats: ['动物'], q: [] },
  { name: '植物', cats: ['植物'], q: [] },
  { name: '自然现象', cats: ['自然現象', '自然现象'], q: ['自然现象'] },
  { name: '天文', cats: ['天文学', '天文學'], q: ['天文'] },
  { name: '国家', cats: ['国家'], q: [] },
  { name: '中国省份', cats: ['中国省份', '中國省份'], q: [], seeds: [
    '北京市', '天津市', '河北省', '山西省', '内蒙古自治区', '辽宁省', '吉林省', '黑龙江省',
    '上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省',
    '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省', '重庆市', '四川省', '贵州省',
    '云南省', '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区',
    '香港特别行政区', '澳门特别行政区', '台湾省'] },
  { name: '中国城市', cats: ['中国城市', '城市'], q: ['中国城市'] },
  { name: '文学作品', cats: ['文学', '文学作品'], q: ['小说'] },
  { name: '传统习俗', cats: ['傳統習俗', '传统习俗', '民俗', '風俗'], q: ['习俗'] },
  { name: '电影', cats: ['电影'], q: [] },
  { name: '旅游景点', cats: ['旅遊景點', '旅游景点', '旅游'], q: [] },
  { name: '历史事件', cats: ['历史事件', '历史'], q: ['历史事件'] },
  { name: '中国朝代', cats: ['中国朝代'], q: [] },
  { name: '历史典故', cats: ['历史典故', '典故', '成语'], q: ['典故'] },
  { name: '日常用品', cats: ['日常用品', '日用品'], q: ['生活用品'], seeds: [
    '牙刷', '毛巾', '雨伞', '剪刀', '拖鞋', '梳子', '水杯', '镜子', '指甲刀', '保温杯',
    '洗衣液', '洗发水', '沐浴露', '牙膏', '香皂', '纸巾', '垃圾袋', '电饭煲', '微波炉',
    '吹风机', '台灯', '插线板', '钥匙', '钱包', '眼镜', '手表', '背包', '水壶'] },
  { name: '办公用品', cats: ['办公用品', '文具'], q: [] },
  { name: '知名品牌', cats: ['品牌'], q: [] },
  { name: '日常现象', cats: ['日常现象', '生活'], q: ['现象'] },
  { name: '法学', cats: ['法学'], q: [] },
  { name: '中国小吃', cats: ['小吃', '中式小吃'], q: ['小吃'] },
  { name: '疾病', cats: ['疾病'], q: [] },
  { name: '艺术形式', cats: ['艺术形式', '艺术'], q: [] },
  { name: '中国古代名人', cats: ['中国古代人物', '中国古代名人', '中国历史人物'], q: [] },
  { name: '中国现当代名人', cats: ['中国现代人物', '中国当代人物'], q: [], seeds: [
    '鲁迅', '老舍', '巴金', '茅盾', '沈从文', '钱钟书', '张爱玲', '莫言', '余华', '王小波',
    '冰心', '徐志摩', '齐白石', '张大千', '梅兰芳', '邓丽君', '李小龙', '姚明', '刘翔', '袁隆平',
    '屠呦呦', '钱学森', '邓稼先', '杨振宁', '华罗庚', '陈景润', '郎平', '马云', '任正非',
    '张艺谋', '陈凯歌', '崔健', '周杰伦', '张国荣', '巩俐', '葛优'] },
  { name: '外国名人', cats: ['外国人物', '各国人物'], q: [], seeds: [
    '爱因斯坦', '牛顿', '达尔文', '爱迪生', '特斯拉', '居里夫人', '诺贝尔', '莎士比亚',
    '托尔斯泰', '陀思妥耶夫斯基', '卡夫卡', '海明威', '马尔克斯', '博尔赫斯', '毕加索',
    '梵高', '莫奈', '贝多芬', '莫扎特', '巴赫', '肖邦', '拿破仑', '林肯', '华盛顿',
    '丘吉尔', '甘地', '曼德拉', '图灵', '霍金', '费曼', '尼采', '康德', '黑格尔',
    '柏拉图', '亚里士多德', '苏格拉底', '马克思', '弗洛伊德', '荣格', '乔布斯', '马斯克'] },
  { name: '经济', cats: ['经济'], q: [] },
  { name: '自然科学', cats: ['自然科学'], q: [] },
  { name: '科技产品', cats: ['科技产品', '电子产品', '科技'], q: ['科技产品'] },
  { name: '体育活动', cats: ['体育活动', '体育', '体育运动'], q: [] },
  { name: '电子游戏', cats: ['电子游戏'], q: ['电子游戏'] },
  { name: '动漫', cats: ['动漫', '動漫', '动画'], q: [] },
  { name: 'B站知名up主', cats: [], q: ['哔哩哔哩 UP主'] },
  // 用户允许自行补充，挑求闻覆盖较好的几类
  { name: '物理', cats: ['物理学', '物理學'], q: [] },
  { name: '化学', cats: ['化学'], q: [] },
  { name: '数学', cats: ['数学'], q: [] },
  { name: '地理', cats: ['地理学', '地理'], q: [] },
  { name: '音乐', cats: ['音乐'], q: [] },
  { name: '绘画', cats: ['绘画'], q: [] },
  { name: '建筑', cats: ['建筑'], q: [] },
  { name: '神话', cats: ['神话'], q: [] },
  { name: '军事', cats: ['军事'], q: [] },
  { name: '交通', cats: ['交通'], q: [] },
  { name: '计算机', cats: ['计算机', '计算机科学'], q: [] },
];

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.replace(/^--/, ''), 'true'] : [a.slice(2, i), a.slice(i + 1)];
}));
const TARGET = Math.max(5, Number(args.target || 60));
const ONLY = args.only ? new Set(String(args.only).split(',')) : null;
const OUT = args.out || 'assets/enc-bank.json';
// --seeds：只验证 tools/enc-seeds.mjs 里的人工清单，不再爬分类（分类抓取会把门/纲/学这类概念条目混进来）
const SEEDSET = args.seeds ? (await import('./enc-seeds.mjs')).SEEDS : null;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const q = ['action=query', 'format=json', 'variant=zh-cn', 'origin=*'].concat(params);
  const url = API + '?' + q.join('&');
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'dsh-my-moyu/enc-bank' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if (i === 2) throw e;
      await sleep(600 * (i + 1));
    }
  }
}

function isPunct(ch) {
  return PUNCT.indexOf(ch) >= 0 || /\s/.test(ch);
}

// 与 client.js 里的 encPickText/encBuild 保持同一套规则，改一边要同步另一边
function pickText(extract) {
  const out = [];
  for (const raw of String(extract || '').split(/\r?\n/)) {
    const s = raw.trim();
    if (!s) continue;
    if (REFS.test(s)) break;
    if (s.length <= 12 && !/[，。；：、！？“”]/.test(s)) continue;
    out.push(s);
  }
  return out;
}

// seed 是我们清单里的简体写法：求闻会把「兔子」重定向成繁体「兔」、把「绵羊」返回成「綿羊」，
// 标题一律以清单词为准，正文只用来校验内容，展示和判定都用简体
function valid(page, seed) {
  const title = String(seed || page.title || '').trim();
  // 允许拉丁字母/数字：计算机、动漫、游戏类里有 Linux、Java、哆啦A梦、QQ飞车这种常见词
  if (!/^[\u4e00-\u9fa5A-Za-z0-9+#.]{1,12}$/.test(title) || TITLE_BAD.test(title)) return 'title';
  const paras = pickText(page.extract);
  const kept = [];
  let body = '';
  for (const p of paras) {
    if (body.length >= 300) break;
    kept.push(p);
    body += p;
  }
  if (body.length < 300) return 'short';
  if (kept[0] && kept[0].length > 620) return 'long';
  for (const ch of title) if (body.indexOf(ch) < 0) return 'char';
  return '';
}

async function categoryMembers(name, type, limit = 500) {
  let out = [];
  let cont = '';
  while (out.length < limit) {
    const params = ['list=categorymembers', 'cmtitle=' + encodeURIComponent('Category:' + name),
      'cmlimit=100', 'cmnamespace=' + (type === 'subcat' ? 14 : 0), 'cmprop=title',
      'cmtype=' + (type || 'page')];
    if (cont) params.push('cmcontinue=' + encodeURIComponent(cont));
    const r = await api(params);
    const rows = (r.query && r.query.categorymembers) || [];
    out = out.concat(rows.map((x) => String(x.title).replace(/^分类:|^Category:/, '')));
    cont = r.continue && r.continue.cmcontinue;
    if (!cont || !rows.length) break;
    await sleep(150);
  }
  return out.slice(0, limit);
}

async function searchTitles(word, limit = 100) {
  const r = await api(['list=search', 'srsearch=' + encodeURIComponent(word), 'srnamespace=0',
    'srlimit=' + Math.min(50, limit), 'srinfo=', 'srprop=title']);
  return ((r.query && r.query.search) || []).map((x) => x.title).slice(0, limit);
}

// 一次只取一条：多条标题一起要全文时，求闻只给第一条正文（其余 extract 为空）
async function extractOne(title) {
  const r = await api(['titles=' + encodeURIComponent(title), 'prop=extracts',
    'explaintext=1', 'exchars=1200', 'redirects=1', 'exlimit=max']);
  const pages = (r.query && r.query.pages) || {};
  return Object.values(pages);
}

async function buildCategory(plan, target) {
  const cands = [];
  const seen = new Set();
  const add = (t) => {
    if (t && !seen.has(t)) { seen.add(t); cands.push(t); }
  };
  // 人工种子排最前：分类抓不到或抓错时靠它们兜底
  (plan.seeds || []).forEach(add);
  for (const c of plan.cats) {
    let subs = [];
    try {
      subs = await categoryMembers(c, 'subcat');
    } catch (e) { /* 分类不存在就跳过 */ }
    await sleep(120);
    // 先走一层子分类：顶层分类里多是「门/纲」这类上位条目，具体物种在子分类里
    for (const s of subs.slice(0, 40)) {
      if (seen.size >= 600) break;
      try {
        (await categoryMembers(s, 'page', 60)).forEach(add);
      } catch (e) { /* 子分类取不到就算了 */ }
      await sleep(80);
    }
    try {
      (await categoryMembers(c, 'page', 300)).forEach(add);
    } catch (e) { /* 分类不存在就跳过 */ }
    await sleep(120);
  }
  for (const q of plan.q) {
    try {
      (await searchTitles(q)).forEach(add);
    } catch (e) { /* 搜索失败也跳过 */ }
    await sleep(120);
  }

  const ok = [];
  const reject = {};
  const dropped = [];
  let cursor = 0;
  // 3 路并发、每条约 200ms，别把求闻压垮
  async function worker() {
    while (cursor < cands.length && ok.length < target) {
      const title = cands[cursor++];
      let pages = [];
      try {
        pages = await extractOne(title);
      } catch (e) {
        reject.net = (reject.net || 0) + 1;
        dropped.push(title + ':net');
        continue;
      }
      if (!pages.some((p) => p && !p.missing && p.extract)) {
        reject.miss = (reject.miss || 0) + 1;
        dropped.push(title + ':miss');
        continue;
      }
      for (const p of pages) {
        if (!p || p.missing) continue;
        const bad = valid(p, title);
        if (bad) {
          reject[bad] = (reject[bad] || 0) + 1;
          if (dropped.length < 60) dropped.push(title + ':' + bad);
          continue;
        }
        if (ok.length >= target) break;
        ok.push(title);
      }
      await sleep(90);
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return { ok, total: cands.length, reject, dropped };
}

// --merge：在已有题库上补跑个别分类，不覆盖其它分类
const result = args.merge ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
const report = [];
// --seeds 模式不吃 PLAN 的分类名，直接按人工清单跑；每类的目标数就是清单长度
const PLANS = SEEDSET
  ? Object.entries(SEEDSET).map(([name, seeds]) => ({ name, seeds, cats: [], q: [] }))
  : PLAN;
for (const plan of PLANS) {
  if (ONLY && !ONLY.has(plan.name)) continue;
  const target = SEEDSET ? plan.seeds.length : TARGET;
  const { ok, total, reject, dropped } = await buildCategory(plan, target);
  result[plan.name] = ok;
  report.push({ cat: plan.name, got: ok.length, cand: total, reject });
  const bad = Object.entries(reject).map(([k, v]) => k + ':' + v).join(' ');
  console.log(`[${plan.name}] ${ok.length}/${target}  候选 ${total}  淘汰 ${bad || '无'}`);
  // 人工模式加 --show-drop 会把丢掉的词打出来，方便回头删种子
  if (SEEDSET && args['show-drop'] && dropped.length) console.log('  丢弃 ' + dropped.join(' '));
}

writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
const sum = report.reduce((n, r) => n + r.got, 0);
console.log(`\n写出 ${OUT}：${Object.keys(result).length} 类 / ${sum} 条`);
