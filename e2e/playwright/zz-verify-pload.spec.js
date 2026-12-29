// Projects page load timing on build c1ec9f7. Read only. Run: sh e2e/playwright/run.sh owner zz-verify-pload
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify2');
fs.mkdirSync(OUT, { recursive: true });
test('projects load c1ec9f7', async ({ page }) => {
  test.setTimeout(600000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  for (const run of ['first-hard', 'second']) {
    const t0 = Date.now(); let done = null;
    await page.goto(BASE + '/projects', { timeout: 120000, waitUntil: 'commit' });
    for (let i = 0; i < 480; i++) { const n = await page.evaluate(() => (/Showing \d+ of \d+ projects/.test(document.body.innerText) ? 4 : 0)).catch(() => 0); if (n > 3) { done = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(250); }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `02-projects-${run}.png`) });
    console.log('C1EB', run, 'rows seen after', done, 's', JSON.stringify(await page.evaluate(() => document.body.innerText.slice(0, 400).replace(/\n+/g, ' | '))));
    await page.waitForTimeout(3000);
  }
});
