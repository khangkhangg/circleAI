const { test, expect, go, shared, share } = require('./helpers')

test('home and scope', async ({ page }) => {
  const line = `PW test scope line ${Date.now()}` // a repeated title answers 409, the page says 'This line is already in the scope list'
  await go(page, `/projects/${shared().project}/home`)
  await expect(page.getByRole('region', { name: 'Status' })).toContainText(/tasks done/)
  await expect(page.getByRole('region', { name: 'Milestones' })).toBeVisible()
  const scope = page.getByRole('region', { name: 'Scope' })
  await scope.getByRole('button', { name: 'Add line' }).first().click()
  await scope.getByRole('textbox', { name: 'Add line' }).fill(line)
  await scope.getByRole('textbox', { name: 'Add line' }).press('Enter')
  await scope.getByRole('button', { name: line }).first().click()
  await page.getByRole('button', { name: 'Move out of scope' }).click()
  await page.getByLabel('Why is it moving?').fill('PW test move')
  await page.getByRole('button', { name: 'Move out of scope' }).click()
  await expect(page.getByText(/^Out of scope/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Close panel' }).click()
  await expect(scope).toContainText('moved out of scope')
})

test('objectives', async ({ page }) => {
  const name = `PW test objective ${Date.now()}`
  await go(page, '/objectives')
  await page.getByRole('button', { name: 'New objective' }).first().click()
  await page.getByRole('textbox', { name: 'Objective name' }).fill(name)
  await page.getByRole('textbox', { name: 'Objective name' }).press('Enter')
  const section = page.getByRole('region', { name })
  await expect(section).toBeVisible()
  await section.getByRole('button', { name: 'Hire', exact: true }).click()
  await expect(section).toContainText(/of \d+ (on track|achieved)/)
  share({ objective: name })
})

test('a second key result can be added to an objective', async ({ page }) => {
  await go(page, '/objectives')
  const section = page.getByRole('region', { name: shared().objective })
  const rows = section.getByText(/of \d+ (on track|achieved)/)
  const before = Number((await rows.innerText()).match(/of (\d+)/)[1])
  await section.getByRole('button', { name: `Add to ${shared().objective}` }).click({ timeout: 10_000 })
  await expect(section).toContainText(`of ${before + 1} `)
})

test('portfolio', async ({ page }) => {
  await go(page, '/projects')
  await page.getByRole('button', { name: shared().projectName, exact: true }).click()
  await expect(page.getByRole('button', { name: /Close/ }).first()).toBeVisible()
})

test('templates', async ({ page }) => {
  await go(page, '/settings/templates')
  await expect(page.getByRole('heading', { name: 'Templates' }).last()).toBeVisible()
  const first = page.locator('section[aria-label="Project presets"] > button').first()
  await first.click()
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible()
  await page.getByRole('button', { name: 'Close panel' }).click()
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeHidden()
})

test('privacy page', async ({ page }) => {
  await go(page, '/settings/privacy')
  await expect(page.getByRole('heading', { name: 'Privacy and data' }).last()).toBeVisible()
  await expect(page.getByRole('table', { name: 'Where your data goes' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export all data' })).toBeEnabled()
  await page.getByRole('button', { name: 'See all' }).click()
  await expect(page.getByRole('table', { name: 'Audit log' }).getByRole('row').nth(1)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download CSV' })).toBeVisible()
})
