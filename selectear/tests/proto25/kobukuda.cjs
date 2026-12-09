// 小福田の確認: 脱獄(敵 ability を盗んでその場で発動・データ+1)→ データ3で正体 → 次の脱獄でずっと使える / ハッキング(仲間の ability)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport:{width:1280,height:720}, reducedMotion:'reduce' })).newPage(); const errs=[];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error' && !/fonts|ERR_FAILED/.test(m.text())) errs.push(m.text()); });
await p.route('**/three.min.js', r => r.fulfill({ path: '/home/user/-0723/selectear/vendor/three/three.min.js', contentType: 'application/javascript' }));
await p.route(/fonts\.g/, r => r.abort());
await p.goto((process.argv[2] || 'http://127.0.0.1:8796') + '/index.html'); await p.waitForTimeout(1500); await p.click('#start');
await p.waitForFunction(() => { const G = window.__proto.G; return G.cur && G.cur.id === 'a3' && G.mode === 'idle'; }, null, { timeout: 60000 });
const r = await p.evaluate(async () => { const P = window.__proto, U = P.U, k = U.find(u => u.id === 'a3'), e = id => U.find(u => u.id === id); const out = [];
  const snap = tag => out.push(tag + ' data=' + k.s.data + ' stolen=' + k.stolen + ' perm=' + k.perm + ' reveal=' + !!k.reveal + ' av=' + P.hasAb(k,'avenger') + ' n14=' + P.hasAb(k,'no14') + ' hp:' + U.map(u => u.id + u.hp).join(','));
  snap('start'); await P.chooseAbility(k, e('e0')); snap('necro'); await P.chooseAbility(k, e('e1')); snap('no14'); await P.chooseAbility(k, e('e2')); snap('avenger(reveal)');
  await P.chooseAbility(k, e('e2')); snap('avenger again(perm)'); k.stolen = null; snap('after turn');
  // hacking: kazano
  const hand0 = P.G.hand[0].length; await P.SKILL.kobukuda[0](k, [e('a0')]); out.push('hack kazano hand ' + hand0 + '->' + P.G.hand[0].length);
  return out; });
await p.screenshot({ path: (process.argv[3] || '.') + '/kob_after.png' });
console.log(r.join('\n')); console.log('errs', errs); await b.close(); })();
