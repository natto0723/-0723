/* SELECTEAR 演出エンジン（ブロック再生）
   ゲーム（battle.html）と演出エディタで同じものを使う。
   FX.play(script, opts) → Promise（最後まで再生、またはスキップで終わる）
   script = { color, steps: [ { t: "種類", ...設定 } ] }
   opts = { root, vars: { player }, se(key, vol), bgm(file), bgmStop(sec), vol() 0..1, from, onStep(i), skip: true } */
(function () {
  const CSS = `
.fx { position: absolute; inset: 0; overflow: hidden; background: #02030a; container-type: size; cursor: pointer; user-select: none; -webkit-user-select: none; transition: opacity .5s;
  --font-display: "Zen Antique", serif; --font-body: "Zen Kaku Gothic New", system-ui, sans-serif; --font-num: "Chakra Petch", sans-serif; --mc: #8d7dff; }
.fx.out { opacity: 0; }
.fx * { box-sizing: border-box; }
.fx-shk { position: absolute; inset: 0; }
.fx-shk.sh-s { animation: fxShS .32s linear; } .fx-shk.sh-l { animation: fxShL .75s linear; }
@keyframes fxShS { 0%, 100% { transform: none; } 20% { transform: translate(-6px, 3px); } 45% { transform: translate(5px, -3px); } 70% { transform: translate(-3px, 2px); } }
@keyframes fxShL { 0%, 100% { transform: none; } 10% { transform: translate(-14px, 6px) rotate(-.6deg); } 25% { transform: translate(12px, -8px) rotate(.5deg); } 40% { transform: translate(-10px, 5px); } 55% { transform: translate(8px, -4px) rotate(-.3deg); } 70% { transform: translate(-5px, 3px); } 85% { transform: translate(3px, -1px); } }
.fx-bg { position: absolute; inset: -3%; background: center / cover no-repeat; opacity: 0; transform: scale(1.12); transition: opacity 1.4s, transform 14s linear, filter 1s; }
.fx-bg.on { opacity: 1; transform: scale(1.02); }
.fx-bg.cut { transition: opacity .3s, transform 14s linear, filter 1s; }
.fx-rain { position: absolute; inset: 0; pointer-events: none; overflow: hidden; opacity: 0; transition: opacity 1s; }
.fx-rain.on { opacity: 1; }
.fx-rain i { position: absolute; top: -20%; width: 1px; height: var(--h); background: linear-gradient(transparent, #bcd3ff99); transform: rotate(12deg); animation: fxRain var(--d) linear infinite; animation-delay: var(--dl); }
@keyframes fxRain { to { translate: -18cqh 140cqh; } }
.fx-vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 35%, #000c 100%); }
.fx-img { position: absolute; background: center / contain no-repeat; opacity: 0; pointer-events: none; z-index: 2; translate: var(--tx, -50%) var(--ty, 0); }
.fx-img.p-center { left: 50%; } .fx-img.p-left { left: 24%; } .fx-img.p-right { left: 76%; }
.fx-img.y-bottom { bottom: 0; background-position: bottom; } .fx-img.y-middle { top: 46%; --ty: -50%; }
.fx-img.screen { mix-blend-mode: screen; }
.fx-img.glow { animation: fxGlow 2.4s ease-in-out infinite; }
.fx-img.in-pop { animation: fxPop .5s cubic-bezier(.2, 1.5, .4, 1) forwards; }
.fx-img.in-fade { opacity: 1; transition: opacity 1s; }
.fx-img.in-zoom { opacity: 1; scale: 1.08; transition: opacity 1s, scale 7s ease-out; }
.fx-img.in-approach { animation: fxApproach var(--zd, 5s) cubic-bezier(.55, 0, .85, .5) forwards; }
.fx-img.in-approach.glow { animation: fxApproach var(--zd, 5s) cubic-bezier(.55, 0, .85, .5) forwards, fxGlow 2.4s ease-in-out infinite; }
@keyframes fxApproach { 0% { opacity: 0; scale: .72; } 8% { opacity: 1; } 100% { opacity: 1; scale: 1.45; } }
.fx-img.in-slam { animation: fxSlam .7s cubic-bezier(.2, .9, .3, 1.1) forwards; }
.fx-img.in-zoom.glow, .fx-img.in-fade.glow { animation: fxGlow 2.4s ease-in-out infinite; }
.fx-img.jolt { animation: fxPop .01s forwards, fxJolt .45s ease-out 2; opacity: 1; }
.fx-img.gone { opacity: 0 !important; transition: opacity .5s; animation: none; }
@keyframes fxPop { from { opacity: 0; transform: translateY(40px) scale(.9); } to { opacity: 1; transform: none; } }
@keyframes fxSlam { from { opacity: 0; scale: 1.6; filter: blur(14px) brightness(2); } to { opacity: 1; scale: 1; filter: drop-shadow(0 0 26px var(--mc)) brightness(1); } }
@keyframes fxGlow { 50% { filter: brightness(1.35); } }
@keyframes fxJolt { 0%, 100% { translate: var(--tx, -50%) var(--ty, 0); } 20% { translate: calc(var(--tx, -50%) - 8px) calc(var(--ty, 0px) - 6px); } 40% { translate: calc(var(--tx, -50%) + 7px) calc(var(--ty, 0px) + 3px); } 60% { translate: calc(var(--tx, -50%) - 4px) calc(var(--ty, 0px) + 2px); } }
.fx-place { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; opacity: 0; transition: opacity 1s; pointer-events: none; z-index: 3; }
.fx-place small { font: 800 clamp(11px, 1.8cqw, 16px) var(--font-num); letter-spacing: .7em; color: #9fb4ff; text-shadow: 0 0 12px #3b5bff; }
.fx-place b { font: 400 clamp(30px, 8cqw, 84px)/1.1 var(--font-display); letter-spacing: .2em; color: #fff; text-shadow: 0 0 24px #6b7cff, 0 4px 0 #000; }
.fx-place.on { opacity: 1; }
.fx-nar { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; margin: 0; text-align: center; font: 700 clamp(18px, 4.6cqw, 36px) var(--font-body); letter-spacing: .3em; color: #e8ecff; text-shadow: 0 0 18px #6b7cff, 0 3px 0 #000; opacity: 0; transition: opacity 1.2s; pointer-events: none; z-index: 3; }
.fx-nar.on { opacity: 1; }
.fx-title { position: absolute; left: 0; right: 0; bottom: 12%; margin: 0; text-align: center; pointer-events: none; z-index: 3; transition: opacity .6s, filter .6s; }
.fx-title .tt-s { display: flex; align-items: center; justify-content: center; gap: 1.2em; font: 800 clamp(16px, 3.1cqw, 36px) "Shippori Mincho B1", var(--font-display); letter-spacing: .5em; color: #fff; text-shadow: 0 0 3px #000, 0 0 12px #000, 0 0 18px #6b7cff, 2px 2px 0 #000; margin-bottom: .55em; }
.fx-title .tt-s i { font-style: normal; display: inline-block; opacity: 0; filter: blur(8px); transform: translateY(8px); }
.fx-title .tt-s::before, .fx-title .tt-s::after { content: ""; width: 18cqw; height: 1px; background: linear-gradient(90deg, transparent, #9fb4ff, #fff); transform: scaleX(0); transform-origin: right; }
.fx-title .tt-s::after { background: linear-gradient(90deg, #fff, #9fb4ff, transparent); transform-origin: left; }
.fx-title .tt-b { position: relative; display: inline-block; font: 900 clamp(40px, 11cqw, 132px)/1 "Cinzel", "Shippori Mincho B1", var(--font-display); letter-spacing: .16em; padding-left: .16em; }
.fx-title .tt-b i { font-style: normal; display: inline-block; background: linear-gradient(180deg, #ffffff 0%, #ffffff 38%, #b8c4ff 58%, #6d5cff 82%, #2b1d8f 100%); -webkit-background-clip: text; background-clip: text; color: transparent; opacity: 0; transform: scale(2.8) translateY(-6%); filter: blur(14px); }
.fx-title .tt-b::after { content: ""; position: absolute; inset: -10% -4%; background: linear-gradient(105deg, transparent 40%, #ffffffcc 50%, transparent 60%); background-size: 250% 100%; background-position: 130% 0; mix-blend-mode: overlay; opacity: 0; }
.fx-title .tt-ring { position: absolute; left: 50%; top: 62%; width: 30cqw; aspect-ratio: 3 / 1; translate: -50% -50%; border-radius: 50%; border: 2px solid #b8c4ff; box-shadow: 0 0 30px #6d5cff, inset 0 0 30px #6d5cff; opacity: 0; scale: .2; }
.fx-title.on .tt-s i { animation: ttIn .7s calc(var(--i) * .08s) ease-out forwards; }
.fx-title.on .tt-s::before, .fx-title.on .tt-s::after { animation: ttLine .9s .3s cubic-bezier(.2, .8, .2, 1) forwards; }
.fx-title.on .tt-b i { animation: ttSlam .5s calc(.55s + var(--i) * .085s) cubic-bezier(.2, .9, .3, 1.15) forwards; }
.fx-title.on .tt-b::after { animation: ttShine 1.1s 1.5s ease-in-out forwards; }
.fx-title.on .tt-ring { animation: ttRing 1s 1.1s ease-out forwards; }
@keyframes ttIn { to { opacity: 1; filter: none; transform: none; } }
@keyframes ttLine { to { transform: scaleX(1); } }
@keyframes ttSlam { 60% { opacity: 1; transform: scale(.92); filter: blur(0) drop-shadow(0 0 30px #fff); } 100% { opacity: 1; transform: none; filter: drop-shadow(0 0 14px #7d8bff) drop-shadow(0 0 40px #6d5cff) drop-shadow(3px 4px 0 #000); } }
@keyframes ttShine { 0% { opacity: 1; background-position: 130% 0; } 100% { opacity: 1; background-position: -30% 0; } }
@keyframes ttRing { 0% { opacity: .9; scale: .2; } 100% { opacity: 0; scale: 2.2; } }
.fx-title.nos .tt-s { display: none; }
.fx-title.long .tt-b { white-space: nowrap; letter-spacing: .06em; padding-left: .06em; font-size: min(clamp(40px, 11cqw, 132px), calc(88cqw / (var(--n) * 1.07))); }   /* 長い文字（決めゼリフなど）は1行に収まる大きさに */
.fx-title.gone { opacity: 0; filter: blur(6px); }
.fx-talk { position: absolute; left: 50%; bottom: max(28px, 8cqh); width: min(760px, calc(100cqw - 32px)); transform: translate(-50%, 24px); opacity: 0; padding: 24px 22px 18px; border-radius: 14px; background: linear-gradient(180deg, #0c0a1ed9, #05040ce6); border: 1px solid #8d7dff66; box-shadow: 0 10px 40px #000a, 0 0 24px #5a4dff33; transition: opacity .45s, transform .45s cubic-bezier(.2, .8, .2, 1); z-index: 4; }
.fx-talk.on { opacity: 1; transform: translate(-50%, 0); }
.fx-who { position: absolute; left: 16px; top: -16px; padding: 4px 16px; border-radius: 8px; background: var(--wc, #8d7dff); color: #07050f; font: 900 15px var(--font-body); letter-spacing: .06em; transform: skewX(-8deg); box-shadow: 0 4px 14px #0008; }
.fx-who:empty { display: none; }
.fx-line { margin: 0; min-height: 2.4em; font: 700 clamp(15px, 4cqw, 25px)/1.5 var(--font-body); color: #fff; letter-spacing: .05em; text-shadow: 0 2px 6px #000; }
.fx-line.mono { color: #cfd6ff; font-style: italic; }
.fx-next { position: absolute; right: 18px; bottom: 8px; font-style: normal; font-size: 13px; color: var(--mc); opacity: 0; }
.fx.wait .fx-next { opacity: 1; animation: fxDot 1s infinite; }
@keyframes fxDot { 50% { opacity: .2; transform: translateY(-3px); } }
.fx-cut { position: absolute; inset: 0; pointer-events: none; z-index: 5; overflow: hidden; --cc: #ff3d9a; }
.fx-cut .band { position: absolute; left: -10%; right: -10%; top: 50%; height: min(46cqh, 300px); translate: 0 -50%; rotate: -6deg; background: linear-gradient(90deg, #1b1060, var(--cc) 50%, #2238ff); clip-path: inset(0 100% 0 0); box-shadow: 0 0 40px color-mix(in srgb, var(--cc) 55%, transparent); }
.fx-cut .band::before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(110deg, #fff1 0 2px, transparent 2px 22px); }
.fx-cut .art { position: absolute; left: 50%; top: 50%; height: min(96cqh, 720px); aspect-ratio: 760 / 1058; translate: -50% -50%; background: center / contain no-repeat; opacity: 0; transform: translateX(60cqw); filter: drop-shadow(0 0 22px var(--cc)); }
.fx-cut b { position: absolute; left: 4cqw; top: 50%; translate: 0 -50%; font: 400 clamp(28px, 6.2cqw, 84px)/1 var(--font-display); letter-spacing: .1em; color: #fff; text-shadow: 0 0 20px var(--cc), 4px 4px 0 #000; opacity: 0; transform: translateX(-40px); white-space: nowrap; z-index: 2; }
.fx-cut b em { font-style: normal; font-size: .5em; letter-spacing: .2em; margin-right: .35em; vertical-align: .25em; color: #ffd0ec; text-shadow: 0 0 10px var(--cc), 2px 2px 0 #000; }
.fx-cut small { position: absolute; right: 8cqw; top: 50%; translate: 0 -50%; font: 800 clamp(11px, 2cqw, 18px) var(--font-num); letter-spacing: .5em; color: #fff; writing-mode: vertical-rl; opacity: 0; }
.fx-cut.on .band { clip-path: inset(0 0 0 0); transition: clip-path .35s cubic-bezier(.6, 0, .2, 1); }
.fx-cut.on .art { opacity: 1; transform: none; transition: opacity .2s .2s, transform .45s .2s cubic-bezier(.2, .9, .3, 1); }
.fx-cut.on b, .fx-cut.on small { opacity: 1; transform: none; transition: all .4s .45s; }
.fx-cut.gone { opacity: 0; transform: scale(1.06); transition: opacity .45s, transform .45s; }
.fx-flash { position: absolute; inset: 0; background: var(--c, #fff); animation: fxFlash var(--d, .5s) ease-out forwards; mix-blend-mode: screen; pointer-events: none; z-index: 8; }
@keyframes fxFlash { from { opacity: var(--a, .6); } to { opacity: 0; } }
.fx-skip { position: absolute; right: 16px; bottom: 16px; z-index: 9; border: 1px solid rgba(255, 255, 255, .3); background: rgba(0, 0, 0, .5); color: #ccc; border-radius: 99px; padding: 6px 14px; font: 700 12px var(--font-body); cursor: pointer; }
/* ボスカード・号令・勝利条件 */
.fx-mo { position: absolute; inset: 0; z-index: 6; opacity: 0; transition: opacity .5s; pointer-events: none; }
.fx-mo.on { opacity: 1; }
.fx-mo .mo-vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, transparent 30%, rgba(0, 0, 0, .85) 100%), linear-gradient(180deg, color-mix(in srgb, var(--mc) 18%, transparent), transparent 40%, rgba(0, 0, 0, .6)); }
.fx-mo .mo-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: clamp(16px, 4cqw, 56px); opacity: 0; transition: opacity .5s; }
.fx-mo.s2 .mo-stage { opacity: 1; }
.fx-mo.s3 .mo-stage { opacity: .18; filter: blur(3px); transition: opacity .4s, filter .4s; }
.fx-mo.s4 .mo-stage { opacity: .12; }
.fx-mo .mo-rays { position: absolute; left: 50%; top: 50%; width: 180cqmax; height: 180cqmax; margin: -90cqmax 0 0 -90cqmax; background: repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--mc) 26%, transparent) 0 4deg, transparent 4deg 14deg); -webkit-mask-image: radial-gradient(circle, #000 0, transparent 55%); mask-image: radial-gradient(circle, #000 0, transparent 55%); animation: fxSpin 18s linear infinite; }
@keyframes fxSpin { to { transform: rotate(360deg); } }
.fx-mo .mo-card { position: relative; flex: none; width: min(26cqw, 300px, 50cqh); aspect-ratio: 3 / 4.2; border-radius: 18px; overflow: hidden; background: #120d1e; border: 3px solid var(--mc); box-shadow: 0 0 0 2px rgba(255, 255, 255, .25), 0 0 40px var(--mc), 0 30px 60px rgba(0, 0, 0, .7); transform: perspective(900px) rotateY(-100deg) scale(.6); opacity: 0; }
.fx-mo.s2 .mo-card { animation: fxCard 1.1s cubic-bezier(.15, .9, .25, 1.15) forwards, fxFloat 3s 1.2s ease-in-out infinite; }
@keyframes fxCard { 0% { transform: perspective(900px) rotateY(-100deg) scale(.6); opacity: 0; } 60% { opacity: 1; } 100% { transform: perspective(900px) rotateY(-8deg) scale(1); opacity: 1; } }
@keyframes fxFloat { 0%, 100% { transform: perspective(900px) rotateY(-8deg) translateY(0); opacity: 1; } 50% { transform: perspective(900px) rotateY(6deg) translateY(-8px); opacity: 1; } }
.fx-mo .mo-art { position: absolute; inset: 0; background: center 18% / cover no-repeat; }
.fx-mo .mo-card::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 55%, rgba(5, 3, 10, .95)); }
.fx-mo .mo-glint { position: absolute; z-index: 2; top: -20%; left: -60%; width: 40%; height: 140%; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .75), transparent); transform: skewX(-20deg); opacity: 0; }
.fx-mo.glint .mo-glint { animation: fxGlint .9s ease-out; }
@keyframes fxGlint { 0% { left: -60%; opacity: 1; } 100% { left: 130%; opacity: 1; } }
.fx-mo .mo-rank { position: absolute; z-index: 3; left: 10px; top: 10px; width: 42px; height: 42px; display: grid; place-items: center; border-radius: 50%; font: 900 17px var(--font-num); color: #0a0810; background: radial-gradient(circle at 35% 30%, #fff, var(--mc)); box-shadow: 0 0 14px var(--mc); }
.fx-mo .mo-plate { position: absolute; z-index: 3; left: 0; right: 0; bottom: 34px; text-align: center; color: #fff; }
.fx-mo .mo-plate small { display: block; font: 700 10px var(--font-num); letter-spacing: .4em; color: var(--mc); }
.fx-mo .mo-plate b { font: 900 clamp(13px, 2cqw, 20px)/1.2 var(--font-body); text-shadow: 0 0 10px var(--mc), 0 2px 0 #000; }
.fx-mo .mo-hp { position: absolute; z-index: 3; left: 50%; bottom: 10px; transform: translateX(-50%); padding: 2px 12px; border-radius: 99px; font: 800 12px var(--font-num); letter-spacing: .1em; color: #fff; background: rgba(0, 0, 0, .6); border: 1px solid var(--mc); }
.fx-mo .mo-cap { position: relative; display: flex; flex-direction: column; gap: 6px; max-width: 38cqw; opacity: 0; transform: translateX(40px); }
.fx-mo.s2 .mo-cap { animation: fxCap .7s .7s cubic-bezier(.2, .8, .2, 1) forwards; }
@keyframes fxCap { to { opacity: 1; transform: none; } }
.fx-mo .mo-cap small { font: 800 12px var(--font-num); letter-spacing: .4em; color: var(--mc); text-shadow: 0 0 8px var(--mc); }
.fx-mo .mo-cap b { font: 400 clamp(22px, 6cqw, 58px)/1.1 var(--font-display); color: #fff; text-shadow: 0 0 18px var(--mc), 0 4px 0 #000; }
.fx-mo .mo-cap span { font: 700 13px var(--font-body); color: #e7defa; padding-top: 6px; border-top: 2px solid var(--mc); }
.fx-mo .mo-order { position: absolute; left: 0; right: 0; top: 50%; margin: 0; transform: translateY(-50%) scale(2.4); opacity: 0; text-align: center; }
.fx-mo .mo-order small { display: block; font: 800 13px var(--font-num); letter-spacing: .6em; color: var(--mc); }
.fx-mo .mo-order span { font: 400 clamp(30px, 10cqw, 88px)/1.15 var(--font-display); color: #fff; letter-spacing: .08em; text-shadow: 0 0 20px var(--mc), 0 0 50px var(--mc), 0 5px 0 #000; }
.fx-mo.s3 .mo-order { animation: fxOrder .5s cubic-bezier(.2, .9, .3, 1.3) forwards; }
@keyframes fxOrder { to { transform: translateY(-50%) scale(1); opacity: 1; } }
.fx-mo.s4 .mo-order { animation: none; opacity: 1; transform: translateY(-50%) scale(.55); top: 22%; transition: top .5s, transform .5s; }
.fx-mo .mo-cond { position: absolute; left: 50%; top: 56%; width: min(520px, calc(100cqw - 32px)); transform: translate(-50%, -50%) scaleY(0); opacity: 0; padding: 18px 20px 14px; border-radius: 14px; text-align: center; background: rgba(8, 6, 14, .92); border: 1px solid var(--mc); box-shadow: 0 0 30px color-mix(in srgb, var(--mc) 40%, transparent); }
.fx-mo.s4 .mo-cond { animation: fxCond .45s cubic-bezier(.2, .8, .2, 1) forwards; }
@keyframes fxCond { to { transform: translate(-50%, -50%) scaleY(1); opacity: 1; } }
.fx-mo .mo-cond h4 { margin: 0 0 10px; font: 900 13px var(--font-body); letter-spacing: .4em; color: var(--mc); }
.fx-mo .mo-cond p { margin: 6px 0; display: flex; align-items: center; justify-content: center; gap: 10px; font: 800 clamp(15px, 4.6cqw, 22px) var(--font-body); color: #fff; }
.fx-mo .mo-cond p i { font: 900 11px var(--font-num); font-style: normal; letter-spacing: .14em; padding: 2px 8px; border-radius: 6px; color: #0a0810; background: #7dffb0; }
.fx-mo .mo-cond > small { font: 700 11px var(--font-body); color: #bdb3d6; letter-spacing: .1em; }
/* スペシャルゲージ（溜まる→MAX!!→ぶち抜いて壊れる） */
.fx-gg { position: absolute; left: 50%; top: 47%; width: min(88cqw, 210cqh); aspect-ratio: 3 / 1; translate: -50% -50%; z-index: 5; pointer-events: none; opacity: 0; transition: opacity .35s; }
.fx-gg.on { opacity: 1; }
.fx-gg .g { position: absolute; inset: 0; background: center / contain no-repeat; opacity: 0; }
.fx-gg .glow { position: absolute; inset: -20% -10%; background: radial-gradient(ellipse at 30% 50%, #b04dff66, transparent 55%), radial-gradient(ellipse at 62% 50%, #3df2ff44, transparent 60%); opacity: 0; filter: blur(10px); }
.fx-gg.p-in .g1 { animation: ggIn .55s cubic-bezier(.2, 1.4, .4, 1) forwards; }
.fx-gg.p-in .glow { animation: ggPulse 1.2s ease-in-out infinite; }
.fx-gg.p-chg .g1 { opacity: 1; animation: ggChg .09s linear infinite, ggHot 1.6s ease-in forwards; }
.fx-gg.p-chg .glow { opacity: 1; animation: ggPulse .35s ease-in-out infinite; }
.fx-gg.p-max .g2 { animation: ggCrack .5s ease-out forwards, ggChg .07s linear .1s infinite; }
.fx-gg.p-max .glow { opacity: 1; animation: ggPulse .2s ease-in-out infinite; }
.fx-gg.p-break .g3 { animation: ggMax .7s cubic-bezier(.15, .9, .3, 1.2) forwards; }
.fx-gg.p-break .glow { opacity: 1; animation: ggPulse 1.4s ease-in-out infinite; }
.fx-gg.p-out { opacity: 0; scale: 1.25; filter: blur(8px); transition: opacity .5s, scale .5s, filter .5s; }
.fx-gg.p-out .g3 { opacity: 1; }
@keyframes ggIn { from { opacity: 0; scale: .55; filter: blur(12px) brightness(2); } to { opacity: 1; scale: 1; filter: none; } }
@keyframes ggChg { 0%, 100% { translate: 0 0; } 25% { translate: -3px 2px; } 50% { translate: 3px -2px; } 75% { translate: -2px -1px; } }
@keyframes ggHot { to { filter: brightness(1.6) saturate(1.4) drop-shadow(0 0 18px #3df2ff); } }
@keyframes ggPulse { 50% { opacity: .45; } }
@keyframes ggCrack { 0% { opacity: 1; filter: brightness(3); scale: 1.06; } 100% { opacity: 1; filter: brightness(1.15) drop-shadow(0 0 14px #fff); scale: 1; } }
@keyframes ggMax { 0% { opacity: 0; scale: 1.7; filter: brightness(4) blur(6px); } 55% { opacity: 1; scale: .94; filter: brightness(1.5); } 100% { opacity: 1; scale: 1; filter: drop-shadow(0 0 24px #b04dff) drop-shadow(0 0 40px #3df2ff); } }
.fx-shards { position: absolute; left: 50%; top: 47%; width: 0; height: 0; z-index: 6; pointer-events: none; }
.fx-shards i { position: absolute; left: 0; top: 0; width: var(--w); height: calc(var(--w) * 1.8); background: linear-gradient(160deg, #ffffff, var(--sc) 60%, transparent); clip-path: polygon(50% 0, 100% 70%, 30% 100%, 0 40%); opacity: 0; filter: drop-shadow(0 0 6px var(--sc)); animation: fxShard var(--d) cubic-bezier(.1, .7, .3, 1) forwards; }
@keyframes fxShard { 0% { opacity: 1; transform: translate(-50%, -50%) rotate(0) scale(.4); } 70% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) rotate(var(--r)) scale(1); } }
.fx-shards b { position: absolute; left: 0; top: 0; width: 20cqh; height: 20cqh; translate: -50% -50%; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 30px var(--sc), inset 0 0 30px var(--sc); animation: fxRing .8s ease-out forwards; }
@keyframes fxRing { from { opacity: 1; scale: .2; } to { opacity: 0; scale: 5; } }
/* 3枚のカード（覚醒） */
.fx-cards { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; gap: 3.5cqw; padding-bottom: 6cqh; pointer-events: none; opacity: 0; transition: opacity .5s; }
.fx-cards.on { opacity: 1; }
.fx-cd { position: relative; height: min(60cqh, 40cqw); aspect-ratio: 760 / 1062; opacity: 0; transform: translateY(40px) scale(.9); --ac: #ff2d6a; }
.fx-cd.c { height: min(68cqh, 45cqw); z-index: 2; }
.fx-cards.five { gap: 1.6cqw; }
.fx-cards.five .fx-cd { height: min(56cqh, 23cqw); }
.fx-cards.five .fx-cd.c { height: min(64cqh, 26cqw); }
.fx-cards.on .fx-cd { animation: cdIn .6s calc(var(--k) * .18s) cubic-bezier(.2, 1.2, .4, 1) forwards; }
@keyframes cdIn { to { opacity: 1; transform: none; } }
.fx-cd .a, .fx-cd .b { position: absolute; inset: 0; border-radius: 1.4cqh; background: center / cover no-repeat; box-shadow: 0 10px 40px #000c, 0 0 0 1px #ffffff40; }
.fx-cd .b { opacity: 0; }
.fx-cd .fl { position: absolute; inset: -6%; border-radius: 2cqh; background: radial-gradient(circle, #fff, var(--ac) 45%, transparent 70%); opacity: 0; mix-blend-mode: screen; }
.fx-cd span { position: absolute; left: 50%; top: 100%; translate: -50% 0; margin-top: 1.4cqh; white-space: nowrap; font: 800 clamp(13px, 2.6cqh, 26px) "Shippori Mincho B1", var(--font-display); letter-spacing: .3em; color: #fff; text-shadow: 0 0 10px #000, 0 0 16px var(--mc), 2px 2px 0 #000; }
.fx-cd span em { display: block; font: 900 clamp(9px, 1.5cqh, 14px) var(--font-num); font-style: normal; letter-spacing: .4em; text-align: center; color: var(--ac); text-shadow: 0 0 8px var(--ac); opacity: 0; }
.fx-cd.awk { animation: cdShk .5s linear; opacity: 1; transform: none; }
.fx-cd.awk .b { animation: cdB .9s .18s ease-out forwards; }
.fx-cd.awk .fl { animation: cdFl .9s ease-out forwards; }
.fx-cd.awk span em { opacity: 1; transition: opacity .4s .5s; }
.fx-cd.awk .b { box-shadow: 0 10px 40px #000c, 0 0 0 2px var(--ac), 0 0 34px var(--ac); }
@keyframes cdShk { 0%, 100% { translate: 0 0; } 15% { translate: -7px 3px; } 30% { translate: 6px -4px; } 45% { translate: -5px 2px; } 60% { translate: 4px -2px; } 80% { translate: -2px 1px; } }
@keyframes cdB { 0% { opacity: 0; filter: brightness(4); scale: 1.12; } 100% { opacity: 1; filter: none; scale: 1; } }
@keyframes cdFl { 0% { opacity: 0; scale: .6; } 25% { opacity: 1; } 100% { opacity: 0; scale: 1.3; } }
.fx-cards.gone { opacity: 0; transition: opacity .6s; }
/* タイトルの色：深紅 */
.fx-title.crimson .tt-b i { background-image: linear-gradient(180deg, #ffffff 0%, #ffe3ec 34%, #ff6f9d 58%, #d4004f 82%, #4a0020 100%); }
.fx-title.crimson .tt-s { text-shadow: 0 0 3px #000, 0 0 12px #000, 0 0 18px #ff2d6a, 2px 2px 0 #000; }
.fx-title.crimson .tt-s::before { background: linear-gradient(90deg, transparent, #ff6f9d, #fff); } .fx-title.crimson .tt-s::after { background: linear-gradient(90deg, #fff, #ff6f9d, transparent); }
.fx-title.crimson.on .tt-b i { animation-name: ttSlamR; }
.fx-title.crimson .tt-ring { border-color: #ff9dbb; box-shadow: 0 0 30px #ff2d6a, inset 0 0 30px #ff2d6a; }
@keyframes ttSlamR { 60% { opacity: 1; transform: scale(.92); filter: blur(0) drop-shadow(0 0 30px #fff); } 100% { opacity: 1; transform: none; filter: drop-shadow(0 0 14px #ff4f86) drop-shadow(0 0 40px #d4004f) drop-shadow(3px 4px 0 #000); } }
.fx-fast * { transition: none !important; animation-duration: 0s !important; animation-delay: 0s !important; }
@media (prefers-reduced-motion: reduce) { .fx-rain i { display: none; } }
`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v, d) => { const n = parseFloat(v); return isFinite(n) ? n : d; };

  // 種類ごとの説明（エディタの表示にも使う）
  const TYPES = {
    bg:        { name: "背景を変える",        icon: "🖼" },
    bgLook:    { name: "背景を暗く・ぼかす",  icon: "🌫" },
    rain:      { name: "雨（見た目）",        icon: "🌧" },
    image:     { name: "画像を出す",          icon: "🧍" },
    imageJolt: { name: "画像をビクッと揺らす", icon: "💥" },
    imageHide: { name: "画像を消す",          icon: "🚫" },
    place:     { name: "場所の文字",          icon: "📍" },
    nar:       { name: "ナレーション",        icon: "💬" },
    title:     { name: "大きなタイトル",      icon: "🔠" },
    textHide:  { name: "文字を消す",          icon: "🧹" },
    talk:      { name: "セリフ（クリックで次へ）", icon: "🗨" },
    talkHide:  { name: "セリフ枠を消す",      icon: "🗯" },
    cutin:     { name: "カットイン",          icon: "⚡" },
    boss:      { name: "ボスカード登場",      icon: "🃏" },
    glint:     { name: "カードを光らせる",    icon: "✨" },
    order:     { name: "号令",                icon: "📣" },
    win:       { name: "勝利条件",            icon: "🏁" },
    se:        { name: "効果音（SE）",        icon: "🔊" },
    bgm:       { name: "BGMを流す",           icon: "🎵" },
    bgmStop:   { name: "BGMを止める",         icon: "🔇" },
    loop:      { name: "環境音を流す（雨音など）", icon: "🔁" },
    loopStop:  { name: "環境音をフェードで消す", icon: "🔉" },
    flash:     { name: "フラッシュ",          icon: "⚪" },
    shake:     { name: "画面を揺らす",        icon: "〰" },
    gauge:     { name: "スペシャルゲージ",    icon: "🔋" },
    shards:    { name: "破片が飛び散る",      icon: "💠" },
    cards:     { name: "3枚のカード",         icon: "🎴" },
    awaken:    { name: "カードを覚醒させる",  icon: "🔥" },
    wait:      { name: "待つ（秒）",          icon: "⏱" },
    click:     { name: "クリックを待つ",      icon: "👆" }
  };

  function play(script, o) {
    o = o || {};
    const root = o.root || document.body, steps = (script && script.steps) || [], vars = o.vars || {};
    const fill = s => String(s ?? "").replace(/\{player\}/g, vars.player || "あなた");
    if (!document.getElementById("fx-font")) { const l = document.createElement("link"); l.id = "fx-font"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Shippori+Mincho+B1:wght@800&display=swap"; document.head.append(l); }
    if (!document.getElementById("fx-css")) { const st = document.createElement("style"); st.id = "fx-css"; st.textContent = CSS; document.head.append(st); }
    return new Promise(res => {
      const d = document.createElement("div"); d.className = "fx";
      if (script.color) d.style.setProperty("--mc", script.color);
      d.innerHTML = `<div class="fx-shk"><div class="fx-bg"></div><div class="fx-bg"></div><div class="fx-rain"></div><div class="fx-vig"></div>
        <div class="fx-imgs"></div>
        <div class="fx-place"><small></small><b></b></div><p class="fx-nar"></p><div class="fx-title"><i class="tt-ring"></i><div class="tt-s"></div><div class="tt-b"></div></div>
        <div class="fx-talk"><span class="fx-who"></span><p class="fx-line"></p><i class="fx-next">▼</i></div>
        <div class="fx-cut"><i class="band"></i><i class="art"></i><b></b><small></small></div>
        <div class="fx-mo"><div class="mo-vig"></div><div class="mo-stage"><div class="mo-rays"></div><div class="mo-card"><div class="mo-art"></div><i class="mo-glint"></i><span class="mo-rank">EX</span><div class="mo-plate"><small>BOSS</small><b></b></div><span class="mo-hp">HP ???</span></div>
          <div class="mo-cap"><small></small><b></b><span></span></div></div>
          <p class="mo-order"><small>MISSION</small><span></span></p>
          <div class="mo-cond"><h4>勝利条件</h4><p><i>WIN</i><span></span></p><small></small></div></div></div>
        <div class="fx-gg"><i class="glow"></i><i class="g g1"></i><i class="g g2"></i><i class="g g3"></i></div>
        <div class="fx-cards"></div>
        ${o.skip === false ? "" : `<button type="button" class="fx-skip">スキップ ›</button>`}`;
      root.append(d);
      const q = s => d.querySelector(s), shk = q(".fx-shk"), bgs = [...d.querySelectorAll(".fx-bg")], imgs = q(".fx-imgs"), mo = q(".fx-mo");
      const rainEl = q(".fx-rain");
      for (let i = 0; i < 70; i++) { const r = document.createElement("i"); r.style.left = Math.random() * 130 + "%"; r.style.setProperty("--h", (40 + Math.random() * 70) + "px"); r.style.setProperty("--d", (.45 + Math.random() * .4) + "s"); r.style.setProperty("--dl", (-Math.random() * 2) + "s"); rainEl.append(r); }
      let done = false, wait = null, typing = null, fast = false, bgI = 0; const T = [], loops = [];
      const sleep = ms => new Promise(r => { if (done) return; if (fast) return r(); T.push(setTimeout(r, ms)); });
      const tap = () => new Promise(r => { if (done) return; if (fast) return r(); wait = r; d.classList.add("wait"); });
      const next = () => { if (done) return; if (typing) { typing(); return; } if (wait) { const r = wait; wait = null; d.classList.remove("wait"); o.se && o.se("click", 1); r(); } };
      const line = q(".fx-line"), who = q(".fx-who");
      const type = text => new Promise(r => { line.textContent = ""; const A = [...text]; if (fast || !A.length) { line.textContent = text; return r(); } let j = 0;
        const iv = setInterval(() => { line.textContent += A[j++]; if (j >= A.length) f1(); }, 55);
        const f1 = () => { clearInterval(iv); line.textContent = text; typing = null; r(); }; typing = f1; T.push(iv); });
      const se = (k, v) => { if (!fast && k && o.se) o.se(k, v); };
      const flash = (c, a, s) => { if (fast) return; const f = document.createElement("i"); f.className = "fx-flash"; f.style.setProperty("--c", c); f.style.setProperty("--a", a); f.style.setProperty("--d", s + "s"); shk.append(f); T.push(setTimeout(() => f.remove(), s * 1000 + 60)); };
      const shake = k => { if (fast) return; shk.classList.remove("sh-s", "sh-l"); void shk.offsetWidth; shk.classList.add("sh-" + k); T.push(setTimeout(() => shk.classList.remove("sh-" + k), k === "l" ? 780 : 340)); };
      const vol = () => (o.vol ? o.vol() : .5);
      const stopLoops = () => loops.splice(0).forEach(a => { try { a.pause(); } catch {} });
      const IMG = {};
      const run = {
        bg(s) { const n = bgs[bgI = 1 - bgI], old = bgs[1 - bgI]; n.style.backgroundImage = `url(${s.img})`; n.style.filter = `brightness(${num(s.bright, .6)}) blur(${num(s.blur, 0)}px)`; n.classList.toggle("cut", s.fx === "cut"); old.classList.toggle("cut", s.fx === "cut"); n.classList.add("on"); old.classList.remove("on"); },
        bgLook(s) { bgs[bgI].style.filter = `brightness(${num(s.bright, .4)}) blur(${num(s.blur, 2)}px)`; },
        rain(s) { rainEl.classList.toggle("on", s.on !== false && s.on !== "off"); },
        image(s) { const id = s.slot || "A"; let e = IMG[id]; if (e) e.remove(); e = IMG[id] = document.createElement("i");
          const h = num(s.size, 80), asp = num(s.aspect, 1);
          e.className = `fx-img p-${s.pos || "center"} y-${s.y || "bottom"}${s.blend === "screen" ? " screen" : ""}${s.glow ? " glow" : ""}`;
          e.style.backgroundImage = `url(${s.img})`; e.style.height = h + "cqh"; e.style.aspectRatio = asp;
          imgs.append(e); void e.offsetWidth; e.classList.add("in-" + (s.enter || "pop")); },
        imageJolt(s) { const e = IMG[s.slot || "A"]; if (!e) return; e.classList.remove("jolt"); void e.offsetWidth; e.classList.add("jolt"); },
        imageHide(s) { const ids = s.slot === "all" ? Object.keys(IMG) : [s.slot || "A"]; ids.forEach(id => { const e = IMG[id]; if (!e) return; e.classList.add("gone"); delete IMG[id]; T.push(setTimeout(() => e.remove(), 600)); }); },
        place(s) { q(".fx-place small").textContent = fill(s.small); q(".fx-place b").textContent = fill(s.main); q(".fx-place").classList.add("on"); },
        nar(s) { q(".fx-nar").textContent = fill(s.text); q(".fx-nar").classList.add("on"); },
        title(s) { const t = q(".fx-title"); t.classList.remove("on", "gone"); const sp = (el, txt) => { el.innerHTML = [...fill(txt)].map((c, k) => `<i style="--i:${k}">${esc(c)}</i>`).join(""); };
          sp(q(".fx-title .tt-s"), s.small); q(".fx-title .tt-s").innerHTML = `<span>${q(".fx-title .tt-s").innerHTML}</span>`; sp(q(".fx-title .tt-b"), s.main); t.classList.toggle("crimson", s.tone === "crimson"); t.classList.toggle("nos", !fill(s.small).trim()); const n = [...fill(s.main)].length; t.classList.toggle("long", n > 6); t.style.setProperty("--n", n); void t.offsetWidth; t.classList.add("on"); },
        textHide(s) { const w = s.which || "all"; if (w === "all" || w === "place") q(".fx-place").classList.remove("on"); if (w === "all" || w === "nar") q(".fx-nar").classList.remove("on"); if (w === "all" || w === "title") q(".fx-title").classList.add("gone"); },
        async talk(s) { q(".fx-talk").classList.add("on"); who.textContent = fill(s.who); who.style.setProperty("--wc", s.color || script.color || "#8d7dff"); line.classList.toggle("mono", !!s.mono); await type(fill(s.text)); await tap(); },
        talkHide() { q(".fx-talk").classList.remove("on"); },
        async cutin(s) { const c = q(".fx-cut"); c.classList.remove("on", "gone"); c.style.setProperty("--cc", s.color || "#ff3d9a"); q(".fx-cut .art").style.backgroundImage = `url(${s.img})`;
          q(".fx-cut b").innerHTML = (s.sub ? `<em>${esc(fill(s.sub))}</em>` : "") + esc(fill(s.main)); q(".fx-cut small").textContent = fill(s.side);
          void c.offsetWidth; c.classList.add("on"); await sleep(num(s.sec, 2.4) * 1000); c.classList.add("gone"); },
        boss(s) { mo.className = "fx-mo on"; void mo.offsetWidth; q(".mo-art").style.backgroundImage = `url(${s.img})`; q(".mo-plate b").textContent = fill(s.name); q(".mo-rank").textContent = s.rank || "EX";
          q(".mo-cap small").textContent = fill(s.capSmall || "MEMORY BOSS"); q(".mo-cap b").textContent = fill(s.capMain); q(".mo-cap span").textContent = fill(s.capSub); q(".mo-cap span").hidden = !s.capSub; mo.classList.add("s2"); },
        glint() { mo.classList.remove("glint"); void mo.offsetWidth; mo.classList.add("glint"); },
        order(s) { q(".mo-order span").textContent = fill(s.text); mo.classList.add("on", "s3"); },
        win(s) { q(".mo-cond p span").textContent = fill(s.text); q(".mo-cond > small").textContent = fill(s.foot); mo.classList.add("on", "s4"); },
        se(s) { se(s.key, num(s.vol, 1)); },
        bgm(s) { if (!fast && o.bgm) o.bgm(s.file); },
        bgmStop(s) { if (!fast && o.bgmStop) o.bgmStop(num(s.sec, 0)); },
        loop(s) { if (fast) return; const a = new Audio(s.file); a.loop = true; const v = Math.min(1, vol() * num(s.vol, 1)), fi = num(s.fadeIn, 0) * 1000; a.volume = fi ? 0 : v; a.dataset.base = v; loops.push(a); const p = a.play(); if (p && p.catch) p.catch(() => {});
          if (fi) { const t0 = performance.now(); const f = () => { if (a.paused || done) return; const k = Math.min(1, (performance.now() - t0) / fi); if (+a.dataset.base === v) a.volume = v * k; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } },
        loopStop(s) { const ms = num(s.sec, 2.6) * 1000, L = loops.splice(0); if (fast || !ms) { L.forEach(a => a.pause()); return; } const t0 = performance.now();
          const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); L.forEach(a => { a.dataset.base = -1; a.volume = Math.max(0, (a.v0 ?? (a.v0 = a.volume)) * (1 - k)); }); if (k < 1 && !done) requestAnimationFrame(f); else L.forEach(a => a.pause()); }; requestAnimationFrame(f); },
        flash(s) { flash(s.color || "#ffffff", num(s.power, .85), num(s.sec, .5)); },
        shake(s) { shake(s.power === "l" ? "l" : "s"); },
        gauge(s) { const g = q(".fx-gg"), ph = s.phase || "in"; ["g1", "g2", "g3"].forEach((k, j) => { q(".fx-gg ." + k).style.backgroundImage = `url(${s["img" + (j + 1)] || `img/hb/gauge_${j + 1}.webp`})`; });
          if (ph === "hide") { g.className = "fx-gg"; return; } g.className = "fx-gg"; void g.offsetWidth; g.className = "fx-gg on p-" + ph; },
        shards(s) { if (fast) return; const w = document.createElement("div"); w.className = "fx-shards"; w.style.setProperty("--sc", s.color || "#3df2ff");
          const n = Math.round(num(s.count, 28)); let h = "<b></b>"; for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 45;
            h += `<i style="--w:${(1 + Math.random() * 3.2).toFixed(1)}cqh;--x:${(Math.cos(a) * r * 1.6).toFixed(1)}cqh;--y:${(Math.sin(a) * r).toFixed(1)}cqh;--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${(.7 + Math.random() * .6).toFixed(2)}s"></i>`; }
          w.innerHTML = h; shk.append(w); T.push(setTimeout(() => w.remove(), 1600)); },
        cards(s) { const c = q(".fx-cards"); if (s.phase === "out") { c.classList.add("gone"); return; }
          c.className = "fx-cards"; const P = ["LL", "L", "C", "R", "RR"], K = { LL: 4, L: 2, C: 0, R: 1, RR: 3 }; c.classList.toggle("five", !!(s.LLimg || s.RRimg));
          c.innerHTML = P.map(p => s[p + "img"] ? `<div class="fx-cd ${p.toLowerCase()}" data-p="${p}" style="--k:${K[p]}"><i class="a" style="background-image:url(${esc(s[p + "img"])})"></i><i class="b"></i><i class="fl"></i><span><em>AWAKENED</em>${esc(fill(s[p + "name"]))}</span></div>` : "").join("");
          void c.offsetWidth; c.classList.add("on"); },
        awaken(s) { const L = s.pos === "all" ? [...d.querySelectorAll(".fx-cd")] : [q(`.fx-cd[data-p="${s.pos || "C"}"]`)];
          L.forEach(e => { if (!e) return; if (s.img) e.querySelector(".b").style.backgroundImage = `url(${s.img})`; if (s.color) e.style.setProperty("--ac", s.color); e.classList.remove("awk"); void e.offsetWidth; e.classList.add("awk"); }); },
        wait(s) { return sleep(num(s.sec, 1) * 1000); },
        click() { return tap(); }
      };
      const fin = now => { if (done) return; done = true; stopLoops(); T.forEach(t => { clearTimeout(t); clearInterval(t); }); removeEventListener("keydown", key); const end = () => { d.remove(); res(); }; if (now) return end(); d.classList.add("out"); setTimeout(end, 500); };
      const key = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } };
      d.addEventListener("click", e => { if (e.target.closest(".fx-skip")) fin(true); else next(); });
      addEventListener("keydown", key);
      d.fxStop = () => fin(true);
      (async () => {
        await new Promise(r => setTimeout(r, 120));
        const from = Math.max(0, Math.min(steps.length, o.from | 0));
        for (let i = 0; i < steps.length && !done; i++) {
          fast = i < from; d.classList.toggle("fx-fast", fast);
          if (!fast && o.onStep) o.onStep(i);
          const s = steps[i], f = run[s.t]; if (!f) continue;
          try { await f(s); } catch (e) { console.warn("fx step", i, e); }
        }
        if (!done) { o.onStep && o.onStep(-1); await sleep(num(o.tail, .4) * 1000); fin(); }
      })();
    });
  }
  window.FX = { play, TYPES };
})();
