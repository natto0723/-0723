/* SELECTEAR — ANIME（タウン）：プロローグ「ZERO DAY」
   絵：pro_wake（目覚め）、pro_city（街の全景）。他はコードで描く。
   公開API：window.openAnime()  一覧を開く ／ window.playPrologue() 直接再生 */
(() => {
  const css = `
#anime{position:fixed;inset:0;z-index:9000;background:#05030b;display:grid;place-items:center;font-family:var(--font-body,system-ui)}
#anime[hidden]{display:none}
.an-list{width:min(92vw,620px);display:grid;gap:12px;padding:20px 0;margin:auto}
#anime{overflow-y:auto}
.an-h{font:900 clamp(22px,4vw,34px) var(--font-sf,system-ui);letter-spacing:.3em;color:#e9dcff;text-align:center;text-shadow:0 0 18px #9b5cff}
.an-h small{display:block;font:700 11px var(--font-body,system-ui);letter-spacing:.2em;color:#a58bd6;margin-top:6px}
.an-ep{display:flex;gap:14px;align-items:center;padding:12px;border-radius:16px;border:1px solid rgba(190,150,255,.35);background:linear-gradient(120deg,rgba(80,40,140,.35),rgba(20,10,40,.6));color:#fff;text-align:left;cursor:pointer}
.an-ep img{width:74px;height:74px;border-radius:12px;object-fit:cover;flex:none}
.an-ep b{display:block;font:900 15px var(--font-sf,system-ui);letter-spacing:.18em}
.an-ep small{display:block;font:600 12px var(--font-body,system-ui);color:#c9b5ef;margin-top:4px}
.an-ep.lock{opacity:.4;cursor:default}
.an-ep.lock i{width:74px;height:74px;border-radius:12px;background:#140c24;display:grid;place-items:center;font:900 22px var(--font-sf,system-ui);color:#6b5a8c;flex:none;font-style:normal}
.an-close{justify-self:center;margin-top:6px;padding:10px 26px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:800 13px var(--font-body,system-ui);letter-spacing:.2em;cursor:pointer}
#pro{position:fixed;inset:0;z-index:9001;background:#000;overflow:hidden;color:#fff;user-select:none;-webkit-user-select:none}
#pro[hidden]{display:none}
#pro .ly{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
#pro .ly.on{opacity:1}
.p-cloud{background:radial-gradient(ellipse 60% 40% at 30% 40%,rgba(90,80,110,.35),transparent 70%),radial-gradient(ellipse 70% 45% at 75% 65%,rgba(70,60,95,.4),transparent 70%),radial-gradient(ellipse 50% 30% at 50% 20%,rgba(60,55,80,.3),transparent 70%),#07060c;background-size:160% 160%;animation:pCloud 24s linear infinite alternate}
@keyframes pCloud{to{background-position:100% 60%,0% 30%,40% 100%,0 0}}
.p-noise{background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px);mix-blend-mode:screen;animation:pNz .18s steps(2) infinite}
@keyframes pNz{50%{transform:translateY(1px)}}
.p-zero{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font:900 clamp(40px,9vw,120px)/1 var(--font-sf,system-ui);letter-spacing:.24em;color:#f2ecff;white-space:nowrap;opacity:0}
.p-zero.go{animation:pZero 4.2s ease forwards}
@keyframes pZero{0%{opacity:0;filter:blur(8px);letter-spacing:.6em}20%{opacity:1;filter:none;letter-spacing:.24em;text-shadow:-3px 0 #ff2a6d,3px 0 #2af5ff}24%{text-shadow:none;transform:translate(-50%,-50%) skewX(-12deg)}26%{transform:translate(-50%,-50%)}70%{opacity:1}100%{opacity:0;letter-spacing:.34em}}
.p-nar{position:absolute;left:0;right:0;bottom:16%;text-align:center;font:600 clamp(15px,2.4vw,22px)/1.9 "Noto Serif JP","Yu Mincho",serif;letter-spacing:.2em;color:#efe8ff;text-shadow:0 0 12px rgba(0,0,0,.9);padding:0 20px;opacity:0;transition:opacity .9s ease}
.p-nar.on{opacity:1}
.p-emb{position:absolute;left:50%;top:46%;width:min(54vh,62vw);aspect-ratio:1;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:opacity 2s ease,transform 6s cubic-bezier(.2,.7,.2,1)}
.p-emb.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.p-emb svg{width:100%;height:100%;overflow:visible}
.p-emb .ring{transform-origin:50% 50%;animation:pSpin 40s linear infinite}
.p-emb .ring2{transform-origin:50% 50%;animation:pSpin 70s linear infinite reverse}
.p-emb .star{transform-origin:50% 50%;animation:pSpin 120s linear infinite}
@keyframes pSpin{to{transform:rotate(360deg)}}
.p-kj{position:absolute;font:900 clamp(56px,13vh,150px)/1 "Noto Serif JP","Yu Mincho",serif;color:#f4f0ff;text-shadow:0 0 22px rgba(170,120,255,.7),4px 4px 0 rgba(0,0,0,.6);opacity:0;transform:scale(1.8);transition:opacity .35s ease,transform .5s cubic-bezier(.2,1.4,.4,1)}
.p-kj.on{opacity:1;transform:scale(1)}
.p-kj.out{opacity:0;transform:scale(.9);transition:opacity 1.4s ease,transform 1.4s ease}
.p-white{background:#fff}
.p-wake{background:#000}
.p-wake img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;transform:scale(1.5);transform-origin:50% 80%;filter:blur(10px) brightness(.35) saturate(.6);transition:object-position 9s cubic-bezier(.4,.05,.2,1),transform 9s cubic-bezier(.4,.05,.2,1),filter 3s ease}
.p-wake.s1 img{transform:scale(1.35);filter:blur(3px) brightness(.6) saturate(.8)}
.p-wake.s2 img{object-position:50% 22%;transform:scale(1.05);transform-origin:50% 30%;filter:blur(0) brightness(.85) saturate(1)}
.p-wake.s3 img{object-position:50% 24%;transform:scale(1.3);transform-origin:56% 28%;filter:brightness(.7) saturate(1.1);transition:transform 4s ease,filter 4s ease}
.p-vig{background:radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.92) 100%)}
.p-lid{background:linear-gradient(#000 0 0) top/100% var(--lid,50%) no-repeat,linear-gradient(#000 0 0) bottom/100% var(--lid,50%) no-repeat;transition:--lid 2s}
.p-ohayo{position:absolute;left:50%;bottom:13%;transform:translateX(-50%);font:500 clamp(14px,2vw,19px) var(--font-body,system-ui);letter-spacing:.5em;color:#e8deff;opacity:0;white-space:nowrap}
.p-ohayo.on{animation:pOh 5.5s ease forwards}
@keyframes pOh{0%{opacity:0}18%{opacity:.95}62%{opacity:.95;filter:none}66%{opacity:.4;filter:blur(1px);transform:translateX(calc(-50% + 3px))}68%{opacity:.95;transform:translateX(-50%)}100%{opacity:0}}
.p-talk{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);width:min(92vw,760px);min-height:96px;padding:16px 22px 18px;border-radius:14px;background:linear-gradient(180deg,rgba(28,16,52,.88),rgba(10,6,20,.92));border:1px solid rgba(180,130,255,.35);box-shadow:0 0 30px rgba(120,60,255,.25)}
.p-talk b{display:block;font:900 13px var(--font-sf,system-ui);letter-spacing:.22em;color:#c79bff;margin-bottom:6px;min-height:1em}
.p-talk p{margin:0;font:600 clamp(14px,2.2vw,18px)/1.75 var(--font-body,system-ui);letter-spacing:.06em;white-space:pre-wrap}
.p-talk.mono p{color:#a99bc6;font-style:italic}
.p-face{position:absolute;right:max(4vw,16px);bottom:calc(6% + 110px);width:min(26vh,170px);aspect-ratio:1;border-radius:50%;object-fit:cover;object-position:50% 18%;border:2px solid rgba(200,160,255,.5);box-shadow:0 0 30px rgba(140,80,255,.35);opacity:0;transition:opacity .5s}
.p-face.on{opacity:1}
.p-logo{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);font:900 clamp(44px,10vw,132px)/1 "Times New Roman",Georgia,serif;letter-spacing:.04em;white-space:nowrap;background:linear-gradient(90deg,#ff5fd2,#ffb35f 30%,#f4ff7a 50%,#5fffc8 75%,#5fd0ff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.35);filter:drop-shadow(0 0 18px rgba(200,120,255,.6));opacity:0;transition:opacity 1.6s ease,letter-spacing 5s ease}
.p-logo.on{opacity:1;letter-spacing:.1em}
.p-city{background:#000}
.p-city img{position:absolute;left:50%;top:50%;width:max(100vw,178vh);transform:translate(-50%,-50%) scale(1.15);transform-origin:26% 16%;transition:transform 9s cubic-bezier(.4,0,.2,1),filter 2s;filter:brightness(.8)}
.p-city.zoom img{transform:translate(-50%,-50%) scale(2.6);filter:brightness(1)}
.p-shard{position:absolute;inset:0;background:inherit;pointer-events:none}
.p-glass{background:transparent}
.p-glass i{position:absolute;inset:0;background:#000 url() center/cover;transition:transform 1.3s cubic-bezier(.5,0,.8,.6),opacity 1.3s}
.p-glass.go i{opacity:0}
.p-cap{position:absolute;left:6vw;top:calc(14% + env(safe-area-inset-top,0px));opacity:0;transition:opacity 1.2s ease,transform 1.2s ease;transform:translateY(12px)}
.p-cap.on{opacity:1;transform:none}
.p-cap small{display:block;font:800 12px var(--font-sf,system-ui);letter-spacing:.4em;color:#8fb4ff}
.p-cap b{display:block;font:900 clamp(28px,5vw,56px)/1.1 var(--font-sf,system-ui);letter-spacing:.12em;text-shadow:0 0 24px rgba(80,120,255,.8)}
.p-cap span{display:block;font:700 clamp(13px,1.8vw,16px) var(--font-body,system-ui);letter-spacing:.3em;color:#cfd9ff;margin-top:6px}
.p-skip{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px));z-index:5;padding:8px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.4);color:#ddd;font:800 11px var(--font-sf,system-ui);letter-spacing:.3em;cursor:pointer}
.p-tapn{position:absolute;right:calc(4vw + 6px);bottom:calc(6% + 8px);font-size:12px;color:#c79bff;animation:pBl 1s steps(2) infinite}
@keyframes pBl{50%{opacity:0}}
.p-mem{background:linear-gradient(rgba(10,10,14,.35),rgba(10,10,14,.75)),url(img/mem_bg_sloth.webp) center/cover,#121116}
.p-mem::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 40%,rgba(0,0,0,.85));pointer-events:none}
.p-press{background:#000;overflow:hidden}
.p-press>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;transform:scale(1.04);transition:transform 18s linear,filter 1s}
.p-press.on>img{transform:scale(1.16)}
.p-press.tense>img{filter:saturate(.5) contrast(1.15)}
.p-press.zoom>img{transform:scale(1.5);transform-origin:50% 30%;transition:transform 1.6s cubic-bezier(.7,0,.3,1)}
.p-live{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));left:calc(14px + env(safe-area-inset-left,0px));display:flex;gap:8px;align-items:center;font:900 12px var(--font-sf,system-ui);letter-spacing:.2em}
.p-live i{background:#e3173b;color:#fff;padding:4px 8px;border-radius:4px;font-style:normal;animation:pBl 1.2s steps(2) infinite}
.p-live span{background:rgba(0,0,0,.6);padding:4px 10px;border-radius:4px}
.p-fl{position:absolute;width:26vmin;height:26vmin;margin:-13vmin;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.7) 12%,transparent 60%);opacity:0;pointer-events:none;mix-blend-mode:screen}
.p-fl.go{animation:pFl .35s ease-out forwards}
@keyframes pFl{0%{opacity:1}100%{opacity:0;transform:scale(1.4)}}
.p-eq{background:radial-gradient(circle at 50% 45%,#5a0614,#120006 70%);overflow:hidden}
.p-eq img.card{position:absolute;left:50%;top:50%;height:min(86vh,700px);transform:translate(-50%,-50%) scale(2.4);opacity:0;border-radius:14px;box-shadow:0 0 60px rgba(255,40,70,.8);transition:transform 1s cubic-bezier(.2,1.3,.4,1),opacity .4s}
.p-eq.on img.card{transform:translate(-50%,-50%) scale(1);opacity:1}
.p-eqlogo{position:absolute;left:50%;bottom:3%;width:min(56vw,500px);transform:translate(-50%,0) scale(3);opacity:0;filter:drop-shadow(0 0 18px rgba(255,30,60,.8));transition:transform .5s cubic-bezier(.2,1.4,.4,1) .9s,opacity .2s .9s;pointer-events:none}
.p-eq.on .p-eqlogo{transform:translate(-50%,0) scale(1);opacity:1}
.p-bgm{right:calc(130px + env(safe-area-inset-right,0px))}
.p-eqt{position:absolute;left:0;right:0;bottom:7%;text-align:center;opacity:0;transition:opacity .8s .8s}
.p-eq.on .p-eqt{opacity:1}
.p-eqt small{display:block;font:900 12px var(--font-sf,system-ui);letter-spacing:.5em;color:#ff8da0}
.p-eqt b{display:inline-block;margin-top:6px;padding:4px 18px;font:900 clamp(20px,3.4vw,30px) var(--font-sf,system-ui);letter-spacing:.2em;background:rgba(0,0,0,.6);border:1px solid rgba(255,90,110,.6);border-radius:8px;text-shadow:0 0 14px #ff2a50}
.p-big{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%) scale(1.6);text-align:center;font:900 clamp(34px,7.5vw,92px)/1.1 "Noto Serif JP","Yu Mincho",serif;letter-spacing:.08em;color:#fff;text-shadow:0 0 30px rgba(255,40,70,.9),4px 4px 0 #000;opacity:0;z-index:4;pointer-events:none;transition:opacity .25s,transform .45s cubic-bezier(.2,1.5,.4,1)}
.p-big.on{opacity:1;transform:translateY(-50%) scale(1)}
.p-mem{isolation:isolate}.p-mem>*{z-index:1}
#pro .p-talk,#pro .p-nar,#pro .p-face,#pro .p-card{z-index:4}
.p-mem::before{content:"";position:absolute;inset:-20%;background:radial-gradient(circle,rgba(255,255,255,.5) 0 1.5px,transparent 2px) 0 0/64px 64px,radial-gradient(circle,rgba(255,255,255,.3) 0 1px,transparent 1.5px) 20px 30px/90px 90px;animation:pDust 30s linear infinite}
@keyframes pDust{to{transform:translateY(25%)}}
.p-st{position:absolute;bottom:0;height:min(78vh,560px);max-width:46vw;object-fit:contain;object-position:bottom;opacity:0;transition:opacity .8s ease,transform .8s ease,filter .6s}
.p-st.l{left:3vw;transform:translateX(-30px)}.p-st.r{right:3vw;transform:translateX(30px)}
.p-st.on{opacity:1;transform:none}
.p-st.dim{filter:brightness(.45)}
.p-st.gone{opacity:0;filter:blur(6px) brightness(2);transition:opacity 2.6s ease,filter 2.6s ease}
.p-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,560px);padding:26px 26px 22px;border-radius:16px;text-align:center;background:linear-gradient(180deg,rgba(40,40,52,.92),rgba(14,14,20,.95));border:1px solid rgba(255,255,255,.3);opacity:0;transition:opacity 1.2s}
.p-card.on{opacity:1}
.p-card small{display:block;font:800 11px var(--font-sf,system-ui);letter-spacing:.4em;color:#aab}
.p-card b{display:block;margin:10px 0 14px;font:900 clamp(22px,4vw,32px) "Noto Serif JP","Yu Mincho",serif;letter-spacing:.14em}
.p-card p{margin:0;font:600 14px/1.9 "Noto Serif JP","Yu Mincho",serif;color:#dde;letter-spacing:.08em}
@media (prefers-reduced-motion:reduce){.p-cloud,.p-noise,.p-emb .ring,.p-emb .ring2,.p-emb .star{animation:none}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const $ = s => document.querySelector(s);
  const wait = ms => new Promise(r => { P.timers.push(setTimeout(r, ms)); });
  const P = { timers: [], run: 0, audio: [], tap: null };
  const SINS = [["SLOTH", "怠惰"], ["GLUTTONY", "暴食"], ["GREED", "強欲"], ["ENVY", "嫉妬"], ["LUST", "色欲"], ["WRATH", "憤怒"], ["PRIDE", "傲慢"]];

  // ---------- 音（既存の音源のみ。他画面と被りにくいものを選ぶ）
  const snd = () => { try { return (window.__selAudio && window.__selAudio()) || { on: true, vol: .7 }; } catch { return { on: true, vol: .7 }; } };
  function play(src, vol = 1, loop = false) {
    const s = snd(); if (!s.on) return null;
    try { const a = new Audio(src); a.volume = Math.min(1, vol * s.vol); a.loop = loop; if (loop) { a.muted = !bgmOn(); a._bgm = 1; } const p = a.play(); if (p && p.catch) p.catch(() => {}); P.audio.push(a); return a; } catch { return null; }
  }
  function bgmOn() { try { return localStorage.getItem("selectearAnimeBgm") !== "off"; } catch { return true; } }
  function paintBgm() { const b = $("#pBgm"); if (b) b.textContent = bgmOn() ? "BGM ON" : "BGM OFF"; }
  function setBgm(v) { try { localStorage.setItem("selectearAnimeBgm", v ? "on" : "off"); } catch {} P.audio.forEach(a => { if (a._bgm) a.muted = !v; }); paintBgm(); }
  function fadeOut(a, ms = 1500) { if (!a) return; const v0 = a.volume, t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(f); else a.pause(); }; f(); }

  // ---------- 画面
  function build() {
    if ($("#pro")) return;
    const d = document.createElement("div"); d.id = "pro"; d.hidden = true;
    d.innerHTML = `
<div class="ly p-cloud" id="pCloud"></div>
<div class="ly p-emb-w" id="pEmbW"><div class="p-emb" id="pEmb">${emblem()}</div></div>
<div class="ly" id="pKj"></div>
<div class="ly p-wake" id="pWake"><img src="img/pro_wake.webp" alt=""><div class="p-ohayo" id="pOh">おはよう</div></div>
<div class="ly p-city" id="pCity"><img src="img/pro_city.webp" alt=""><div class="p-cap" id="pCap"><small>SECTOR 01</small><b>SLEEP BED</b><span>怠惰の街</span></div></div>
<div class="ly p-mem" id="pMem"><img class="p-st l" id="pBoy" alt=""><img class="p-st r" id="pGirl" src="img/mem_girl.webp" alt=""></div>
<div class="p-card" id="pCard"><small>MEMORY OF SLOTH</small><b>怠惰の記憶［運命］</b><p>意味は、最初から持っているものじゃない。<br>眠る前に数えたものが、あとから意味になる。</p></div>
<div class="ly p-press" id="pPress"><img src="img/eq_press.webp" alt=""><div id="pFls"></div><div class="p-live"><i>● LIVE</i><span>緊急記者会見 ― 昨夜の赤い機影について</span></div></div>
<div class="ly p-eq" id="pEq"><img class="card" src="img/eq_inmu.webp" alt=""><div class="p-eqt" style="top:5%;bottom:auto"><small>EQUIPPED ― 酒寄 将龍</small></div><img class="p-eqlogo" src="img/eq_logo.webp" alt="インムマン"></div>
<div class="p-big" id="pBig"></div>
<div class="ly" id="pLogoW"><div class="p-logo" id="pLogo">SELECTEAR</div></div>
<div class="ly p-noise on"></div>
<div class="ly p-vig on"></div>
<div class="p-zero" id="pZero">ZERO DAY</div>
<div class="p-nar" id="pNar"></div>
<img class="p-face" id="pFace" alt="">
<div class="p-talk" id="pTalk" hidden><b id="pWho"></b><p id="pTx"></p><span class="p-tapn">▼</span></div>
<div class="ly p-white" id="pWhite" style="transition:opacity .25s"></div>
<button class="p-skip p-bgm" type="button" id="pBgm">BGM ON</button><button class="p-skip" type="button" id="pSkip">SKIP ▶▶</button>`;
    document.body.appendChild(d);
    $("#pSkip").addEventListener("click", e => { e.stopPropagation(); end(); });
    $("#pBgm").addEventListener("click", e => { e.stopPropagation(); setBgm(!bgmOn()); });
    d.addEventListener("click", () => { if (P.tap) { const f = P.tap; P.tap = null; f(); } });
  }
  function emblem() {
    const c = 200, pts = [];
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 7; pts.push([c + 150 * Math.cos(a), c + 150 * Math.sin(a)]); }
    const star = [0, 3, 6, 2, 5, 1, 4].map(i => pts[i].map(v => v.toFixed(1)).join(",")).join(" ");
    const inner = []; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / 7; inner.push(`${(c + 46 * Math.cos(a)).toFixed(1)},${(c + 46 * Math.sin(a)).toFixed(1)}`); }
    const words = SINS.map(s => s[0]).join(" ✦ ") + " ✦ ";
    const kana = SINS.map(s => s[1]).join("　・　") + "　・　";
    const dots = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7" fill="#05030b" stroke="#d9c6ff" stroke-width="2"/>`).join("");
    return `<svg viewBox="0 0 400 400"><defs>
<path id="pr1" d="M200,200 m-182,0 a182,182 0 1,1 364,0 a182,182 0 1,1 -364,0"/>
<path id="pr2" d="M200,200 m-160,0 a160,160 0 1,1 320,0 a160,160 0 1,1 -320,0"/>
<radialGradient id="pg"><stop offset="0" stop-color="#b98cff" stop-opacity=".45"/><stop offset="1" stop-color="#b98cff" stop-opacity="0"/></radialGradient></defs>
<circle cx="200" cy="200" r="190" fill="url(#pg)"/>
<g class="ring"><circle cx="200" cy="200" r="196" fill="none" stroke="rgba(220,200,255,.35)" stroke-width="1"/>
<text font-size="13" fill="#e8dcff" letter-spacing="3" font-family="Times New Roman,serif"><textPath href="#pr1">${words}${words}</textPath></text></g>
<g class="ring2"><text font-size="12" fill="#b9a2e6" letter-spacing="2"><textPath href="#pr2">${kana}${kana}</textPath></text></g>
<g class="star"><polygon points="${star}" fill="none" stroke="#efe6ff" stroke-width="3" stroke-linejoin="round"/>
<polygon points="${inner.join(" ")}" fill="rgba(20,10,40,.9)" stroke="#d9c6ff" stroke-width="2"/>${dots}</g>
<circle cx="200" cy="200" r="16" fill="#efe6ff"/><circle cx="200" cy="200" r="6" fill="#05030b"/></svg>`;
  }
  const on = (id, v = true) => $(id).classList.toggle("on", v);
  function nar(t, ms) { const n = $("#pNar"); n.classList.remove("on"); return wait(400).then(() => { n.textContent = t; n.classList.add("on"); return wait(ms); }).then(() => { n.classList.remove("on"); return wait(700); }); }
  function kanji(chars, spots) {
    const box = $("#pKj"); box.innerHTML = ""; box.classList.add("on");
    return chars.reduce((pr, ch, i) => pr.then(() => {
      const k = document.createElement("div"); k.className = "p-kj"; k.textContent = ch; k.style.left = spots[i][0]; k.style.top = spots[i][1];
      box.appendChild(k); void k.offsetWidth; k.classList.add("on"); return wait(520);
    }), Promise.resolve());
  }
  function clearKanji() { document.querySelectorAll("#pKj .p-kj").forEach(k => k.classList.add("out")); }

  // 会話（タップで送る）
  const FACE = { normal: "img/face_annai_smug.webp", smug: "img/face_annai_smug.webp", happy: "img/face_annai_happy.webp", trouble: "img/face_annai_trouble.webp", cry: "img/face_annai_cry.webp" };
  function say(who, text, o = {}) {
    return new Promise(res => {
      const box = $("#pTalk"), tx = $("#pTx"); box.hidden = false; box.classList.toggle("mono", !!o.mono);
      $("#pWho").textContent = who || "";
      const f = $("#pFace"); if (o.face) { f.src = FACE[o.face]; f.classList.add("on"); } else f.classList.remove("on");
      let i = 0, done = false; tx.textContent = "";
      const step = () => { if (done) return; i++; tx.textContent = text.slice(0, i); if (i < text.length) P.timers.push(setTimeout(step, 38)); else finish(); };
      const finish = () => { done = true; tx.textContent = text; P.tap = () => res(); };
      P.tap = () => { finish(); }; step();
    });
  }
  function hideTalk() { $("#pTalk").hidden = true; $("#pFace").classList.remove("on"); }

  // ---------- 本編
  async function run(id) {
    const alive = () => P.run === id;
    const bgm = play("bgm_tsukikage.mp3", .55, true); P.bgm = bgm;
    // 1. ゼロ・デイ
    on("#pCloud"); await wait(1600); if (!alive()) return;
    play("sg_glitch.mp3", .7); const z = $("#pZero"); z.classList.add("go"); await wait(3600); if (!alive()) return;
    await nar("その日、世界は七つに割れた。", 2600); if (!alive()) return;
    // 2. 神器
    play("sg_dark.mp3", .6); on("#pEmbW"); on("#pEmb"); await wait(2400); if (!alive()) return;
    await kanji(["神", "器"], [["14%", "16%"], ["66%", "58%"]]); await wait(900); if (!alive()) return;
    await nar("七つの罪を閉じこめた、人の手による兵器。", 2800); if (!alive()) return;
    clearKanji(); await wait(600);
    await kanji(["禁", "忌"], [["70%", "12%"], ["12%", "60%"]]); await wait(700); if (!alive()) return;
    await nar("人はそれを、禁忌と呼んだ。", 2400); if (!alive()) return;
    clearKanji();
    await nar("――そして、誰かがそれを使った。", 2600); if (!alive()) return;
    play("sg_break.mp3", .8); on("#pWhite"); await wait(900); on("#pCloud", false); on("#pEmbW", false); on("#pKj", false);
    fadeOut(bgm, 1200);
    // 3. 目覚め（無音→おはよう）
    $("#pWhite").style.transition = "opacity 2.4s ease"; on("#pWhite", false); await wait(400);
    on("#pWake"); await wait(2600); if (!alive()) return;
    $("#pWake").classList.add("s1"); await wait(2600); if (!alive()) return;
    $("#pWake").classList.add("s2"); await wait(7600); if (!alive()) return;
    play("se_mixer_voice.mp3", .35); $("#pOh").classList.add("on"); await wait(3600); if (!alive()) return;
    $("#pWake").classList.add("s3"); await wait(2200); if (!alive()) return;
    $("#pWhite").style.transition = "none"; $("#pWake").classList.remove("on"); $("#pWake").style.transition = "none"; $("#pWake").style.opacity = 0; await wait(1400); if (!alive()) return;
    $("#pWake").style.cssText = "";
    // 4. 会話（暗いまま）
    const bgm2 = play("bgm_naraku.mp3", .45, true); P.bgm = bgm2;
    await say("", "……ここは、どこ？", { mono: true }); if (!alive()) return;
    await say("案内人", "ゼロ・デイから、壊れたままの街。", { face: "normal" }); if (!alive()) return;
    await say("案内人", "七つの街を、神器を持った連中が仕切ってる。", { face: "trouble" }); if (!alive()) return;
    await say("", "何も……思い出せない。", { mono: true }); if (!alive()) return;
    await say("案内人", "うん、知ってる。", { face: "normal" }); if (!alive()) return;
    await say("案内人", "神器を取り戻せば、たぶん戻るよ。きみの記憶。", { face: "happy" }); if (!alive()) return;
    await say("", "……どうして分かるの。", { mono: true }); if (!alive()) return;
    await say("案内人", "勘！", { face: "happy" }); if (!alive()) return;
    await say("案内人", "（……全部思い出しても、きみはここにいてくれるかな）", { mono: true }); if (!alive()) return;
    hideTalk();
    // 5. ロゴ
    play("sg_rise.mp3", .6); on("#pLogoW"); on("#pLogo"); await wait(4200); if (!alive()) return;
    on("#pLogo", false); await wait(1200); on("#pLogoW", false);
    // 6. 街 → 怠惰
    on("#pCity"); await wait(1800); if (!alive()) return;
    $("#pCity").classList.add("zoom"); await wait(6000); if (!alive()) return;
    on("#pCap"); play("se_flash_dry.mp3", .5); await wait(1600); if (!alive()) return;
    await say("案内人", "まずは怠惰の街。眠ったままの街を、起こしに行こう。", { face: "smug" }); if (!alive()) return;
    hideTalk(); fadeOut(bgm2, 2200);
    $("#pWhite").style.cssText = "background:#000;transition:opacity 2s ease"; on("#pWhite"); await wait(2400);
    if (alive()) end(true);
  }
  // ---------- 怠惰の記憶［運命］（スリープ・ベッド攻略報酬）
  const BOY = { sulk: "img/mem_boy_sulk.webp", smile: "img/mem_boy_smile.webp", cry: "img/mem_boy_cry.webp" };
  async function runMem(id) {
    const alive = () => P.run === id;
    const boy = $("#pBoy"), girl = $("#pGirl");
    const who = w => { boy.classList.toggle("dim", w === "girl"); girl.classList.toggle("dim", w === "boy"); };
    const bgm = play("bgm_sloth_mem.mp3", .55, true);
    on("#pMem"); await wait(1800); if (!alive()) return;
    await nar("眠りの街には、目覚まし時計がひとつもない。", 2800); if (!alive()) return;
    boy.src = BOY.sulk; on("#pBoy"); who("boy"); await wait(900);
    const L = [
      ["girl", "少女", "わっ！　……起きてたんだ。", "in"],
      ["boy", "少年", "起きてても寝てても、同じだろ。"],
      ["boy", "少年", "どうせ全部、決まってるんだから。"],
      ["girl", "少女", "決まってるって、なにが？"],
      ["boy", "少年", "生まれる場所も、終わる日も。運命ってやつ。\nだったら、頑張る意味なんてない。"],
      ["girl", "少女", "じゃあ、きみが今日ここにいるのも、決まってたの？"],
      ["boy", "少年", "……そうなんじゃない。"],
      ["girl", "少女", "ふーん。じゃあ、わたしがきみに会いに来たのも運命だね。"],
      ["girl", "少女", "それ、ちょっと嬉しくない？"],
      ["boy", "少年", "……バカじゃないの。", "smile"],
      ["", "", "（決まっているなら、意味はいらない。\n　あの頃の私は、本気でそう思っていた）", "mono"],
      ["girl", "少女", "ねえ。生きる意味って、最初から持ってなきゃだめなのかな。"],
      ["girl", "少女", "わたしはね、寝る前に『今日よかったこと』をひとつ数えるの。\nそれだけ。"],
      ["boy", "少年", "それが、意味？", "sulk"],
      ["girl", "少女", "わかんない。でも、数えた日はちゃんと眠れるよ。"],
      ["girl", "少女", "だから明日も来るね。……おやすみ。"]
    ];
    for (const [w, n, t, x] of L) {
      if (x === "in") { on("#pGirl"); await wait(500); }
      if (x && BOY[x]) boy.src = BOY[x];
      who(w); await say(n, t, { mono: x === "mono" }); if (!alive()) return;
    }
    hideTalk(); play("sg_glitch.mp3", .5); girl.classList.add("gone"); await wait(3000); if (!alive()) return;
    await nar("――少女は、二度と来なかった。", 2600); if (!alive()) return;
    boy.src = BOY.cry; who("boy");
    await say("少年", "……なんで。\n運命なら、こんな終わり方も決まってたってことかよ。"); if (!alive()) return;
    hideTalk(); on("#pBoy", false); await wait(1400);
    await say("", "（運命は、終わりを決めることはできても――）", { mono: true }); if (!alive()) return;
    await say("", "（何を数えて眠るかまでは、決められなかった）", { mono: true }); if (!alive()) return;
    hideTalk(); on("#pMem", false); await wait(1400); if (!alive()) return;
    await say("案内人", "……今日よかったこと。きみと、この街を起こせたこと。", { face: "trouble" }); if (!alive()) return;
    await say("案内人", "ひとつ、数えとこ。", { face: "happy" }); if (!alive()) return;
    hideTalk(); play("se_reveal.mp3", .5); on("#pCard"); await wait(800);
    await new Promise(r => { P.tap = r; P.timers.push(setTimeout(r, 9000)); }); if (!alive()) return;
    on("#pCard", false); fadeOut(bgm, 1800); await wait(1800);
    try { localStorage.setItem("selectearMemSloth", "1"); } catch {}
    if (alive()) end(true);
  }
  window.playMemSloth = function () {
    build(); reset(); P.after = null; P.mem = true;
    window.__animeOn = true; try { window.__bgm && window.__bgm.pause(); } catch {}
    $("#pGirl").classList.remove("gone", "dim"); $("#pBoy").classList.remove("dim");
    $("#pro").hidden = false; const id = ++P.run; runMem(id);
  };
  // ---------- 装備アニメ：インムマン（酒寄）
  const CAM = ["se/cam01_1.mp3", "se/cam03_1.mp3", "se/cam01_2.mp3", "se/cam03_2.mp3", "se/cam01_4.mp3", "se/cam03_3.mp3", "se/cam01_3.mp3", "se/cam03_4.mp3"];
  async function runEquip(id) {
    const alive = () => P.run === id;
    const fls = $("#pFls"); let fi = 0;
    const flash = (n = 1) => { for (let i = 0; i < n; i++) P.timers.push(setTimeout(() => {
      const f = document.createElement("i"); f.className = "p-fl"; f.style.left = (5 + Math.random() * 90) + "%"; f.style.top = (45 + Math.random() * 50) + "%";
      fls.appendChild(f); void f.offsetWidth; f.classList.add("go"); P.timers.push(setTimeout(() => f.remove(), 400));
      if (i === 0) play(CAM[fi++ % CAM.length], .55);
    }, i * 140 + Math.random() * 90)); };
    const storm = setInterval(() => { if (P.run !== id) return clearInterval(storm); if (!P.calm) flash(1 + (Math.random() * 3 | 0)); }, 1300); P.timers.push(storm);
    const bgm = play("bgm_strategy2.mp3", .5, true);
    P.calm = false; on("#pPress"); flash(4); await wait(2200); if (!alive()) return;
    const L = [
      ["記者", "昨夜、街を救った赤い機影。中身はあなただという噂がありますが？"],
      ["酒寄", "……噂は噂です。"],
      ["記者", "目撃者は『あなたと同じマスクをしていた』と証言しています。"],
      ["酒寄", "マスクなんて、今どき誰でもしてるでしょう。"],
      ["", "（落ち着け。用意された原稿どおりに読めばいい）", "mono"],
      ["記者", "では、あなたはヒーローではないと？"],
      ["酒寄", "ヒーロー？　僕はパンツすら履かない。\nそんな立派な人間じゃない。"],
      ["酒寄", "ですから本日は、はっきり否定しに――"]
    ];
    for (const [n, t, x] of L) { await say(n, t, { mono: x === "mono" }); if (!alive()) return; if (n === "記者") flash(3); }
    hideTalk(); P.calm = true; $("#pPress").classList.add("tense"); if (bgm) fadeOut(bgm, 900); await wait(1800); if (!alive()) return;
    await say("酒寄", "……。"); if (!alive()) return;
    await say("酒寄", "――いや、やめた。"); if (!alive()) return;
    $("#pPress").classList.add("zoom"); await say("酒寄", "真実は……"); if (!alive()) return;
    hideTalk(); await wait(500);
    const big = $("#pBig"); big.textContent = "私がインムマンだ"; play("se/ol_impact20_2.mp3", .8); play("se/cam01_5.mp3", .7); P.timers.push(setTimeout(() => play("se/cam03_5.mp3", .6), 350)); P.timers.push(setTimeout(() => play("se/cam01_6.mp3", .5), 900)); big.classList.add("on"); flash(8); await wait(2600); if (!alive()) return;
    play("sg_boom.mp3", .7); on("#pWhite"); await wait(500); big.classList.remove("on"); on("#pPress", false);
    on("#pEq"); $("#pWhite").style.transition = "opacity 1s"; on("#pWhite", false); play("se_b_power.mp3", .7); P.timers.push(setTimeout(() => { play("se/ol_impact19_3.mp3", .8); play("se_b_shatter.mp3", .5); }, 900));
    const b2 = play("bgm_strategy2.mp3", .55, true);
    await new Promise(r => { P.tap = r; P.timers.push(setTimeout(r, 7000)); }); if (!alive()) return;
    fadeOut(b2, 1500); $("#pWhite").style.cssText = "background:#000;transition:opacity 1.4s ease"; on("#pWhite"); await wait(1600);
    if (alive()) end(true);
  }
  window.playEquipInmu = function () {
    build(); reset(); P.after = null; P.mem = true; P.calm = false;
    window.__animeOn = true; try { window.__bgm && window.__bgm.pause(); } catch {}
    $("#pro").hidden = false; const id = ++P.run; runEquip(id);
  };
  function reset() {
    const d = $("#pro"); if (!d) return; paintBgm();
    d.querySelectorAll(".on,.go,.s1,.s2,.s3,.zoom").forEach(e => e.classList.remove("on", "go", "s1", "s2", "s3", "zoom"));
    d.querySelectorAll(".p-noise,.p-vig").forEach(e => e.classList.add("on"));
    $("#pWhite").style.cssText = "transition:opacity .25s"; const fl = $("#pFls"); if (fl) fl.innerHTML = ""; const bg = $("#pBig"); if (bg) bg.classList.remove("on"); const pr = $("#pPress"); if (pr) pr.classList.remove("tense", "zoom"); $("#pKj").innerHTML = ""; hideTalk(); $("#pNar").textContent = "";
  }
  function end(finished) {
    P.run++; P.timers.forEach(clearTimeout); P.timers = []; P.tap = null;
    P.audio.forEach(a => { try { a.pause(); } catch {} }); P.audio = [];
    reset(); $("#pro").hidden = true;
    const wasMem = P.mem; P.mem = false;
    if (!wasMem) try { localStorage.setItem("selectearPrologue", finished ? "done" : (localStorage.getItem("selectearPrologue") || "seen")); } catch {}
    window.__animeOn = false;
    try { window.__bgmPlay && window.__bgmPlay(); } catch {}
    if (P.after) { const f = P.after; P.after = null; f(); }
  }
  window.playPrologue = function (after) {
    build(); reset(); P.after = after || null;
    window.__animeOn = true; try { window.__bgm && window.__bgm.pause(); } catch {}
    $("#pro").hidden = false; const id = ++P.run; run(id);
  };

  // ---------- ANIME 一覧
  window.openAnime = function () {
    let a = $("#anime");
    if (!a) {
      a = document.createElement("div"); a.id = "anime";
      a.innerHTML = `<div class="an-list"><div class="an-h">ANIME<small>アニメ ・ 物語の記録</small></div>
<button class="an-ep" type="button" data-ep="prologue"><img src="img/pro_thumb.webp" alt=""><span><b>PROLOGUE</b><small>ZERO DAY ― 目覚め</small></span></button>
<button class="an-ep" type="button" data-ep="memsloth"><img src="img/mem_boy_sulk.webp" alt="" style="background:#2a2a30;object-fit:cover;object-position:50% 20%"><span><b>怠惰の記憶［運命］</b><small>スリープ・ベッド攻略報酬（試作・今は誰でも見られます）</small></span></button>
<button class="an-ep" type="button" data-ep="inmu"><img src="img/eq_thumb.webp" alt=""><span><b>装備：インムマン</b><small>酒寄 将龍 ― 緊急記者会見</small></span></button>
<div class="an-ep lock"><i>01</i><span><b>CHAPTER 01</b><small>怠惰の街 スリープ・ベッド（準備中）</small></span></div>
<button class="an-close" type="button" id="anClose">もどる</button></div>`;
      document.body.appendChild(a);
      a.querySelector("[data-ep=prologue]").addEventListener("click", () => window.playPrologue());
      a.querySelector("[data-ep=memsloth]").addEventListener("click", () => window.playMemSloth());
      a.querySelector("[data-ep=inmu]").addEventListener("click", () => window.playEquipInmu());
      a.querySelector("#anClose").addEventListener("click", () => { a.hidden = true; });
    }
    a.hidden = false;
  };
})();
