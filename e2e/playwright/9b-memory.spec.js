const { test, expect, go, shared } = require('./helpers')

const stamp = Date.now().toString().slice(-6)
const project = (page = '') => `/projects/${shared().project}/${page}`

test('project memory with no model: what it covers, its sources and what is left out', async ({ page }) => {
  await go(page, project('memory'))
  await expect(page.getByText('No model is set.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Search covers' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Left out' })).toBeVisible()
  await page.getByRole('switch', { name: 'Hide my private items' }).click()
  await expect(page.getByRole('switch', { name: 'Hide my private items' })).toBeChecked()
  await page.getByRole('button', { name: /^Decisions/ }).click()
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible()
  await page.getByRole('link', { name: 'Open', exact: true }).first().click()
  await expect(page).not.toHaveURL(/\/memory$/)
})

test('Ask with no model: no question box, and nothing is sent', async ({ page }) => {
  const sent = []
  page.on('request', (r) => { if (r.method() !== 'GET' && /\/asks/.test(r.url())) sent.push(r.method()) })
  await go(page, project('ask'))
  await expect(page.getByText('No model is set.')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Ask about this project' })).toHaveCount(0)
  await go(page, project('home'))
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox', { name: 'Search' }).fill('PW test what was decided?')
  // without a model the palette leaves out "Ask:", or the typed words would be lost
  await expect(page.getByRole('option', { name: /^New task / })).toBeVisible()
  await expect(page.getByRole('option', { name: /^Ask: / })).toHaveCount(0)
  expect(sent).toEqual([])
})

test('Vietnamese search finds "Đặt lịch" in tasks and project memory, in either case', async ({ page }) => {
  const task = `PW test Đặt lịch khám ${stamp}`
  const decision = `PW test Đặt lịch online ${stamp}`
  await go(page, project('work'))
  await page.getByRole('button', { name: 'New task', exact: true }).last().click()
  await page.getByRole('textbox', { name: 'New task' }).fill(task)
  await page.getByRole('textbox', { name: 'New task' }).press('Enter')
  await expect(page.getByRole('table', { name: 'Work' }).getByText(task)).toBeVisible()
  await go(page, project('decisions'))
  await page.getByRole('button', { name: 'Add decision' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Decision', { exact: true }).fill(decision)
  await dialog.getByRole('button', { name: 'Add decision' }).click()
  await expect(page.getByRole('button', { name: decision })).toBeVisible()
  await page.keyboard.press('Control+k')
  const search = page.getByRole('combobox', { name: 'Search' })
  for (const words of ['Đặt lịch', 'đặt LỊCH']) {
    await search.fill('')
    await search.fill(words)
    await expect.soft(page.getByRole('option', { name: new RegExp(task) }), `task for ${words}`).toBeVisible({ timeout: 30_000 })
    await expect.soft(page.getByRole('option', { name: new RegExp(decision) }), `decision for ${words}`).toBeVisible({ timeout: 30_000 })
  }
})

test('a second PRD edit made while the first is saving is kept', async ({ page }) => {
  const name = `PW test quick prd ${stamp}`
  await go(page, project('work'))
  await page.getByRole('button', { name: 'New feature', exact: true }).last().click()
  await page.getByRole('textbox', { name: 'New feature' }).fill(name)
  await page.getByRole('textbox', { name: 'New feature' }).press('Enter')
  await page.getByRole('table', { name: 'Work' }).getByText(name).click()
  await expect(page).toHaveURL(/task=/)
  await go(page, `/work/${shared().project}/${new URL(page.url()).searchParams.get('task')}`)
  const statuses = []
  page.on('response', (r) => { if (r.request().method() === 'PATCH' && r.url().includes('/tasks/')) statuses.push(r.status()) })
  // the first save is held back, so the second edit is surely made before it finishes
  let held = false
  await page.route('**/tasks/**', async (route) => {
    if (route.request().method() === 'PATCH' && !held) {
      held = true
      await new Promise((done) => setTimeout(done, 8000))
    }
    await route.continue()
  })
  const box = page.getByRole('textbox', { name: 'Product requirements' })
  await box.fill('PW test first edit')
  await box.blur()
  await page.getByText('PW test first edit').click()
  await box.fill('PW test second edit')
  await box.blur()
  expect(statuses, 'the first save is still running').toEqual([])
  await expect.poll(() => statuses.length, { timeout: 120_000 }).toBe(2)
  expect(statuses.every((status) => status < 400), `save answers ${statuses}`).toBe(true)
  await page.reload()
  await expect(page.getByText('PW test second edit')).toBeVisible()
})

test('the New project page logs no failed request', async ({ page }) => {
  const failed = []
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/, 'ID')}`) })
  await go(page, '/projects/new')
  expect(failed).toEqual([])
})
