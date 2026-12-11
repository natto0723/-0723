// 小福田の裏コマンド(ハッカー端末)の確認: 端末を開いて打ち込み、効果・1ターン1回・権限・◆不足・未知コマンドを確かめる
const { chromium } = require('playwright');
const [base = 'http://127.0.0.1:8796', out = '.', size = 'pc'] = process.argv.slice(2);
const SIZES = { pc: [1280, 720], land844: [844, 390], port390: [390, 844] };
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const [w, h] = SIZES[size]; const p = await (await b.newContext({ viewport:{width:w,height:h}, reducedMotion:'reduce' })).newPage(); const errs=[];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error' && !/fonts|ERR_FAILED/.test(m.text())) errs.push(m.text()); });
await p.route('**/three.min.js', r => r.fulfill({ path: '/home/user/-0723/selectear/vendor/three/three.min.js', contentType: 'application/javascript' }));
await p.route(/fonts\.g/, r => r.abort());
await p.goto(base + '/index.html'); await p.waitForTimeout(1500); await p.click('#start');
await p.waitForFunction(() => { const G = window.__proto.G; return G.cur && G.cur.id === 'a3' && G.mode === 'idle'; }, null, { timeout: 60000 });
const btn = await p.isVisible('#hackBtn'); await p.click('#hackBtn'); await p.waitForTimeout(200);
const type = async c => { await p.fill('#term input', c); await p.press('#term input', 'Enter'); await p.waitForFunction(() => !window.__proto.G.hacking && window.__proto.G.mode !== 'busy', null, { timeout: 30000 }); await p.waitForTimeout(300); };
const st = () => p.evaluate(() => { const P = window.__proto, G = P.G; return { m: G.money[0], used: !!G.hackUsed, hp: P.U.map(u => u.id + ':' + u.hp).join(' ') }; });
const log = []; log.push('btn ' + btn, JSON.stringify(await st()));
for (const c of ['help', 'whoami', 'ls', 'hogehoge', 'kill -9', 'sudo shutdown']) { await type(c); }
await p.evaluate(() => { window.__proto.G.money[0] = 9; }); await type('ｐｉｎｇ'); log.push('after ping ' + JSON.stringify(await st()));
await type('ddos'); log.push('2nd paid ' + JSON.stringify(await st()));
if (!(await p.isVisible('#term'))) await p.click('#hackBtn');
await p.screenshot({ path: out + '/hack_' + size + '.png' });
log.push(await p.evaluate(() => document.querySelector('#term .out').innerText));
// 別の手番では出ない
await p.evaluate(() => { document.querySelector('#term [data-x]').click(); window.__proto.endTurn(); }); await p.waitForTimeout(1500);
log.push('next turn btn ' + await p.isVisible('#hackBtn') + ' cur ' + await p.evaluate(() => window.__proto.G.cur && window.__proto.G.cur.id));
console.log(log.join('\n')); console.log('errs', errs); await b.close(); })();
