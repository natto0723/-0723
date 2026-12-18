// Records every motion of battle.html#spec (steps, SE, 4 frames). usage: node tools/spec/capture.js <outdir> <tab,tab...>  (serve selectear_gacha on :8771)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2], ONLY = (process.argv[3] || "").split(",");
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  let p;
  const fresh = async () => {
    if (p) await p.close();
    p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('http://localhost:8771/battle.html#spec'); await p.waitForTimeout(2500);
    await p.evaluate(() => {
      const SKIP = new Set(['wait','pt','$','setUnits','paint','layer','tone','noise','retrig','setStage','showMoney','center','add','setState','setSel','popAt','floatTxt','num','chip','select','becomeUser','orbTo']);
      window.__rec = null; const t0 = () => Math.round(performance.now() - __rec.t);
      const push = (type, n) => { if (__rec) __rec.ev.push([t0(), type, n]); };
      const L = OLDFX.L;
      for (const k of Object.keys(L)) if (typeof L[k] === 'function' && !SKIP.has(k)) { const o = L[k]; L[k] = function (...a) { push('L', k + (k === 'buff' || k === 'word' || k === 'banner' ? ':' + (typeof a[0] === 'string' ? a[0] : '') : '')); return o.apply(this, a); }; }
      for (const k of Object.keys(L.S)) if (!(k in SEFILE)) { const o = L.S[k]; L.S[k] = (...a) => { push('S', k); return o(...a); }; }
      for (const k of Object.keys(SFX)) { const o = SFX[k]; SFX[k] = (...a) => { push('S', k); return o(...a); }; }
      const pf = window.playFile; window.playFile = k => { const r = pf(k); if (r) push('F', k); return r; };
      for (const k of Object.keys(FX)) { const o = FX[k]; FX[k] = function (...a) { push('X', k); return o.apply(this, a); }; }
      const camIn0 = window.camIn; window.camIn = e => { push('X', 'camera'); return camIn0(e); };
      const pfx = window.playFx; window.playFx = () => { if (__rec) __rec.q.push(...S.fx.map(e => e.k === 'o' ? 'o:' + e.ev.type + (e.ev.fx ? ':' + e.ev.fx : '') : e.k)); return pfx(); };
    });
  };
  await fresh();
  const tabs = await p.evaluate(() => __motionAPI.tabs);
  const res = [];
  for (const [tab, tabName] of tabs.filter(t => ONLY.includes(t[0]))) {
    const list = await p.evaluate(k => __motionAPI.list(k), tab);
    for (let i = 0; i < list.length; i++) {
      const id = `${tab}_${i}`;
      await p.evaluate(([k, j]) => { __rec = { t: performance.now(), ev: [], q: [] }; window.__done = false; __motionAPI.play(k, j).catch(e => console.error(e)).finally(() => { __done = true; }); }, [tab, i]);
      const shots = []; const st = Date.now(); let done = false;
      while (Date.now() - st < 16000) {
        await p.waitForTimeout(450);
        shots.push(await p.screenshot({ type: 'jpeg', quality: 70 }));
        done = await p.evaluate(() => __done);
        if (done) break;
      }
      const rec = await p.evaluate(() => { const r = __rec; __rec = null; return { ev: r.ev, q: r.q, dur: Math.round(performance.now() - r.t) }; });
      // keep up to 4 frames spread over the playback
      const n = shots.length, pick = n <= 4 ? [...Array(n).keys()] : [0, 1, 2, 3].map(j => Math.min(n - 1, Math.round((j + 0.5) * n / 4)));
      pick.forEach((s, j) => fs.writeFileSync(`${OUT}/frames/${id}_${j}.jpg`, shots[s]));
      res.push({ id, tab, tabName, i, name: list[i][0], sub: list[i][1], frames: pick.length, done, ...rec });
      console.log(id, list[i][0], rec.dur, done ? '' : 'TIMEOUT', rec.ev.filter(e => e[1] === 'F' || e[1] === 'S').map(e => e[2]).join(','));
      if (!done || tab === 'cutin' && /画面/.test(list[i][0])) await fresh();
      fs.writeFileSync(`${OUT}/rec_${ONLY[0]}.json`, JSON.stringify(res));
    }
  }
  await b.close();
})();
