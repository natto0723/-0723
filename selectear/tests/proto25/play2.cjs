// 仕様書ルール版 proto25 の通しテスト: 自軍の手番では skill / カード / ATTACK / ability を使い、TURN END。勝敗が付くまで回す
const { chromium } = require('playwright');
const [base, out, sizeName, shots] = process.argv.slice(2);
const SIZES = { pc: [1280, 720], land844: [844, 390], port390: [390, 844] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const [w, h] = SIZES[sizeName]; const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) errs.push(m.text()); }); pg.on('pageerror', e => errs.push('PE ' + e));
  await pg.route('**/three.min.js', r => r.fulfill({ path: '/home/user/-0723/selectear/vendor/three/three.min.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.g/, r => r.abort());
  await pg.goto(base + '/index.html'); await pg.waitForTimeout(1500);
  const cmds = await pg.evaluate(() => [...document.querySelectorAll('#cmds .cmd')].map(b => b.dataset.cmd));
  await pg.click('#start');
  const log = []; let n = 0; const shot = async k => { if (shots) await pg.screenshot({ path: `${out}/${sizeName}_${k}.png` }); };
  const waitMine = () => pg.waitForFunction(() => { const G = window.__proto.G; return G.over || (G.cur && !G.cur.side && G.mode === 'idle'); }, null, { timeout: 90000 });
  const clickUnit = async id => { const p = await pg.evaluate(id => window.__proto.toScreen(window.__proto.U.find(u => u.id === id)), id); await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(150); };
  const pickTarget = async () => { // 候補から1人選ぶ(自動選択のときは何もしない)
    const r = await pg.evaluate(() => { const G = window.__proto.G; return { sel: G.sel.length, tgt: G.pend && G.pend.tgt, cand: [...document.querySelectorAll('.ret')].length }; });
    if (r.sel) return true;
    const id = await pg.evaluate(() => { const P = window.__proto, G = P.G, U = P.U; const c = U.filter(u => { const t = G.pend.tg; return (t.startsWith('enemy') ? u.side : !u.side) && (t === 'allyLost' ? !u.alive : u.alive); }); c.sort((a, b) => a.hp - b.hp); return c[0] && c[0].id; });
    if (!id) return false; await clickUnit(id);
    let ok = await pg.evaluate(() => window.__proto.G.sel.length > 0);
    if (!ok) { await pg.evaluate(id => window.__proto.pickUnit(window.__proto.U.find(u => u.id === id)), id); ok = await pg.evaluate(() => window.__proto.G.sel.length > 0); log.push('clickMiss:' + id); }
    return ok;
  };
  const doExec = async () => { await pg.click('#exec'); await pg.waitForFunction(() => { const G = window.__proto.G; return G.over || G.mode !== 'busy'; }, null, { timeout: 30000 }); };
  while (n < 40) {
    await waitMine(); if (await pg.evaluate(() => window.__proto.G.over)) break; n++;
    const who = await pg.evaluate(() => window.__proto.G.cur.id);
    if (n === 1) await shot('1_myturn');
    // ability(choose型)
    const ch = await pg.evaluate(() => { const u = window.__proto.G.cur; return u.ab.k === 'choose' && !u.abOff; });
    if (ch) { await pg.click('.cmd[data-cmd="ability"]'); await pg.waitForTimeout(200); if (await pickTarget()) { if (n <= 3) await shot('2_ability_tgt'); await doExec(); log.push(who + ':ability'); } }
    if (await pg.evaluate(() => window.__proto.G.over)) break;
    // skill を順に
    for (const i of [0, 1]) {
      const can = await pg.evaluate(i => { const G = window.__proto.G, u = G.cur; return !!u && !u.side && G.mode !== 'busy' && !G.used[i] && u.sk[i].c <= G.money[0]; }, i);
      if (!can) continue;
      if (!(await pg.evaluate(() => window.__proto.G.mode === 'skill'))) await pg.click('.cmd[data-cmd="skill"]');
      await pg.waitForTimeout(150); if (n <= 2) await shot('3_skills');
      await pg.click(`#hand .card[data-sk="${i}"]`); await pg.waitForTimeout(150);
      if (await pg.evaluate(() => window.__proto.G.mode !== 'target')) { log.push(who + ':skillNoTarget' + i); continue; }
      if (await pickTarget()) { if (n <= 2) await shot('4_skill_tgt'); await doExec(); log.push(who + ':skill' + i); if (n <= 2) await shot('5_after_skill'); }
      if (await pg.evaluate(() => window.__proto.G.over || !window.__proto.G.cur || window.__proto.G.cur.side)) break;
    }
    if (await pg.evaluate(() => window.__proto.G.over || !window.__proto.G.cur || window.__proto.G.cur.side)) continue;
    // カード: 使えるものを1枚
    if (await pg.evaluate(() => window.__proto.G.mode === 'skill')) await pg.click('.cmd[data-cmd="skill"]');
    const ci = await pg.evaluate(() => { const P = window.__proto, G = P.G; return G.hand[0].findIndex(c => P.CARDS[c.id].c <= G.money[0] && P.CARDS[c.id].tg !== 'allyLost'); });
    if (ci >= 0) { await pg.click(`#hand .card:nth-child(${ci + 1})`); await pg.waitForTimeout(150); if (!(await pg.evaluate(() => window.__proto.G.pend))) { log.push("cardMiss:" + await pg.evaluate(ci => { const r = document.querySelector(`#hand .card:nth-child(${ci + 1})`).getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return (e.id || e.className) + "/" + window.__proto.G.mode + "/" + window.__proto.G.cardSel + "/" + window.__proto.G.hand[0].length; }, ci)); } if (await pg.evaluate(() => !!window.__proto.G.pend) && await pickTarget()) { await doExec(); log.push(who + ':card'); } }
    if (await pg.evaluate(() => window.__proto.G.over || !window.__proto.G.cur || window.__proto.G.cur.side)) continue;
    // ATTACK
    await pg.click('.cmd[data-cmd="attack"]'); await pg.waitForTimeout(150); if (await pickTarget()) { await doExec(); log.push(who + ':attack'); }
    if (await pg.evaluate(() => window.__proto.G.over || !window.__proto.G.cur || window.__proto.G.cur.side)) continue;
    if (n === 3) { await clickUnit('e0'); await pg.waitForTimeout(250); await shot('6_info'); await pg.evaluate(() => window.__proto.pickUnit(window.__proto.U.find(u => u.id === 'e0'))); }
    await pg.click('.cmd[data-cmd="end"]'); log.push(who + ':end');
  }
  await pg.waitForTimeout(800); await shot('9_end');
  const st = await pg.evaluate(() => { const G = window.__proto.G; return { over: G.over, round: G.round, money: G.money, phase2: G.phase2, stats: G.stats, maxChain: G.maxChain, hp: window.__proto.U.map(u => [u.id, u.hp, u.alive]), result: document.querySelector('.end b') && document.querySelector('.end b').textContent }; });
  console.log(JSON.stringify({ size: sizeName, cmds, turns: n, st, errs, log: log.join(' ') }));
  await b.close();
})();
