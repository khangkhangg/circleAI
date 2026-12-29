const { test, signIn, go } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
const N = 'UX test 2026-12-25 planning obj';
const res = {};
const sv = () => fs.writeFileSync(process.env.TEMP + '/uxH6.json', JSON.stringify(res, null, 1));
test('uxH own', async ({ page }) => {
  test.setTimeout(1500000);
  const shot = async (n) => { await page.waitForTimeout(2500); await page.screenshot({ path: `${OUT}/pw-own-${n}.png` }); };
  const t = async (n, f) => { try { await f(); } catch (e) { res[n] = 'ERR ' + String(e).slice(0, 140); } sv(); };
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  await t('create', async () => {
    await page.getByRole('button', { name: 'New objective' }).first().click();
    await page.getByLabel('Objective name').fill(N);
    await page.keyboard.press('Enter'); await shot('1-created');
  });
  await t('addkr', async () => {
    await page.getByRole('button', { name: /^Add to UX test 2026-12-25 planning/ }).first().click({ timeout: 20000 }); await shot('2-addkr');
    res.addkrText = await page.evaluate(() => document.activeElement.tagName + ':' + (document.activeElement.placeholder || document.activeElement.getAttribute('aria-label') || ''));
  });
  await t('typekr', async () => {
    await page.keyboard.type('UX test 2026-12-25 planning KR typed'); await page.keyboard.press('Enter'); await shot('3-krtyped');
  });
  await t('openkr', async () => {
    await page.locator('[data-objectives-main] button', { hasText: 'UX test 2026-12-25 planning KR typed' }).first().click({ timeout: 20000 }); await shot('4-krpanel');
    res.krText = await page.evaluate(() => { const h = [...document.querySelectorAll('h3,h2')].find(e => /Key result|Check/.test(e.innerText)); return document.body.innerText.slice(document.body.innerText.indexOf('Key result'), document.body.innerText.indexOf('Key result') + 800); });
  });
  await t('checkin', async () => {
    const ci = page.getByRole('button', { name: /Add check-in/ }).first();
    res.ciCount = await ci.count();
    await page.screenshot({ path: `${OUT}/pw-own-5-before-checkin.png` });
  });
  await t('esc', async () => { await page.keyboard.press('Escape'); await shot('6-after-esc'); });
  await t('moremenu-delete', async () => {
    await page.getByRole('button', { name: /^More for UX test 2026-12-25 planning KR typed/ }).first().click({ timeout: 20000, force: true }); await shot('7-kr-more');
  });
});
