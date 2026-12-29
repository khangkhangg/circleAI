// UX test A: seeds "UX test 2026-12-23 Aurora launch" through the real quick-add rows, timing each add. Safe to rerun.
const { test, expect } = require('./helpers')
const path = require('path'), os = require('os')
const url = 'http://localhost:5275/projects/01a2a38d-50ff-7bf7-b540-2ef34750e75b/work'
const plan = {
  Plan: ['Set up crash reporting'],
  Build: ['Build sign-in and onboarding flow', 'Integrate push notifications for reminders', 'Implement offline appointment cache', 'Fix login timeout on slow networks', 'Localize app strings into Vietnamese'],
  Release: ['Submit to App Store review', 'Submit to Google Play review', 'Publish release notes and help-centre article', 'Brief support team on launch FAQs'],
}
test('seed tasks', async ({ page }) => {
  test.setTimeout(900_000)
  await page.goto(url, { timeout: 120_000 })
  await expect(page.getByRole('heading', { name: 'Work', level: 1 })).toBeVisible({ timeout: 120_000 })
  await page.waitForTimeout(3000)
  const times = []
  let reopened = 0
  for (const [ms, titles] of Object.entries(plan)) {
    for (const t of titles) {
      if (await page.getByRole('button', { name: t, exact: true }).count()) { times.push(`${t}: already there`); continue }
      const box = page.getByRole('textbox', { name: 'New task' })
      const t0 = Date.now()
      if (!(await box.isVisible())) { reopened++; await page.getByRole('button', { name: 'Add to ' + ms, exact: true }).click() }
      await box.fill(t)
      await box.press('Enter')
      const t1 = Date.now()
      await expect(page.getByRole('button', { name: t, exact: true }).first()).toBeVisible({ timeout: 120_000 })
      times.push(`${t}: row visible ${Date.now() - t1} ms after Enter (${Date.now() - t0} total)`)
    }
    await page.keyboard.press('Escape')
  }
  console.log('QUICK ADD ROW REOPENED ' + reopened + ' times')
  console.log('ADD TIMES\n' + times.join('\n'))
  await page.screenshot({ path: path.join(os.tmpdir(), 'circleai-pw', 'uxA-seed-work-1440.png'), fullPage: true })
})
