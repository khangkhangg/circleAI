const { test, signInAs } = require('./helpers')
test.use({ storageState: { cookies: [], origins: [] } })
test('build', async ({ page }) => {
  await signInAs(page, 'owner')
  await page.goto('http://localhost:5275/settings', { waitUntil: 'load' })
  await page.waitForTimeout(3000)
  console.log('FOOTER', (await page.locator('body').innerText()).match(/CircleAI v[^\n]*/g))
  console.log('BUNDLE', await page.evaluate(() => [...document.scripts].map(s => s.src).filter(Boolean).join(' ')))
})
