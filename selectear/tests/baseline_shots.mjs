// 初期状態(何も選んでいない状態)の基準スクリーンショット撮影+コンソール/フック確認。
// 使い方: node tests/baseline_shots.mjs <配信URLのベース> <出力ディレクトリ>
//   例: (cd src && python3 -m http.server 8765) &  node tests/baseline_shots.mjs http://127.0.0.1:8765 tests/shots/run1
// 条件(既定): three r128 は vendor/three/three.min.js を返す / Google Fonts は遮断 /
//   prefers-reduced-motion: reduce(アニメーション停止=静止描画) / deviceScaleFactor 1 /
//   Chromium + SwiftShader。読み込み完了(#loading 非表示)後 1500ms 待って撮影。
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // 事前導入済みの Playwright を使う(NODE_PATH 経由)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] || 'http://127.0.0.1:8765';
const out = process.argv[3] || path.join(here, 'shots', 'run');
const THREE_JS = path.join(here, '..', 'vendor', 'three', 'three.min.js');
const SIZES = [
  ['pc1280x720', 1280, 720],
  ['land844x390', 844, 390],
  ['land667x375', 667, 375],
  ['port390x844', 390, 844],
];
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const report = { base, conditions: { reducedMotion: 'reduce', deviceScaleFactor: 1, fonts: 'blocked', three: 'vendor r128' }, sizes: {} };
for (const [name, w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const consoleErrors = [], pageErrors = [], failedReq = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => pageErrors.push(String(e)));
  page.on('requestfailed', r => failedReq.push(r.url()));
  await page.route('**/three.min.js', r => r.fulfill({ path: THREE_JS, contentType: 'application/javascript' }));
  await page.route(/fonts\.g(oogleapis|static)\.com/, r => r.abort());
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('loading')?.hidden === true, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const hooks = await page.evaluate(() => {
    const s = window.__studio;
    if (!s) return null;
    return { keys: Object.keys(s).sort(), failed: s.failed, sel: s.sel?.(), mvKeys: s.mv ? Object.keys(s.mv).sort() : null, handStow: typeof s.handStow };
  });
  const file = path.join(out, name + '.png');
  await page.screenshot({ path: file });
  report.sizes[name] = { viewport: [w, h], consoleErrors, pageErrors, failedReq, hooks, noteHidden: await page.evaluate(() => document.getElementById('note')?.hidden) };
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
