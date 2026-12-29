const { test, signIn, go } = require('./helpers');
test('uxH clean', async ({ page }) => {
  test.setTimeout(600000);
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await go(page, '/objectives'); await page.waitForTimeout(3000);
  await page.getByRole('button', { name: /^More for UX test 2026-12-25 planning KR typed/ }).first().click({ force: true });
  await page.waitForTimeout(800); await page.getByText('Delete key result').last().click(); await page.waitForTimeout(10000);
  await go(page, '/objectives'); await page.waitForTimeout(3000);
  await page.getByRole('button', { name: /^More for UX test 2026-12-25 planning obj/ }).first().click({ force: true });
  await page.waitForTimeout(800); await page.getByText('Delete objective').last().click(); await page.waitForTimeout(10000);
  await go(page, '/objectives'); await page.waitForTimeout(3000);
  console.log('LEFT', await page.getByText('UX test 2026-12-25 planning').count());
});
