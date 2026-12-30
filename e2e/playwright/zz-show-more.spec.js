// Read-only: click Show more on /projects and measure. Run: ONLY=sm sh e2e/playwright/run.sh owner zz-show-more
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const only = process.env.ONLY;
for (const w of [1440, 390]) test('sm ' + w, async ({ page }) => {
  if (only && only !== 'sm') test.skip();
  test.setTimeout(120_000);
  await page.setViewportSize({ width: w, height: 900 });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/projects', { timeout: 120000 });
  const btn = page.getByRole('button', { name: 'Show more', exact: true });
  await btn.waitFor({ timeout: 60000 });
  const rows = () => page.locator('[data-project-row]').count();
  const line = () => page.getByText(/Showing \d+ of \d+ projects/).last().innerText();
  const calls = [], errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 150)));
  page.on('requestfinished', async (r) => { if (/\/ai\//.test(r.url())) { const s = await r.response(); calls.push(`${s.status()} ${r.url().replace(/.*\/ai\//, '/ai/').slice(0, 90)} ${Math.round(r.timing().responseEnd)}ms`); } });
  const before = { rows: await rows(), line: await line(), scroll: await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map((e) => e.scrollTop)) };
  await btn.scrollIntoViewIfNeeded();
  const y0 = await btn.boundingBox();
  const t0 = Date.now();
  await btn.click();
  const sync = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Show more/.test(x.textContent)); return b ? { disabled: b.disabled, text: b.textContent } : 'gone'; });
  let tRow = null, tLine = null;
  while (Date.now() - t0 < 30000 && (!tRow || !tLine)) {
    if (!tRow && (await rows()) > before.rows) tRow = Date.now() - t0;
    if (!tLine && (await line()) !== before.line) tLine = Date.now() - t0;
    await page.waitForTimeout(50);
  }
  const after = { rows: await rows(), line: await line(), scroll: await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map((e) => e.scrollTop)) };
  const y1 = await page.getByRole('button', { name: 'Show more', exact: true }).boundingBox().catch(() => null);
  console.log('SM', w, JSON.stringify({ before, after, tRow, tLine, sync, btnY: [y0 && y0.y, y1 && y1.y], calls, errs }));
});
