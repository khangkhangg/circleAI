// Rows 46, 47, 48, 50 and 51 of docs/build/UI-TEST.md
const { test, expect, go, shared } = require('./helpers')

const stamp = Date.now().toString().slice(-6)
const work = () => `/projects/${shared().project}/work`
const workTable = (page) => page.getByRole('table', { name: 'Work' })

async function add(page, button, name) {
  await page.getByRole('button', { name: button, exact: true }).last().click()
  await page.getByRole('textbox', { name: button }).fill(name)
  await page.getByRole('textbox', { name: button }).press('Enter')
  await expect(workTable(page).getByText(name)).toBeVisible()
}

test('rows 46 and 51: the link picker opens again, and activity uses the same task number', async ({ page }) => {
  const [first, second] = [`PW test pick a ${stamp}`, `PW test pick b ${stamp}`]
  await go(page, work())
  await add(page, 'New task', first)
  await add(page, 'New task', second)
  await workTable(page).getByText(first).click()
  const link = page.getByRole('button', { name: 'Add link' })
  const picker = page.getByRole('dialog').filter({ has: page.getByPlaceholder('Search tasks') })
  await link.first().click()
  await expect(picker).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(picker).toBeHidden()
  await link.first().click()
  await expect(picker, 'picker after Escape').toBeVisible({ timeout: 15_000 })
  await picker.getByPlaceholder('Search tasks').fill(second)
  const option = picker.getByRole('option', { name: new RegExp(second) })
  const number = (await option.innerText()).match(/[A-Z0-9]+-[A-Z0-9]+/)?.[0]
  await option.click()
  await expect(page.getByRole('button', { name: `Remove link to ${second}` })).toBeVisible()
  await link.last().click()
  await expect(picker, 'picker after picking a task').toBeVisible({ timeout: 15_000 })
  await page.keyboard.press('Escape')
  await page.reload()
  expect(number, 'task number in the picker').toBeTruthy()
  const activity = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Comments and activity' }) }).last()
  await expect(activity).toContainText(new RegExp(`${number}|${second}`), { timeout: 30_000 })
})

test('rows 47 and 48: a PRD gets a hint, draws its heading and can be edited again', async ({ page }) => {
  const name = `PW test prd ${stamp}`
  await go(page, work())
  await add(page, 'New feature', name)
  await workTable(page).getByText(name).click()
  await expect(page).toHaveURL(/task=/)
  await go(page, `/work/${shared().project}/${new URL(page.url()).searchParams.get('task')}`)
  const box = page.getByRole('textbox', { name: 'Product requirements' })
  await expect(box).toHaveAttribute('placeholder', /Requirements/)
  // wait for each save: an edit made while one is still running is refused with a 409
  const patch = () => page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes('/tasks/'))
  const first = patch()
  await box.fill('## Goal\nPW test plain line')
  await box.blur()
  expect((await first).status(), 'saving the PRD').toBeLessThan(400)
  await expect(page.getByRole('heading', { name: 'Goal', exact: true })).toBeVisible()
  await expect(page.getByText('## Goal')).toHaveCount(0)
  await expect(page.getByText(/list them under a .Requirements. heading/)).toBeVisible()
  await page.getByText('PW test plain line').click()
  await expect(box).toBeVisible({ timeout: 15_000 })
  await box.fill('## Goal\nPW test changed line')
  const saved = patch()
  await box.blur()
  expect((await saved).status(), 'saving the edit').toBeLessThan(400)
  await expect(page.getByText('PW test changed line')).toBeVisible()
  await page.reload()
  await expect(page.getByText('PW test changed line')).toBeVisible()
  await page.getByRole('button', { name: 'Edit', exact: true }).click()
  await expect(box).toBeVisible()
})

test('row 50: Home and the project panel give each milestone one state (reads only)', async ({ page }) => {
  await go(page, '/projects')
  await go(page, await page.getByRole('link', { name: 'Meridian patient portal', exact: true }).getAttribute('href'))
  const region = page.getByRole('region', { name: 'Milestones' })
  const done = region.getByRole('button', { name: /^Done \d/ })
  if (await done.count()) await done.click()
  const rows = (await region.getByRole('button').allInnerTexts()).map((text) => text.split('\n').map((part) => part.trim()).filter(Boolean))
  await page.getByRole('button', { name: 'Details', exact: true }).click()
  const panel = page.getByRole('button', { name: 'Close panel' }).locator('xpath=ancestor::*[.//h2][1]')
  await expect(panel).toContainText(/ \d+ of \d+, /)
  const text = await panel.innerText()
  const lines = [...text.matchAll(/^.*?([^\n\t]+), (\d+) of (\d+), ([^\n]+)$/gm)]
  expect(lines.length, 'milestones in the panel').toBeGreaterThan(0)
  const plain = (state) => state.toLowerCase().replace(/[^a-z]/g, '')
  const differ = []
  for (const [, name, , , state] of lines) {
    const row = rows.find((parts) => parts[0] === name.trim())
    expect(row, `${name.trim()} on Home`).toBeTruthy()
    if (plain(row.at(-1)) !== plain(state)) differ.push(`${name.trim()}: Home "${row.at(-1)}", panel "${state}"`)
  }
  console.log('row 50 milestones compared:', lines.length, lines.map((l) => l[4]).join(', '))
  expect(differ).toEqual([])
})
