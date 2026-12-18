const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8771/battle.html#spec'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const ab = IDS.map(id => `${CH[id].name}のability。${CH[id].ab.t}`);
    const sk = IDS.flatMap(id => CH[id].sk.filter(d => d.c !== "auto").map(d => `${CH[id].name}のskill（${d.c === 0 || d.c ? "◆" + d.c : ""}）。${d.t}`));
    return { ability: ab, skill: sk };
  });
  require('fs').writeFileSync(process.argv[2], JSON.stringify(r));
  await b.close();
})();
