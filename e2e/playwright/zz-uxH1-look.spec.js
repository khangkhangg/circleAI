// UX test H planning panels: first look, read only.
const { test, signIn } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
test('uxH look', async ({ page }) => {
  test.setTimeout(600000);
  await page.goto('/login', { timeout: 120000 });
  await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const res = {};
  await page.goto('/settings'); await page.waitForTimeout(3000);
  res.settings = (await page.locator('body').innerText()).match(/[0-9a-f]{7}/g)?.slice(0, 5);
  for (const [n, u] of [['objectives', '/objectives'], ['alignment', '/alignment'], ['myokrs', '/my-okrs'], ['checkin', '/check-in'], ['projects', '/projects'], ['decisions', '/decisions']]) {
    await page.goto(u); await page.waitForTimeout(4000);
    await page.screenshot({ path: `${OUT}/pw-${n}-1440.png` });
    res[n] = { url: page.url(), text: (await page.locator('main').innerText().catch(() => '')).slice(0, 700), btn: await page.locator('main button, main a').evaluateAll(l => l.slice(0, 40).map(e => (e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 30))) };
  }
  fs.writeFileSync(process.env.TEMP + '/uxH1.json', JSON.stringify(res, null, 1));
});
