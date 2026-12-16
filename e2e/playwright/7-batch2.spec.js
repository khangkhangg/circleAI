const { test, expect, go, shared } = require('./helpers')

const stamp = Date.now().toString().slice(-6)
const project = (page = '') => `/projects/${shared().project}/${page}`
const decision = `PW test decision ${stamp}`

test('no content security policy errors, with a drop-down open', async ({ page }) => {
  const refused = []
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) refused.push(`${new URL(page.url()).pathname}: ${m.text().replace(/data:font\S+/, 'data:font...').slice(0, 120)}`) })
  for (const url of [project('home'), '/notes/upload', '/objectives', '/projects/new']) {
    await go(page, url)
    const list = page.getByRole('combobox').first()
    if (await list.count()) { await list.click(); await page.waitForTimeout(1000); await page.keyboard.press('Escape') }
  }
  expect([...new Set(refused)]).toEqual([])
})

test('the quote on a note plays the recording', async ({ page }) => {
  await go(page, shared().note)
  const audio = page.waitForRequest((r) => r.url().endsWith('/audio'), { timeout: 20_000 })
  await page.getByRole('button', { name: /\d\d:\d\d: / }).first().click()
  await audio
})

test('scope page', async ({ page }) => {
  await go(page, project('scope'))
  const scope = page.getByRole('region', { name: 'Scope' })
  const title = `PW test scope page ${Date.now()}`
  await scope.getByRole('button', { name: /Add line/ }).first().click()
  await scope.getByRole('textbox', { name: 'Add line' }).fill(title)
  await page.keyboard.press('Enter')
  await scope.getByRole('button', { name: new RegExp(title) }).first().click()
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible()
})

test('context: add, edit and restore an entry', async ({ page }) => {
  await go(page, project('context'))
  await expect(page.getByRole('region', { name: 'Data rules' })).toBeVisible()
  await page.getByRole('button', { name: /Add context/ }).first().click()
  const dialog = page.getByRole('dialog')
  const entry = () => dialog.locator('.ProseMirror, textarea').first()
  await entry().click()
  await page.keyboard.type(`PW test rule ${stamp}`)
  await dialog.getByRole('button', { name: /^(Save|Add)$/ }).click()
  await expect(page.getByText(`PW test rule ${stamp}`).first()).toBeVisible()
  await page.waitForTimeout(2000)
  await page.getByText(`PW test rule ${stamp}`).first().click()
  await page.getByRole('button', { name: 'Edit', exact: true }).first().click({ timeout: 15000 })
  await entry().click()
  await page.keyboard.press('End')
  await page.keyboard.type(' changed')
  await dialog.getByRole('button', { name: /^(Done|Save)$/ }).click()
  await expect(page.getByText(`PW test rule ${stamp} changed`).first()).toBeVisible()
  await page.getByRole('button', { name: 'Restore' }).first().click()
  await expect(page.getByRole('button', { name: 'Restore' })).toHaveCount(2)
})

test('decisions: add one, add a follow-up task, see it in the workspace list', async ({ page }) => {
  await go(page, project('decisions'))
  await page.getByRole('button', { name: 'Add decision' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Decision', { exact: true }).fill(decision)
  await dialog.locator('.ProseMirror').first().click()
  await page.keyboard.type('PW test reason')
  if (await dialog.getByLabel('Based on').count()) await dialog.getByLabel('Based on').selectOption({ index: 1 })
  await dialog.getByRole('button', { name: 'Add decision' }).click()
  await page.getByRole('button', { name: decision }).click()
  await page.getByRole('button', { name: 'Add task' }).last().click()
  await page.getByRole('textbox', { name: 'Task title' }).fill(`PW test follow up ${stamp}`)
  await page.getByRole('textbox', { name: 'Task title' }).press('Enter')
  await expect(page.getByRole('link', { name: `PW test follow up ${stamp}` }).first()).toBeVisible()
  await go(page, '/decisions')
  await expect(page.getByRole('button', { name: decision })).toBeVisible()
  await go(page, project('context'))
})

const reveal = async (page) => {
  const g = page.getByRole('table', { name: 'Work' }).getByRole('button', { name: /No milestone/ }).first()
  if ((await g.count()) && (await g.getAttribute('aria-expanded')) === 'false') await g.click()
}

test('task links, a refused loop, and the roadmap', async ({ page }) => {
  const names = ['a', 'b', 'c'].map((n) => `PW test link ${n} ${stamp}`)
  await go(page, project('work'))
  for (const name of names) {
    await page.waitForTimeout(5000) // app fault at 732c51c: Enter before statuses load shows 'was not added'
    await page.getByRole('button', { name: 'New task', exact: true }).last().click()
    await page.getByRole('textbox', { name: 'New task' }).fill(name)
    await page.getByRole('textbox', { name: 'New task' }).press('Enter')
    await reveal(page)
    await expect(page.getByRole('table', { name: 'Work' }).getByText(name)).toBeVisible()
  }
  const blockedBy = async (task, other) => {
    await go(page, project('work'))
    await page.getByRole('table', { name: 'Work' }).getByText(task).click()
    await page.getByRole('button', { name: /Add (link|relation)/ }).first().click()
    if (!(await page.getByPlaceholder('Search tasks').isVisible({ timeout: 1500 }).catch(() => false))) await page.getByText('Blocked by', { exact: true }).last().click()
    const picker = page
    await picker.getByPlaceholder('Search tasks').fill(other)
    await picker.getByRole('option', { name: new RegExp(other) }).click()
  }
  for (const [task, other] of [[names[0], names[1]], [names[1], names[2]]]) {
    await blockedBy(task, other)
    await expect(page.getByRole('button', { name: `Remove link to ${other}` })).toBeVisible()
  }
  await blockedBy(names[2], names[0])
  await expect(page.getByText('Not linked. These tasks would wait on each other.')).toBeVisible()
  await go(page, project('roadmap'))
  const blocking = page.getByRole('region', { name: 'Blocking' })
  // the cells are task, then what it waits on
  await expect(blocking.getByRole('row', { name: new RegExp(`^${names[0]} ${names[1]} `) })).toBeVisible()
  await page.getByRole('switch').click()
  await expect(page.getByRole('switch')).toBeChecked()
  await expect(page.getByText(names[0]).first()).toBeVisible()
})

test('share a project, open the guest page signed out, then turn the link off', async ({ page, browser }) => {
  await go(page, project('home'))
  await page.getByRole('button', { name: 'Share', exact: true }).click()
  const dialog = page.getByRole('dialog')
  const guestName = `PW test guest ${stamp}`
  await dialog.getByLabel('Name', { exact: true }).fill(guestName)
  const boxes = dialog.getByRole('checkbox')
    const labelOf = (i) => boxes.nth(i).evaluate((el) => (el.closest('label') || el.parentElement).innerText.trim())
    const picked = await labelOf(1)
    const notPicked = await labelOf(2)
    await boxes.nth(1).click()
  await dialog.getByRole('button', { name: 'Create link' }).click()
  const url = await dialog.getByRole('textbox', { name: 'Guest link' }).inputValue()
  const outside = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const guest = await outside.newPage()
  const errors = []
  guest.on('console', (m) => { if (m.type() === 'error' && !/Loading the font 'data:/.test(m.text())) errors.push(m.text().slice(0, 200)) })
  try {
    await guest.goto(url)
    await expect(guest.getByRole('heading', { name: shared().projectName })).toBeVisible()
    await expect(guest.getByRole('region', { name: 'Tasks' })).toContainText(picked)
    await expect(guest.getByText(notPicked, { exact: true })).toHaveCount(0)
    await expect(guest.getByText(/Meridian|Verify test/)).toHaveCount(0)
    await expect(guest.getByRole('navigation')).toHaveCount(0)
    expect((await outside.request.get('/api/v1/auth/me')).status()).toBe(401)
    for (const width of [1024, 390]) {
      await guest.setViewportSize({ width, height: 900 })
      expect(await guest.evaluate(() => [...document.querySelectorAll('html, body, main')].some((el) => el.scrollWidth > el.clientWidth + 1)), `sideways scroll at ${width}`).toBe(false)
    }
    expect.soft(errors, 'guest page console errors').toEqual([])
  } finally {
    // the link gives access without sign-in, so it never outlives the test
    await dialog.locator('div').filter({ hasText: guestName }).getByRole('button', { name: 'Turn off link' }).last().click()
    await expect(dialog.getByText(guestName)).toHaveCount(0)
  }
  await guest.reload()
  await expect(guest.getByText('Cannot open this page')).toBeVisible()
  await outside.close()
})

test('invite dialog, without sending', async ({ page }) => {
  // the button is only on the Home of a project with no milestones, so this uses General and changes nothing
  await go(page, '/projects')
  await go(page, await page.getByRole('link', { name: 'General', exact: true }).getAttribute('href'))
  await page.getByRole('button', { name: 'Invite people' }).click()
  const dialog = page.getByRole('dialog')
  const send = dialog.getByRole('button', { name: 'Send invites' })
  await expect(send).toBeDisabled()
  await dialog.getByRole('textbox').fill('pw-test@example.com')
  await expect(send).toBeEnabled()
  await dialog.getByRole('textbox').fill(Array.from({ length: 21 }, (_, i) => `pw-test-${i}@example.com`).join('\n'))
  await expect(dialog.getByRole('alert')).toContainText('Remove 1')
  await expect(send).toBeDisabled()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toBeHidden()
})
