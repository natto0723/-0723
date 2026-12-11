// カメラワークと疑似モーションの撮影(reducedMotion なし)。対戦中に一定間隔で撮る
const { chromium } = require('playwright');
const [base, out, sizeName] = process.argv.slice(2);
const SIZES = { pc: [1280, 720], land844: [844, 390], port390: [390, 844] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const [w, h] = SIZES[sizeName]; const pg = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) errs.push(m.text()); }); pg.on('pageerror', e => errs.push('PE ' + e));
  await pg.route('**/three.min.js', r => r.fulfill({ path: '/home/user/-0723/selectear/vendor/three/three.min.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.g/, r => r.abort());
  await pg.goto(base + '/index.html'); await pg.waitForTimeout(1500); await pg.click('#start');
  // 自分の手番まで待つ → actor ショット
  await pg.waitForFunction(() => { const G = window.__proto.G; return G.cur && !G.cur.side && G.mode === 'idle'; }, null, { timeout: 90000 });
  await pg.waitForTimeout(1200); await pg.screenshot({ path: `${out}/${sizeName}_a_actor.png` });
  // skill を撃つ → 回り込み
  await pg.click('.cmd[data-cmd="skill"]'); await pg.waitForTimeout(200);
  const i = await pg.evaluate(() => { const G = window.__proto.G; return G.cur.sk.findIndex((s, i) => s.c <= G.money[0]); });
  await pg.click(`#hand .card[data-sk="${i}"]`); await pg.waitForTimeout(300);
  await pg.screenshot({ path: `${out}/${sizeName}_b_target.png` });
  const id = await pg.evaluate(() => { const P = window.__proto, G = P.G; if (G.sel.length) return null; const t = G.pend.tg; const c = P.U.filter(u => (t.startsWith('enemy') ? u.side : !u.side) && u.alive); return c[0].id; });
  if (id) await pg.evaluate(id => window.__proto.pickUnit(window.__proto.U.find(u => u.id === id)), id);
  await pg.click('#exec');
  for (const [k, t] of [['c_skill1', 350], ['d_skill2', 500], ['e_hit', 700], ['f_after', 900]]) { await pg.waitForTimeout(t); await pg.screenshot({ path: `${out}/${sizeName}_${k}.png` }); }
  const st = await pg.evaluate(() => ({ shot: window.__proto.G && document.title }));
  console.log(JSON.stringify({ size: sizeName, errs, st }));
  await b.close();
})();
