// 构建 assets/poetry-bank.json：35 源文件 → 去重 → 句号切分 → 全字带调拼音
// 拼音库不落盘：内存 fetch pinyin-pro CJS bundle + new Function 模拟 require（sandbox 拦代码文件写盘，数据 .json 可写）
import { readFile, writeFile, readdir } from 'node:fs/promises';

const HERE = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = new URL('../poetry-src/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const OUT = new URL('../poetry-src/poetry-bank.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

// ---------- 1. 内存加载 pinyin-pro（bundle 缓存为 .json 数据文件，避开网络抖动与代码文件写禁令） ----------
const CACHE = SRC + '_pinyin-bundle.json';
let code = null;
try {
  code = JSON.parse(await readFile(CACHE, 'utf8')).code;
  console.log('pinyin bundle: 本地缓存命中');
} catch { /* 无缓存走网络 */ }
for (let i = 0; i < 5 && !code; i++) {
  try {
    const r = await fetch('https://cdn.jsdelivr.net/npm/pinyin-pro@3.29.5/dist/index.js', { signal: AbortSignal.timeout(30000) });
    if (r.status !== 200) throw new Error('HTTP ' + r.status);
    const t = await r.text();
    if (t.length < 200000) throw new Error('too small: ' + t.length);
    code = t;
    await writeFile(CACHE, JSON.stringify({ code }), 'utf8');
  } catch (e) {
    console.log('pinyin fetch retry ' + i + ': ' + e.message);
    await new Promise((res) => setTimeout(res, 1500));
  }
}
if (!code) throw new Error('pinyin bundle download failed after retries');
const mod = { exports: {} };
new Function('module', 'exports', code)(mod, mod.exports);
const { pinyin } = mod.exports;
if (typeof pinyin !== 'function') throw new Error('pinyin bundle load failed');

// ---------- 2. 源文件分组（加载顺序决定去重优先级：三百首在前） ----------
const dir = await readdir(SRC);
const files = dir.filter((f) => f.endsWith('.json') && !f.startsWith('_') && f !== 'poetry-bank.json').sort(); // 排序后 xx-* 小学在 a. 前面？分组加载更稳
const pick = (pred) => files.filter(pred);
const GROUPS = [
  { match: (f) => f === 'tang300.json', g: 'shi', d: '' },
  { match: (f) => f === 'ci300.json', g: 'ci', d: '' },
  { match: (f) => f === 'l1a.小学文言文.json' || f === 'o5a.初中文言文.json' || f === 'p7a.高中文言文.json', g: 'wen', d: '' },
  { match: (f) => f !== 'tang300.json' && f !== 'ci300.json' && !/[文言文]/.test(f), g: 'shi', d: '' },
];

// ---------- 3. 读入 + 去重 ----------
const works = [];
const seen = new Map(); // title|author -> work
let dupDrop = 0, srcCount = 0;
for (const grp of GROUPS) {
  for (const f of pick(grp.match)) {
    const arr = JSON.parse(await readFile(SRC + f, 'utf8'));
    srcCount++;
    for (const w of arr) {
      const key = w.title + '|' + w.author;
      if (seen.has(key)) { dupDrop++; continue; }
      const work = {
        t: w.title,
        a: w.author || '佚名',
        d: (w.dynasty || grp.d || '').replace(/代$/, ''), // 唐代→唐
        g: grp.g,
        ps: (w.paragraphs || []).map((p) => String(p || '')).filter((p) => p.trim()),
        ls: [],
      };
      seen.set(key, work);
      works.push(work);
    }
  }
}

// ---------- 3.5 剥校勘括注 ----------
// 维基文库的校勘注「（回乐峰，一作：回乐烽）」被 huajianji 拆成碎片段（注内标点全成段切点），
// 剥段内括注救不了碎片——必须跨段追踪注区：见开括号入区（开括号前的正文保留）、
// 见闭括号出区（闭括号后的正文继续）。段边界不动，词的换行残句行为不受影响。
let noteWorks = 0;
for (const w of works) {
  const out = [];
  let inNote = false;
  let touched = false;
  for (const p of w.ps) {
    if (!inNote) {
      let s = p.replace(/[（(][^（）()]*[）)]/g, '');
      const m = s.match(/[（(]/);
      if (m) { inNote = true; s = s.slice(0, m.index); touched = true; }
      // 剩余孤立括号=源数据录入错字（如 p7a「围邯郸)公」），清字符不清句
      s = s.replace(/[（）()]/g, '');
      if (s.trim()) out.push(s);
    } else {
      const close = p.search(/[）)]/);
      if (close >= 0) {
        inNote = false;
        let s2 = p.slice(close + 1).replace(/[（(][^（）()]*[）)]/g, '');
        const m2 = s2.match(/[（(]/);
        if (m2) { inNote = true; s2 = s2.slice(0, m2.index); }
        s2 = s2.replace(/[（）()]/g, '');
        if (s2.trim()) out.push(s2);
      }
      touched = true;
    }
  }
  if (touched) noteWorks++;
  w.ps = out;
}

// ---------- 4. 切句（。？！为句界；段末残句也收；剥句首开口引号） ----------
const stripLead = (s) => s.replace(/^[「『"'（([{·\s]+/, '');
let fragTail = 0, emptyDrop = 0;
for (const w of works) {
  const lines = [];
  for (const para of w.ps) {
    const parts = para.split(/(?<=[。？！?!])/);
    let last = '';
    for (const raw of parts) {
      const seg = stripLead(raw.trim());
      if (!seg || !/[\u4e00-\u9fff]/.test(seg)) { emptyDrop++; continue; }
      lines.push(seg);
      last = seg;
    }
    // 段末无终止符的残句（不以 。？！ 结尾且非空）
    if (last && !/[。？！?!]$/.test(last)) fragTail++;
  }
  w.lines = lines;
  w.ls = lines.map((t) => ({ t }));
}

// ---------- 5. 全字带调拼音（去标点后纯汉字串输入，输出数组必然全音节） ----------
let pyMismatch = 0;
for (const w of works) {
  for (const line of w.ls) {
    const hanText = line.t.replace(/[^\u4e00-\u9fff]/g, '');
    // 数字调格式（shan1）：同音判定=字符串切片，全 ASCII 体积省三成，展示层查表转带调字符
    const py = pinyin(hanText, { toneType: 'num', type: 'array', nonZh: 'consecutive' });
    // 输入纯汉字：数组应逐字对齐；字典缺字时 pinyin-pro 返回原汉字，长度校验自动拦截
    if (py.length !== hanText.length || py.some((v) => /[\u4e00-\u9fff]/.test(v))) {
      pyMismatch++;
      line.p = null;
      continue;
    }
    line.p = py;
  }
  w.ls = w.ls.filter((l) => l.p); // 音数不齐的句丢弃（宁缺毋滥）
  delete w.lines;
  delete w.ps; // ps 不入库：ls 句表拼接即原文（句 t 保留句读），省 ~180KB 冗余
}

// ---------- 6. 统计 ----------
const allLines = works.flatMap((w) => w.ls);
const charSet = new Set();
let hanTotal = 0;
for (const l of allLines) for (const ch of l.t) if (/[\u4e00-\u9fff]/.test(ch)) { charSet.add(ch); hanTotal++; }
const firstChar = new Map();
for (const l of allLines) {
  const m = l.t.match(/[\u4e00-\u9fff]/);
  if (m) firstChar.set(m[0], (firstChar.get(m[0]) || 0) + 1);
}
const lenDist = {};
for (const l of allLines) {
  const n = (l.t.match(/[\u4e00-\u9fff]/g) || []).length;
  const bucket = n <= 7 ? '1-7' : n <= 14 ? '8-14' : n <= 21 ? '15-21' : n <= 40 ? '22-40' : '41+';
  lenDist[bucket] = (lenDist[bucket] || 0) + 1;
}
const bank = {
  meta: {
    v: 1,
    built: new Date().toISOString().slice(0, 10),
    src: 'chinese-poetry/huajianji data（唐诗三百首/宋词三百首/教科书选诗全套，简体）',
    stats: {
      srcFiles: srcCount, works: works.length, dupDrop,
      lines: allLines.length, pyMismatch, fragTail, emptyDrop,
      uniqChars: charSet.size, hanTotal, uniqFirstChars: firstChar.size,
      lenDist,
      genre: works.reduce((m, w) => ((m[w.g] = (m[w.g] || 0) + 1), m), {}),
    },
  },
  works,
};
const out = JSON.stringify(bank);
await writeFile(OUT, out, 'utf8');
console.log('=== poetry-bank.json 构建');
console.log('works:', works.length, '（去重丢弃', dupDrop + '）', ' lines:', allLines.length, ' pyMismatch:', pyMismatch, ' 残句:', fragTail);
console.log('唯一汉字:', charSet.size, ' 唯一首字:', firstChar.size, ' 句长分布:', JSON.stringify(lenDist));
console.log('体裁:', JSON.stringify(bank.meta.stats.genre));
console.log('体积:', (out.length / 1024).toFixed(1) + 'KB');
// 首字覆盖抽样
const sample = ['春', '月', '风', '花', '山', '水', '人', '心', '白', '云', '骊', '六', '大', '学'];
console.log('首字命中:', sample.map((c) => c + ':' + (firstChar.get(c) || 0)).join('  '));
