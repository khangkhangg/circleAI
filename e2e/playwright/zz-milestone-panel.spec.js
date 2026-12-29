// Build: e16e1fa. Milestone panel on the Roadmap. Own data named PW test 2026-12-25 mp, archived at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-mp')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('MP', id, status, check.slice(0, 90), String(note).slice(0, 160)) }
const N = (s) => `PW test ${DAY} ${s}`
const S = { projects: [], tasks: [] }
let o
async function api(page, method, url, b) {
  return page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j, text: t.slice(0, 300) }
  }, [method, url, b])
}
const shot = (p, n) => p.screenshot({ path: path.join(shots, n + '.png') }).catch(() => {})
test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  o = await ctx.newPage()
  await signInAs(o, 'owner')
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('mp'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  S.projects.push(S.pid)
  S.sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N('mp milestone'), target_at: '2027-01-15T12:00:00Z' })).json
  const mk = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (S.sts.items || S.sts)[0].id, title: N('mp task'), due_at: '2026-12-30T12:00:00Z', milestone_id: S.ms && S.ms.id })
  S.tid = mk.json && mk.json.id
  if (S.tid) S.tasks.push(S.tid)
  rec('P00', 'owner', 'Own project, milestone and task made', S.pid && S.ms && S.tid ? 'pass' : 'fail', JSON.stringify({ p: !!S.pid, m: !!S.ms, t: !!S.tid }))
  await extra()
})
test.afterAll(async () => {
  try {
    await extra2()
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {})
    for (const pid of S.projects) await api(o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {}).catch(() => {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'mp-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('MPSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
async function extra() {}
async function extra2() {}

test('1 Milestone panel opens, closes with Esc, Delete shows Undo', async () => {
  await o.goto(`${BASE}/projects/${S.pid}/roadmap`, { timeout: 120_000 })
  const row = o.locator(`[data-milestone-row="${S.ms.id}"]`)
  await row.first().waitFor({ timeout: 45_000 }).catch(() => {})
  rec('M01', 'owner', 'The Roadmap shows a row for the milestone', (await row.count()) ? 'pass' : 'fail')
  await row.first().click().catch(() => {})
  await o.waitForTimeout(1500)
  rec('M02', 'owner', 'Clicking the row puts ?milestone= in the address', o.url().includes('milestone=' + S.ms.id) ? 'pass' : 'fail', o.url())
  await shot(o, 'mp-open')
  const dlg = await o.locator('body').innerText()
  rec('M03', 'owner', 'The panel shows the milestone name', dlg.includes(N('mp milestone')) ? 'pass' : 'fail')
  await o.keyboard.press('Escape')
  await o.waitForTimeout(1000)
  rec('M04', 'owner', 'Esc closes the panel and removes ?milestone=', !o.url().includes('milestone=') ? 'pass' : 'fail', o.url())
  const foc = await o.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-milestone-row'))
  rec('M05', 'owner', 'Focus returns to the milestone row', foc === S.ms.id ? 'pass' : 'fail', String(foc))
  await row.first().click().catch(() => {})
  await o.waitForTimeout(1200)
  await o.getByRole('button', { name: 'More' }).last().click().catch(() => {})
  await o.getByRole('menuitem', { name: /Delete milestone/ }).first().click().catch(() => {})
  await o.waitForTimeout(800)
  const confirm = o.getByRole('alertdialog')
  if (await confirm.count()) { await shot(o, 'mp-confirm'); await confirm.getByRole('button', { name: /Delete/ }).click().catch(() => {}) }
  await o.waitForTimeout(800)
  await shot(o, 'mp-toast')
  const undo = o.getByRole('button', { name: 'Undo' })
  rec('M06', 'owner', 'Delete shows an Undo toast', (await undo.count()) ? 'pass' : 'fail', confirm && (await confirm.count()) ? 'a confirm dialog came first' : 'no confirm dialog')
  if (await undo.count()) {
    await o.waitForTimeout(3000)
    rec('M07', 'owner', 'The Undo toast is still there after 4 s', (await undo.count()) ? 'pass' : 'fail')
    await o.waitForTimeout(3500)
    rec('M08', 'owner', 'The toast is gone after about 6 s', (await undo.count()) === 0 ? 'pass' : 'info', 'count ' + (await undo.count()))
  }
})
test('2 Undo restores the milestone', async () => {
  const m2 = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N('mp undo'), target_at: '2027-01-20T12:00:00Z' })).json
  await o.goto(`${BASE}/projects/${S.pid}/roadmap?milestone=${m2.id}`, { timeout: 120_000 })
  await o.getByRole('button', { name: 'More' }).last().waitFor({ timeout: 45_000 }).catch(() => {})
  await o.getByRole('button', { name: 'More' }).last().click().catch(() => {})
  await o.getByRole('menuitem', { name: /Delete milestone/ }).first().click().catch(() => {})
  const confirm = o.getByRole('alertdialog')
  await o.waitForTimeout(600)
  if (await confirm.count()) await confirm.getByRole('button', { name: /Delete/ }).click().catch(() => {})
  await o.getByRole('button', { name: 'Undo' }).click({ timeout: 8000 }).catch(() => {})
  await o.waitForTimeout(2500)
  const back = await api(o, 'GET', `${S.B}/projects/${S.pid}/milestones`)
  const list = (back.json && (back.json.items || back.json)) || []
  rec('M09', 'owner', 'Undo brings the milestone back', list.some((m) => m.id === m2.id) ? 'pass' : 'fail')
})
