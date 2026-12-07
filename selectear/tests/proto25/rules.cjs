// ルール部品の個別確認: 第二ability(蘇生)・救命処置の蘇生・風野ロスト時special・状態の減衰・反撃・逆襲・かばう
const { chromium } = require('playwright');
const [base, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push('PE ' + e)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) errs.push(m.text()); });
  await pg.route('**/three.min.js', r => r.fulfill({ path: '/home/user/-0723/selectear/vendor/three/three.min.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.g/, r => r.abort());
  await pg.goto(base + '/index.html'); await pg.waitForTimeout(1200); await pg.click('#start');
  await pg.waitForFunction(() => { const G = window.__proto.G; return G.cur && !G.cur.side && G.mode === 'idle'; }, null, { timeout: 60000 });
  const R = {};
  const U = id => `window.__proto.U.find(u => u.id === "${id}")`;
  // 反撃: 反撃者を単体攻撃 → 攻撃した側に1
  R.counter = await pg.evaluate(async () => { const P = window.__proto, G = P.G, me = G.cur, av = P.U.find(u => u.id === 'e2'); av.s.stance = 0; av.s.evade = 0; av.s.armor = 0; const h0 = me.hp, a0 = av.hp;
    await P.act({ cmd: 'x', cost: 0, run: (a, [t]) => P.SKILL.no14[0](a, [t]) }, [av], me); return { meLost: h0 - me.hp, avLost: a0 - av.hp }; });
  // 逆襲の構え
  R.stance = await pg.evaluate(async () => { const P = window.__proto, G = P.G, me = G.cur, av = P.U.find(u => u.id === 'e2'); av.s.stance = 1; av.s.evade = 0; const h0 = me.hp, a0 = av.hp;
    await P.act({ cmd: 'x', cost: 0, run: (a, [t]) => P.SKILL.no14[0](a, [t]) }, [av], me); return { meLost: h0 - me.hp, avLost: a0 - av.hp, stance: av.s.stance }; });
  // かばう: No.14 が死者使いをかばう
  R.cover = await pg.evaluate(async () => { const P = window.__proto, G = P.G, me = G.cur, n14 = P.U.find(u => u.id === 'e1'), bo = P.U.find(u => u.boss); if (!n14.alive) return 'skip';
    bo.s.cover = { by: n14, r: 1 }; const b0 = bo.hp, n0 = n14.hp; await P.act({ cmd: 'x', cost: 0, run: (a, [t]) => P.SKILL.avenger[0](a, [t]) }, [bo], me); return { bossLost: b0 - bo.hp, n14Lost: n0 - n14.hp }; });
  // 第二ability: 反撃者をロストさせてからボスを半分に
  R.phase2 = await pg.evaluate(async () => { const P = window.__proto, G = P.G, av = P.U.find(u => u.id === 'e2'), bo = P.U.find(u => u.boss); av.hp = 1; av.s.cover = null; av.s.stance = 0; av.s.evade = 0; av.s.armor = 0; av.s.ana = 0;
    await P.act({ cmd: 'x', cost: 0, run: (a, [t]) => P.SKILL.no14[0](a, [t]) }, [av], G.cur); const lost = !av.alive; bo.hp = 11; bo.s.cover = null; bo.s.armor = 0; bo.s.ana = 0; bo.s.evade = 0;
    await P.act({ cmd: 'x', cost: 0, run: (a, [t]) => P.SKILL.no14[0](a, [t]) }, [bo], G.cur); return { lostFirst: lost, phase2: G.phase2, avAlive: av.alive, avHp: av.hp }; });
  await pg.screenshot({ path: out + '/r_phase2.png' });
  // 風野ロスト → 罪の重い敵の ability 封印 / 救命処置で蘇生
  R.kazanoLost = await pg.evaluate(async () => { const P = window.__proto, G = P.G, kz = P.U.find(u => u.id === 'a0'), md = P.U.find(u => u.id === 'a1'); G.sin = { e1: 9 }; kz.hp = 1; kz.s.inv = 0; kz.s.evade = 0; kz.s.armor = 0; kz.s.ana = 0; kz.s.cover = null;
    const n14 = P.U.find(u => u.id === 'e1'); G.kikanai[0] = false; await P.act({ cmd: 'x', cost: 0, run: (a, [t]) => P.SKILL.necro[0](a, [t]) }, [kz], P.U.find(u => u.boss));
    const r = { kzAlive: kz.alive, n14Sealed: n14.abOff };
    if (!md.alive) { md.alive = true; md.hp = 5; } md.rescued = false; await P.act({ cmd: 'x', cost: 0, run: (a, ts) => P.SKILL.medic[0](a, ts) }, [kz], md); r.rescue = [kz.alive, kz.hp, md.rescued]; return r; });
  // 状態の減衰(ラウンド終了)
  R.decay = await pg.evaluate(() => { const P = window.__proto, u = P.U.find(u => u.id === 'a2'); u.s.poison = 2; u.s.down = [{ n: 1, r: 1 }]; u.s.powR = [{ n: 2, r: 1 }]; u.s.inv = 1; return 'set'; });
  console.log(JSON.stringify({ R, errs }));
  await b.close();
})();
