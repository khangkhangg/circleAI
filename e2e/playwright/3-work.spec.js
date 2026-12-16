const { test, expect, go, shared, share } = require('./helpers')

test.describe.configure({ mode: 'serial' })
const reveal = async (page) => {
  const g = page.getByRole('table', { name: 'Work' }).getByRole('button', { name: /No milestone/ }).first()
  if ((await g.count()) && (await g.getAttribute('aria-expanded')) === 'false') await g.click()
}
const work = (query = '') => `/projects/${shared().project}/work${query}`

test('create a task and a feature', async ({ page }) => {
  await go(page, work())
  for (const [button, title] of [['New task', 'PW test task'], ['New feature', 'PW test feature']]) {
    await page.getByRole('button', { name: button, exact: true }).last().click()
    const field = page.getByRole('textbox', { name: button })
    await field.fill(title)
    await field.press('Enter')
    await reveal(page)
    await expect(page.getByRole('table', { name: 'Work' }).getByText(title).first()).toBeVisible()
  }
  await page.reload()
    await reveal(page)
  await expect(page.getByText('PW test task').first()).toBeVisible()
  await expect(page.getByText('PW test feature').first()).toBeVisible()
  await page.getByText('PW test task').first().click()
  await expect(page).toHaveURL(/task=/)
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible()
})

test('board and timeline', async ({ page }) => {
  await go(page, work())
  await page.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Board' }).click()
  await expect(page).toHaveURL(/view=board/)
  await expect(page.getByRole('region', { name: /tasks?$/ }).first()).toBeVisible()
  await expect(page.getByText('PW test task').first()).toBeVisible()
  await page.getByRole('group', { name: 'View' }).getByRole('button', { name: 'Timeline' }).click()
  await expect(page).toHaveURL(/view=timeline/)
  const zoom = page.getByRole('group', { name: 'Zoom' }).getByRole('button')
  for (let i = 0; i < await zoom.count(); i++) await zoom.nth(i).click()
})
