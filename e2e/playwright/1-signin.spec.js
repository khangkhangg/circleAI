const { test, expect, signIn } = require('./helpers')

test.use({ storageState: { cookies: [], origins: [] } })

test('sign in', async ({ page }) => {
  await signIn(page)
  await expect(page.getByRole('navigation').first()).toBeVisible()
})
