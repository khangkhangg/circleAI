// Tester D step 2: Work list with bugs, bug peek and page, board, notes templates.
const { test } = require('@playwright/test')
const { PID, B, rec, api, shot, go, mainText, shots3 } = require('./zz-uxD-lib')
const path = require('path'), os = require('os')
test.describe.configure({ mode: 'serial' })
test.setTimeout(1_200_000)
let o
test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: path.join(os.tmpdir(), 'circleai-pw', 'state.json') })
  o = await ctx.newPage()
})
const T = async (n) => console.log('TEXT', n, (await mainText(o)).slice(0, 1400))
test('work list, peek, page', async () => {
  await go(o, `/projects/${PID}/work`)
  await o.getByRole('button', { name: /No milestone/ }).first().click(); await o.waitForTimeout(1500)
  await shot(o, '20-work-bugs-1440'); await T('work-expanded')
  const row = o.locator('[role=row][data-task-id]', { hasText: 'Checkout button stays disabled' }).first()
  await row.click(); await o.waitForTimeout(2500)
  await shot(o, '21-bug-peek-1440'); await T('peek')
  const dlg = await o.evaluate(() => [...document.querySelectorAll('aside,[role=dialog],[data-panel]')].map((e) => [e.tagName, Math.round(e.getBoundingClientRect().width), (e.innerText || '').slice(0, 600)]))
  console.log('PANEL', JSON.stringify(dlg))
  await o.keyboard.press('Escape'); await o.waitForTimeout(800)
  // board
  await o.getByRole('button', { name: 'Board', exact: true }).click().catch(() => {}); await o.waitForTimeout(3000)
  await shot(o, '22-work-board-1440'); await T('board')
  await o.getByRole('button', { name: 'List', exact: true }).click().catch(() => {})
})
test('bug task page', async () => {
  const lst = (await api(o, 'GET', `${B}/tasks?project_id=${PID}&limit=100`)).json.items
  const bug = lst.find((t) => /Checkout button/.test(t.title))
  await go(o, `/work/${PID}/${bug.id}`)
  await T('bug-page-try1')
  await shot(o, '23-bug-page-1440')
  console.log('URL', o.url())
})
test('notes templates', async () => {
  await go(o, `/projects/${PID}/notes`)
  await o.getByRole('button', { name: /New from template/ }).first().click(); await o.waitForTimeout(2000)
  await shot(o, '24-notes-template-menu-1440'); await T('template-menu')
  const dlgs = await o.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=menu],[role=listbox]')].map((e) => (e.innerText || '').replace(/\s+/g, ' ').slice(0, 800)))
  console.log('DLG', JSON.stringify(dlgs))
})
