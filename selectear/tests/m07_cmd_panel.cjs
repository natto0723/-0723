// MISSION 07 コマンドパネル検証(読み取りのみ)。使い方: node tests/m07_cmd_panel.cjs <配信URL> <three.min.js のパス> <撮影の出力先>  (最後に FAILS 0 なら合格)
const { chromium } = require('playwright');
const [base, THREE_JS, shotDir] = process.argv.slice(2);
const SIZES = [['pc1280', 1280, 720], ['land844', 844, 390], ['land667', 667, 375], ['port390', 390, 844]];
const ov = (a, b) => !!a && !!b && a[2] > 0 && b[2] > 0 && a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const out = {}; let fails = 0;
  for (const [name, w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage(); const errs = [], events = [];
    page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', e => errs.push('pageerror: ' + e));
    await page.route('**/three.min.js', r => r.fulfill({ path: THREE_JS, contentType: 'application/javascript' }));
    await page.route(/fonts\.g(oogleapis|static)\.com/, r => r.abort());
    await page.goto(base + '/index.html');
    await page.waitForFunction(() => document.getElementById('loading')?.hidden === true, null, { timeout: 30000 });
    await page.evaluate(() => { window.__ev = []; document.addEventListener('command:select', e => window.__ev.push(e.detail)); });
    await page.waitForTimeout(500);
    const r = {}; const ck = (k, v) => { r[k] = v; if (v !== true && !(typeof v === 'string' && v.startsWith('skip'))) fails++; };
    const cmd = () => page.evaluate(() => window.__studio.cmd());
    const sel = () => page.evaluate(() => window.__studio.sel().index);
    const st = () => page.evaluate(() => window.__studio.handStow().state);
    const rect = s => page.evaluate(s => { const e = document.querySelector(s); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.width ? [b.x, b.y, b.width, b.height] : null; }, s);
    const evs = () => page.evaluate(() => window.__ev.splice(0));
    const findPt = i => page.evaluate(i => { const s = window.__studio.screen()[i]; for (let dy = 0; dy <= 120; dy += 6) for (const sy of [1, -1]) for (let dx = -12; dx <= 12; dx += 6) { const x = s.x + dx, y = s.y + sy * dy; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; const el = document.elementFromPoint(x, y); if (el && el.tagName === 'CANVAS' && window.__studio.mv.spriteAt(x, y) === i) return [x, y]; } return null; }, i);
    const clickActor = async i => { const p = await findPt(i); if (!p) return false; await page.mouse.click(p[0], p[1]); await page.waitForTimeout(300); return true; };
    const clickCmd = async k => { await page.click(`#cmdPanel [data-cmd="${k}"]`); await page.waitForTimeout(250); };
    ck('initialHidden', (await cmd()).open === false);
    // 1. 味方選択で表示
    const allies = []; for (const i of [0, 1, 2]) if (await findPt(i)) allies.push(i);
    r.allies = allies;
    await clickActor(allies[0]); let c = await cmd();
    ck('1_openOnAlly', c.open && c.actor === allies[0] && c.stage === 'root');
    ck('1_items', JSON.stringify(c.items.map(x => x.cmd)) === '["ability","skill","card","end"]');
    ck('ability_notOperable', c.items[0].disabled === 'true' && await page.evaluate(() => document.querySelector('#cmdPanel [data-cmd="ability"]').tagName !== 'BUTTON'));
    ck('handStowed', (await st()) === 'stowed');
    // レイアウト(収納中)
    const pr = await rect('#cmdPanel'); r.panelRect = pr.map(Math.round);
    const inVp = pr[0] >= 0 && pr[1] >= 0 && pr[0] + pr[2] <= w + .5 && pr[1] + pr[3] <= h + .5; ck('8_inViewport', inVp);
    const others = {}; for (const s of ['#gE', '#gA', '#ttl', '#tuneBtn', '#handBtn', '#note']) others[s] = ov(pr, await rect(s));
    r.overlapStowed = others; ck('8_noOverlapStowed', Object.values(others).every(v => !v));
    // パネルが選択中の味方の足元を隠していないか(参考)
    r.selFootCovered = await page.evaluate(([i, p]) => { const s = window.__studio.screen()[i]; return s.fx >= p[0] && s.fx <= p[0] + p[2] && s.fy >= p[1] && s.fy <= p[1] + p[3]; }, [allies[0], pr]);
    // SKILL → 一覧 → 選択 → 戻る×2
    await clickCmd('skill'); c = await cmd();
    ck('skill_stage', c.stage === 'skill' && JSON.stringify(c.items.map(x => x.cmd)) === '["skill:skill1","skill:skill2"]');
    await clickCmd('skill:skill1'); c = await cmd();
    ck('skill_pressed', c.item === 'skill1' && c.items[0].pressed === 'true' && c.items[1].pressed === 'false');
    await clickCmd('skill:skill2'); c = await cmd(); ck('skill_switch', c.item === 'skill2' && c.items[1].pressed === 'true' && c.items[0].pressed === 'false');
    if (name !== 'land667') { await page.screenshot({ path: `${shotDir}/m07_${name}_skill.png` }); }
    await page.click('#cpBack'); await page.waitForTimeout(200); c = await cmd(); ck('back1', c.stage === 'skill' && c.item === null);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200); c = await cmd(); ck('escBack2', c.stage === 'root');
    let e = await evs(); ck('events_skill', JSON.stringify(e.map(x => [x.command, x.item, x.index])) === JSON.stringify([['skill', null, allies[0]], ['skill', 'skill1', allies[0]], ['skill', 'skill2', allies[0]]]));
    ck('selKept_afterCmd', (await sel()) === allies[0]);
    // CARD → 手札一時表示 → 詳細と干渉しない → 戻る で再収納
    await clickCmd('card'); c = await cmd(); ck('card_stage', c.stage === 'card' && c.items[2].pressed === 'true' && (await st()) === 'peek');
    const handR = await rect('#hand'); const prPeek = await rect('#cmdPanel'); r.overlapPeek = { hand: ov(prPeek, handR), handBtn: ov(prPeek, await rect('#handBtn')), gA: ov(prPeek, await rect('#gA')) };
    ck('8_noOverlapPeek', Object.values(r.overlapPeek).every(v => !v));
    if (name !== 'land667') await page.screenshot({ path: `${shotDir}/m07_${name}_card.png` });
    const card = await page.$('#hand .card:not([aria-disabled])'); await card.click(); await page.waitForTimeout(400);
    c = await cmd(); ck('6_detailOpen_panelInert', (await page.evaluate(() => !document.getElementById('cardDetail').hidden)) && c.inert === true);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300); c = await cmd();
    ck('6_detailClose_cmdKept', (await page.evaluate(() => document.getElementById('cardDetail').hidden)) && c.inert === false && c.stage === 'card' && (await sel()) === allies[0]);
    await page.click('#cpBack'); await page.waitForTimeout(250); c = await cmd(); ck('card_back_restow', c.stage === 'root' && (await st()) === 'stowed');
    // 5. 手札ボタンの収納・展開(パネル表示中)
    await page.click('#handBtn'); await page.waitForTimeout(250); const s1 = await st(); await page.click('#handBtn'); await page.waitForTimeout(250);
    ck('5_handBtn', s1 === 'peek' && (await st()) === 'stowed' && (await cmd()).open);
    // ターン終了
    await clickCmd('end'); e = await evs(); ck('end_event_note', e.length === 2 && e[0].command === 'card' && e[1].command === 'end' && await page.evaluate(() => { const n = document.getElementById('note'); return !n.hidden && /未実装/.test(n.textContent); }));
    // 折りたたみ
    await page.click('#cpFold'); await page.waitForTimeout(150); c = await cmd(); const fr = await rect('#cmdPanel'); await page.click('#cpFold'); await page.waitForTimeout(150);
    ck('fold', c.folded === true && fr[3] < pr[3] && (await cmd()).folded === false);
    // 7. 移動(パネル表示中、パネル外の床タップ)
    const tgt = await page.evaluate(([i, p]) => { const mv = window.__studio.mv, h0 = mv.cur()[i]; for (const [dx, dz] of [[.8, .8], [.8, -.8], [-.8, .8], [-.8, -.8], [1.2, 0], [0, 1.2], [0, -1.2]]) { const x = h0.x + dx, z = h0.z + dz; if (!mv.inRange(i, x, z) || mv.tooClose(i, x, z)) continue; const q = mv.toScreen(x, z), el = document.elementFromPoint(q.x, q.y); if (el && el.tagName === 'CANVAS' && mv.spriteAt(q.x, q.y) < 0) return { x, z, sx: q.x, sy: q.y }; } return null; }, [allies[0], pr]);
    if (tgt) { await page.mouse.click(tgt.sx, tgt.sy); await page.waitForTimeout(500); const cur = await page.evaluate(i => window.__studio.mv.cur()[i], allies[0]); ck('7_move', Math.hypot(cur.x - tgt.x, cur.z - tgt.z) < .1 && (await sel()) === allies[0] && (await cmd()).open); } else r['7_move'] = 'skip(no target)';
    // 2. 別の味方へ切替(段階はリセット)
    if (allies.length > 1) { await clickCmd('skill'); await evs(); await clickActor(allies[1]); c = await cmd(); ck('2_switchAlly', c.open && c.actor === allies[1] && c.stage === 'root'); } else r['2_switchAlly'] = 'skip(only one ally pickable)';
    // 4. 敵選択で閉じる
    let en = -1; for (const i of [3, 4, 5]) if (await findPt(i)) { en = i; break; }
    if (en >= 0) { await clickActor(en); c = await cmd(); ck('4_enemyClosed', !c.open && (await sel()) === en && (await st()) === 'shown'); } else r['4_enemyClosed'] = 'skip(no enemy point)';
    // 3. 選択解除で閉じる(味方を選び直して同じキャラを再タップ)
    await clickActor(allies[0]); ck('reopen', (await cmd()).open);
    await clickActor(allies[0]); c = await cmd(); ck('3_deselectClosed', !c.open && (await sel()) === -1);
    e = await evs(); ck('noStrayEvents', e.length === 0);
    r.errors = errs; ck('9_noConsoleErrors', errs.length === 0);
    out[name] = r; await ctx.close();
  }
  await browser.close(); console.log(JSON.stringify(out, null, 1)); console.log('FAILS', fails);
})();
