// Neo canvas check 23 Dec: live Quality screens + board pictures, saved to shots-pi/2026-12-23-canvas-check
const fs = require('fs'); const path = require('path');
const { test, signInAs } = require('./helpers');
const out = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-canvas-check');
const PID = '01a2a2ac-0221-7886-989b-d507d59ac0cc', BUG = '01a2a2ac-f629-7bec-9015-22d1d7659939';
const BASE = 'http://localhost:5275';
const boards = fs.readdirSync(path.resolve(__dirname, '../../design-debate/project')).filter((f) => /^Quality-.*\.dc\.html$/.test(f));
test.setTimeout(900000);
test.skip('boards', async ({ browser }) => {
  for (const f of boards) {
    const w = /-390\./.test(f) ? 390 : 1440;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
    await p.goto('file:///' + path.resolve(__dirname, '../../design-debate/project', f).replace(/\\/g, '/'));
    await p.waitForTimeout(1200);
    const n = f.replace('.dc.html', '');
    await p.screenshot({ path: path.join(out, `board-${n}.png`), fullPage: true });
    fs.writeFileSync(path.join(out, `board-${n}.txt`), await p.evaluate(() => document.body.innerText));
    await ctx.close();
  }
});
test('live', async ({ browser }) => {
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
    
    const shots = { bug: `/work/${PID}/${BUG}`, board: `/projects/${PID}/work?view=board`, matrix: '/docs/01a2a2ad-de79-7bbd-a8f3-e2f28cb5a8df', risks: '/docs/01a2a2af-8c80-7273-9711-2fd85ca0bce9' };
    for (const [k, u] of Object.entries(shots)) {
      await p.goto(BASE + u, { timeout: 120000 }); await p.waitForTimeout(k === 'home' || k === 'release' ? 14000 : 4000);
      const sh = await p.evaluate(() => Math.max(...[...document.querySelectorAll('main, div')].map((e) => (e.scrollHeight > e.clientHeight + 5 && getComputedStyle(e).overflowY !== 'visible' ? e.scrollHeight : 0)), 0));
      if (sh > 900) { await p.setViewportSize({ width: w, height: Math.min(sh + 20, 3200) }); await p.waitForTimeout(1500); }
      await p.screenshot({ path: path.join(out, `live-${k}-${w}.png`) }); await p.setViewportSize({ width: w, height: 900 });
      fs.writeFileSync(path.join(out, `live-${k}-${w}.txt`), await p.evaluate(() => document.body.innerText));
    }
    await ctx.close();
  }
});
