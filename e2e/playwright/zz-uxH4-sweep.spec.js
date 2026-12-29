const { test, signIn, go } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
const PID = '01a2ac29-af2c-7370-9dc7-7235ae8b5e04';
const pages = [['align', '/alignment'], ['myokrs', '/my-okrs'], ['checkin', '/check-in'], ['projects', '/projects'], ['decisions', '/decisions'], ['roadmap', `/projects/${PID}/roadmap`], ['pdecisions', `/projects/${PID}/decisions`], ['release', `/projects/${PID}/release`], ['timeline', `/projects/${PID}/work?view=timeline`], ['objectives', '/objectives']];
test('uxH sweep', async ({ page }) => {
  test.setTimeout(1500000);
  const res = {};
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  for (const w of [1440, 1024, 390]) {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : w === 1024 ? 768 : 900 });
    for (const [n, u] of pages) {
      await go(page, u).catch(() => {}); await page.waitForTimeout(3500);
      await page.screenshot({ path: `${OUT}/pw-${n}-${w}.png` });
      res[n + w] = await page.evaluate(() => { const m = document.querySelector('main'); return { sw: m && [m.scrollWidth, m.clientWidth], doc: [document.documentElement.scrollWidth, innerWidth], text: (m ? m.innerText : '').replace(/\n+/g, ' | ').slice(0, 260) }; });
    }
  }
  fs.writeFileSync(process.env.TEMP + '/uxH4.json', JSON.stringify(res, null, 1));
});
