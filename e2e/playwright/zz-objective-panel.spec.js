// Build: e16e1fa. Objective panel. Own data named PW test 2026-12-25 op, archived at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-op')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('OP', id, status, check.slice(0, 90), String(note).slice(0, 160)) }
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
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('op'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  S.projects.push(S.pid)
  S.sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N('op milestone'), target_at: '2027-01-15T12:00:00Z' })).json
  const mk = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (S.sts.items || S.sts)[0].id, title: N('op task'), due_at: '2026-12-30T12:00:00Z', milestone_id: S.ms && S.ms.id })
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
  fs.writeFileSync(path.join(shots, 'op-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('OPSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
async function extra() {
  S.obj = (await api(o, 'POST', `${S.AI}/objectives`, { period: '2026-Q4', name: N('op objective'), visible: 'everyone' })).json.id
  S.kr = (await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: N('op kr one'), unit: 'number', how: 'typed', start: 0, target: 10 })).json
}
async function extra2() { if (S.obj) await api(o, 'DELETE', `${S.AI}/objectives/${S.obj}`).catch(() => {}) }

test('1 Objective panel: inline title, More menu, Add key result, key result rows', async () => {
  await o.goto(`${BASE}/objectives?objective=${S.obj}&period=2026-Q4`, { timeout: 120_000 })
  await o.getByText(N('op kr one')).first().waitFor({ timeout: 45_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  await shot(o, 'op-open')
  await o.getByText(N('op objective'), { exact: true }).last().click().catch(() => {})
  await o.waitForTimeout(500)
  const title = o.locator('input:focus, textarea:focus, [contenteditable="true"]:focus').first()
  const hasTitle = await title.count()
  if (hasTitle) {
    await title.fill(N('op renamed')); await title.press('Enter').catch(() => {}); await o.waitForTimeout(2000)
    const d = (await api(o, 'GET', `${S.AI}/objectives?period=2026-Q4`)).json
    rec('O01', 'owner', 'The title edits inline and saves', JSON.stringify(d).includes(N('op renamed')) ? 'pass' : 'fail')
  } else rec('O01', 'owner', 'The title edits inline and saves', 'info', 'no title textbox found, check the picture op-open.png')
  const more = o.getByRole('button', { name: 'More' })
  await more.last().click().catch(() => {})
  await o.waitForTimeout(600)
  await shot(o, 'op-more')
  rec('O02', 'owner', 'More menu has Copy link and Delete objective', (await o.getByRole('menuitem', { name: 'Copy link' }).count()) && (await o.getByRole('menuitem', { name: 'Delete objective' }).count()) ? 'pass' : 'fail')
  await o.keyboard.press('Escape')
  await o.waitForTimeout(500)
  const pill = o.getByRole('button', { name: /Add a key result/ }).first()
  rec('O03', 'owner', 'The Add key result pill is shown with a C key hint', (await pill.count()) && /C/.test(await pill.innerText().catch(() => '')) ? 'pass' : 'fail')
  await o.locator('body').click({ position: { x: 700, y: 60 } }).catch(() => {})
  await o.keyboard.press('c')
  await o.waitForTimeout(1200)
  await shot(o, 'op-c')
  rec('O04', 'owner', 'Pressing C does not open New task', (await o.getByRole('dialog').filter({ hasText: 'New task' }).count()) === 0 ? 'pass' : 'fail')
  rec('O05', 'owner', 'Pressing C opens the key result name field', (await o.getByRole('textbox', { name: 'Key result name' }).count()) ? 'pass' : 'fail')
  await o.keyboard.press('Escape')
  await o.getByText(N('op kr one')).first().click().catch(() => {})
  await o.waitForTimeout(1500)
  rec('O06', 'owner', 'A key result row opens the Key result panel', /Work that moves this/.test(await o.locator('body').innerText()) ? 'pass' : 'fail', o.url())
  await shot(o, 'op-kr')
})
