// Build: e16e1fa. Decision peek. Own data named PW test 2026-12-25 dp, archived at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-dp')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('DP', id, status, check.slice(0, 90), String(note).slice(0, 160)) }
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
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('dp'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  S.projects.push(S.pid)
  S.sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N('dp milestone'), target_at: '2027-01-15T12:00:00Z' })).json
  const mk = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (S.sts.items || S.sts)[0].id, title: N('dp task'), due_at: '2026-12-30T12:00:00Z', milestone_id: S.ms && S.ms.id })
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
  fs.writeFileSync(path.join(shots, 'dp-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('DPSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
async function extra() {
  S.dec = (await api(o, 'POST', `${S.AI}/projects/${S.pid}/decisions`, { title: N('dp decision'), why: 'seed', why_json: [{ type: 'bulletListItem', content: 'seed' }] })).json
}
async function extra2() {}

test('1 Decision peek opens, create mode, Enter saves, Esc cancels', async () => {
  await o.goto(`${BASE}/projects/${S.pid}/decisions`, { timeout: 120_000 })
  const rowBtn = o.getByText(N('dp decision')).first()
  await rowBtn.waitFor({ timeout: 45_000 }).catch(() => {})
  rec('D01', 'owner', 'The decision row is listed', (await rowBtn.count()) ? 'pass' : 'fail')
  await rowBtn.click().catch(() => {})
  await o.waitForTimeout(1500)
  const title = o.getByRole('textbox', { name: 'Decision' }).first()
  rec('D02', 'owner', 'Clicking the row opens the peek with the title field', (await title.count()) ? 'pass' : 'fail')
  await shot(o, 'dp-peek')
  await o.keyboard.press('Escape')
  await o.waitForTimeout(800)
  rec('D03', 'owner', 'Esc closes the peek', (await o.getByRole('textbox', { name: 'Decision' }).count()) === 0 ? 'pass' : 'fail')
  await o.getByRole('button', { name: 'Add decision' }).first().click().catch(() => {})
  await o.waitForTimeout(1200)
  const t2 = o.locator('input[name="title"]').first()
  rec('D04', 'owner', 'Add decision opens the peek in create mode with a focused title', (await t2.count()) && (await t2.evaluate((e) => e === document.activeElement)) ? 'pass' : 'fail')
  await shot(o, 'dp-create')
  await t2.fill(N('dp second')).catch(() => {})
  await t2.press('Enter').catch(() => {})
  await o.waitForTimeout(2500)
  const list = await api(o, 'GET', `${S.AI}/projects/${S.pid}/decisions`)
  rec('D05', 'owner', 'Enter in the title saves the decision', JSON.stringify(list.json).includes(N('dp second')) ? 'pass' : 'fail', list.text.slice(0, 120))
  await shot(o, 'dp-saved')
  await o.getByRole('button', { name: 'Add decision' }).first().click().catch(() => {})
  await o.waitForTimeout(1000)
  await o.locator('input[name="title"]').first().fill(N('dp cancelled')).catch(() => {})
  await o.keyboard.press('Escape')
  await o.waitForTimeout(1500)
  const list2 = await api(o, 'GET', `${S.AI}/projects/${S.pid}/decisions`)
  rec('D06', 'owner', 'Esc cancels and saves nothing', !JSON.stringify(list2.json).includes(N('dp cancelled')) ? 'pass' : 'fail')
})
