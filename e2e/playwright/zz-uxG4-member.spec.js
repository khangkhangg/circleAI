const { test, go } = require('./helpers')
const fs = require('fs')
const PID = '01a2ac29-af2c-7370-9dc7-7235ae8b5e04'
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxG'
test('uxG4 member', async ({ browser }) => {
  test.setTimeout(400000)
  const acc = JSON.parse(process.env.CIRCLEAI_ACCOUNTS || '{}').member1
  const page = await (await browser.newContext({ storageState: { cookies: [], origins: [] }, baseURL: 'http://localhost:5275', viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto('/login', { timeout: 120000 })
  await page.getByLabel('Email').fill(acc.email)
  await page.getByLabel('Password', { exact: true }).fill(acc.password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 120000 })
  const out = {}
  await go(page, `/projects/${PID}/work`)
  await page.getByText('No milestone', { exact: true }).first().click().catch(() => {})
  await page.getByText('UX test 2026-12-25 panels task A', { exact: true }).first().click()
  await page.locator('section[aria-label=Task]').waitFor({ timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${OUT}/pw-member1-task-peek-1440.png` })
  out.peek = await page.evaluate(() => { const s = document.querySelector('section[aria-label=Task]'); return s && { disabled: [...s.querySelectorAll('button')].filter((b) => b.disabled).map((b) => b.getAttribute('aria-label') || b.innerText.slice(0, 16)), props: [...s.querySelectorAll('button[aria-label]')].slice(0, 12).map((b) => b.getAttribute('aria-label')) } })
  await page.getByRole('button', { name: 'More', exact: true }).first().click().catch(() => {})
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/pw-member1-more-menu-1440.png` })
  out.menu = await page.evaluate(() => [...document.querySelectorAll('[role=menu] [role=menuitem]')].map((i) => i.innerText.slice(0, 30)))
  // assigned to member1: does it show in My tasks and Inbox Assigned
  await page.keyboard.press('Escape')
  await go(page, '/inbox')
  await page.getByRole('tab', { name: /Assigned/ }).click().catch(() => {})
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${OUT}/pw-member1-inbox-assigned-1440.png` })
  out.assigned = await page.evaluate(() => (document.querySelector('main')?.innerText || '').split('\n').filter((l) => /panels task A/.test(l)).slice(0, 3))
  fs.writeFileSync((process.env.TEMP || '.') + '/uxG4-results.json', JSON.stringify(out, null, 1))
})
