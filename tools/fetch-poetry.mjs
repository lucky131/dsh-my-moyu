// 下载 huajianji/data 诗词源数据（简体、含三百首+教科书全套）
// 主线 jsDelivr（路径须分段编码，整段编码 %2F 会 404），备线 ghfast.top
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = 'poetry-src';
const enc = encodeURIComponent;
const BASE_JS = 'https://cdn.jsdelivr.net/gh/chinese-poetry/huajianji@master/data/';
const BASE_GH = 'https://ghfast.top/https://raw.githubusercontent.com/chinese-poetry/huajianji/master/data/';

// 教科书选诗 34 文件（古诗 21 册 + 文言文 3 册 + 小学文言文）+ 两个三百首
const TB = [
  'l1a.小学文言文.json', 'm1.初中古诗·七年级上册(课内).json', 'm2.初中古诗·七年级上册(课外).json',
  'm3.初中古诗·七年级下册(课内).json', 'm4.初中古诗·七年级下册(课外).json', 'n1.初中古诗·八年级上册(课内).json',
  'n2.初中古诗·八年级上册(课外).json', 'n3.初中古诗·八年级下册(课内).json', 'n4.初中古诗·八年级下册(课外).json',
  'o1.初中古诗·九年级上册(课内).json', 'o2.初中古诗·九年级上册(课外).json', 'o3.初中古诗·九年级下册(课内).json',
  'o4.初中古诗·九年级下册(课外).json', 'o5a.初中文言文.json',
  'p1.高中古诗·一年级上册.json', 'p2.高中古诗·一年级下册.json', 'p3.高中古诗·二年级上册.json',
  'p4.高中古诗·二年级下册.json', 'p5.高中古诗·三年级上册.json', 'p6.高中古诗·三年级下册.json',
  'p7a.高中文言文.json',
];
// 小学 12 册用目录列举时确认过的完整名
const XIAOXUE = [
  'a.小学古诗·一年级上册.json', 'b.小学古诗·一年级下册.json', 'c.小学古诗·二年级上册.json',
  'd.小学古诗·二年级下册.json', 'e.小学古诗·三年级上册.json', 'f.小学古诗·三年级下册.json',
  'g.小学古诗·四年级上册.json', 'h.小学古诗·四年级下册.json', 'i.小学古诗·五年级上册.json',
  'j.小学古诗·五年级下册.json', 'k.小学古诗·六年级上册.json', 'l.小学古诗·六年级下册.json',
];

const FILES = [
  { dir: '唐诗三百首', name: '0.唐诗三百首.json', out: 'tang300.json' },
  { dir: '宋词三百首', name: '0.宋词三百首.json', out: 'ci300.json' },
  ...XIAOXUE.map(n => ({ dir: '教科书选诗', name: n, out: 'xx-' + n })),
  ...TB.map(n => ({ dir: '教科书选诗', name: n, out: n })),
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchOne(f) {
  const paths = [
    BASE_JS + enc(f.dir) + '/' + enc(f.name),
    BASE_GH + enc(f.dir) + '/' + enc(f.name),
  ];
  for (let i = 0; i < paths.length * 2; i++) {
    const url = paths[i % paths.length];
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (r.status !== 200) throw new Error('HTTP ' + r.status);
      const t = await r.text();
      JSON.parse(t); // 合法性预检
      await writeFile(OUT + '/' + f.out, t, 'utf8');
      return { out: f.out, ok: true, size: t.length };
    } catch (e) { await sleep(800); }
  }
  return { out: f.out, ok: false, size: 0 };
}

const CONC = 10;
await mkdir(OUT, { recursive: true });
const results = [];
const queue = [...FILES];
const workers = Array.from({ length: CONC }, async () => {
  while (queue.length) {
    const f = queue.shift();
    const r = await fetchOne(f);
    results.push(r);
    console.log((r.ok ? 'OK  ' : 'FAIL') + ' ' + r.out + '  ' + (r.size / 1024).toFixed(1) + 'KB');
  }
});
await Promise.all(workers);
const fail = results.filter((r) => !r.ok);
console.log('--- 完成 ' + (results.length - fail.length) + '/' + results.length + (fail.length ? '，失败: ' + fail.map((f) => f.out).join(', ') : ''));
process.exit(fail.length ? 1 : 0);
