const { test, signIn, go } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
const res = {};
test('uxH del', async ({ page }) => {
  test.setTimeout(900000);
  const shot = async (n) => { await page.waitForTimeout(1200); await page.screenshot({ path: `${OUT}/pw-del-${n}.png` }); };
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  const kr = page.getByRole('button', { name: /^More for UX test 2026-12-25 planning KR typed/ }).first();
  await kr.click({ force: true }); await page.getByRole('menuitem', { name: 'Delete key result' }).or(page.getByText('Delete key result').last()).first().click();
  await shot('1-kr-deleted'); res.toast = await page.evaluate(() => [...document.querySelectorAll('[role=status],[data-sonner-toast],[role=alert]')].map(e => e.innerText.slice(0, 80)));
  res.confirmDialog = await page.evaluate(() => !!document.querySelector('[role=alertdialog],[role=dialog]'));
  const undo = page.getByRole('button', { name: 'Undo' }).first();
  res.undoCount = await undo.count();
  if (res.undoCount) { await undo.click(); await shot('2-kr-undone'); res.krBack = await page.getByText('UX test 2026-12-25 planning KR typed').count(); }
  // now delete for real: KR then objective
  await page.getByRole('button', { name: /^More for UX test 2026-12-25 planning KR typed/ }).first().click({ force: true }).catch(() => {});
  await page.getByText('Delete key result').last().click().catch(() => {});
  await page.waitForTimeout(8000);
  await page.getByRole('button', { name: /^More for UX test 2026-12-25 planning obj/ }).first().click({ force: true }).catch(() => {});
  await page.getByText('Delete objective').last().click().catch(() => {});
  await shot('3-obj-deleted'); res.toast2 = await page.evaluate(() => [...document.querySelectorAll('[role=status],[data-sonner-toast],[role=alert],[role=alertdialog]')].map(e => e.innerText.slice(0, 120)));
  await page.waitForTimeout(8000); await go(page, '/objectives'); await page.waitForTimeout(3000);
  res.objLeft = await page.getByText('UX test 2026-12-25 planning obj').count();
  fs.writeFileSync(process.env.TEMP + '/uxH7.json', JSON.stringify(res, null, 1));
});
