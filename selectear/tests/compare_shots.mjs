// 2つのフォルダの同名 PNG を画素単位で比較する(追加ライブラリなし: ブラウザの canvas で復号)。
// 使い方: node tests/compare_shots.mjs <基準フォルダ> <比較フォルダ> [差分画像の出力フォルダ]
// 判定: 全画素が一致すれば OK。1画素でも違えば NG とし、差分画像(違う画素を赤)を保存する。終了コード 1。
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
import path from 'node:path';

const [a, b, diffDir = path.join(b || '.', 'diff')] = process.argv.slice(2);
if (!a || !b) { console.error('usage: compare_shots.mjs <baseDir> <testDir> [diffDir]'); process.exit(2); }
const names = fs.readdirSync(a).filter(f => f.endsWith('.png')).sort();
const browser = await chromium.launch();
const page = await browser.newPage();
let ng = 0;
for (const n of names) {
  const pb = path.join(b, n);
  if (!fs.existsSync(pb)) { console.log(`NG  ${n}: 比較側に無い`); ng++; continue; }
  const da = fs.readFileSync(path.join(a, n)).toString('base64'), db = fs.readFileSync(pb).toString('base64');
  const r = await page.evaluate(async ([da, db]) => {
    const load = s => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([load(da), load(db)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { size: [ia.width, ia.height, ib.width, ib.height] };
    const px = img => { const c = new OffscreenCanvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height); };
    const A = px(ia), B = px(ib), D = new ImageData(A.width, A.height);
    let diff = 0, maxd = 0;
    for (let i = 0; i < A.data.length; i += 4) {
      const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2]), Math.abs(A.data[i + 3] - B.data[i + 3]));
      if (d) { diff++; maxd = Math.max(maxd, d); D.data.set([255, 0, 0, 255], i); } else D.data.set([A.data[i] >> 2, A.data[i + 1] >> 2, A.data[i + 2] >> 2, 255], i);
    }
    let png = null;
    if (diff) { const c = new OffscreenCanvas(A.width, A.height); c.getContext('2d').putImageData(D, 0, 0); const bl = await c.convertToBlob(); const u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); png = btoa(s); }
    return { w: A.width, h: A.height, diff, maxd, png };
  }, [da, db]);
  if (r.size) { console.log(`NG  ${n}: サイズ違い ${r.size}`); ng++; continue; }
  if (r.diff) { fs.mkdirSync(diffDir, { recursive: true }); fs.writeFileSync(path.join(diffDir, n), Buffer.from(r.png, 'base64')); ng++; }
  console.log(`${r.diff ? 'NG' : 'OK'}  ${n}: ${r.w}x${r.h} 差分画素 ${r.diff} (最大差 ${r.maxd})`);
}
await browser.close();
console.log(ng ? `結果: NG ${ng}件` : '結果: 全一致');
process.exit(ng ? 1 : 0);
