// Tester D step 6: Release page pictures at 3 widths, ticks with Undo, signers, sign-off, no-go.
const { test } = require('@playwright/test')
const { PID, B, rec, api, shot, go, mainText, shots3 } = require('./zz-uxD-lib')
const path = require('path'), os = require('os')
test.setTimeout(1_200_000)
test('release interactions', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: path.join(os.tmpdir(), 'circleai-pw', 'state.json') })
  const o = await ctx.newPage(); await go(o, `/projects/${PID}/release`)
  await shots3(o, '60-release-red')
  const toasts = async () => (await o.locator('[role=alert], [data-sonner-toast], [role=status]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
  // tick with undo
  const mark = o.getByRole('button', { name: 'Mark done' }).first()
  await mark.click(); await o.waitForTimeout(1200)
  const t1 = await toasts(); console.log('TOAST1', JSON.stringify(t1)); await shot(o, '61-release-ticked-1440')
  console.log('TEXT-after-tick', (await mainText(o)).slice(500, 1300))
  const und = o.getByRole('button', { name: 'Undo' }).first()
  console.log('UNDO count', await und.count())
  if (await und.count()) { await und.click(); await o.waitForTimeout(1500); console.log('TEXT-after-undo', (await mainText(o)).slice(500, 1300)) }
  // keyboard: Tab to Mark done, Space
  // signers
  await o.getByRole('button', { name: 'Required signers' }).click(); await o.waitForTimeout(1200)
  await shot(o, '62-release-signers-1440'); console.log('SIGNERS', JSON.stringify((await o.locator('[role=dialog],[role=menu],[role=listbox],[role=group]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').slice(0, 500))))
  await o.keyboard.press('Escape'); await o.waitForTimeout(500)
  // sign off
  await o.getByRole('button', { name: 'Sign off' }).first().click(); await o.waitForTimeout(2500)
  await shot(o, '63-release-signoff-1440'); console.log('TOAST2', JSON.stringify(await toasts())); console.log('TEXT-signoff', (await mainText(o)).slice(0, 2400))
})
