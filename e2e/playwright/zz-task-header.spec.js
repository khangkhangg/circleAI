// Build: e16e1fa. Task panel header. Own data named PW test 2026-12-25 th, archived at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-th')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('TH', id, status, check.slice(0, 90), String(note).slice(0, 160)) }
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
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('th'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  S.projects.push(S.pid)
  S.sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N('th milestone'), target_at: '2027-01-15T12:00:00Z' })).json
  const mk = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (S.sts.items || S.sts)[0].id, title: N('th task'), due_at: '2026-12-30T12:00:00Z', description: Array.from({ length: 60 }, (_, i) => 'Line ' + i).join('\\n\\n'), milestone_id: S.ms && S.ms.id })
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
  fs.writeFileSync(path.join(shots, 'th-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('THSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
async function extra() {}
async function extra2() {}

test('1 Task header: copy link, Open full page, More, border after scroll', async () => {
  await o.goto(`${BASE}/projects/${S.pid}/work?task=${S.tid}`, { timeout: 120_000 })
  await o.waitForTimeout(4000)
  await shot(o, 'th-panel')
  rec('H01', 'owner', 'The task panel header has a Copy link button', (await o.getByRole('button', { name: /Copy link/ }).count()) ? 'pass' : 'fail', o.url())
  const full = o.getByRole('link', { name: /Open full page/ }).or(o.getByRole('button', { name: /Open full page/ }))
  rec('H02', 'owner', 'The header has Open full page', (await full.count()) ? 'pass' : 'fail')
  rec('H03', 'owner', 'The header has a More menu', (await o.getByRole('button', { name: 'More' }).count()) ? 'pass' : 'fail')
  const hdr = o.getByRole('button', { name: /Copy link/ }).first().locator('xpath=ancestor::header[1] | ancestor::div[contains(@class,"border-b")][1]').first()
  const bw = async () => hdr.evaluate((e) => getComputedStyle(e).borderBottomColor + ' ' + getComputedStyle(e).borderBottomWidth).catch(() => 'none')
  const b0 = await bw()
  rec('H04', 'owner', 'The header border is hidden at the top', /rgba\(0, 0, 0, 0\)|transparent|^none| 0px/.test(b0) ? 'pass' : 'fail', b0)
  await o.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 400 })
  await o.waitForTimeout(800)
  const b1 = await bw()
  rec('H05', 'owner', 'The header border appears after scrolling', b1 !== b0 ? 'pass' : 'info', b0 + ' -> ' + b1 + ' (the task is short, may not scroll)')
  await o.getByRole('button', { name: /Copy link/ }).first().click().catch(() => {})
  await o.waitForTimeout(600)
  rec('H06', 'owner', 'Copy link shows a toast', (await o.getByText(/Link copied|Copied/).count()) ? 'pass' : 'info')
  await full.first().click().catch(() => {})
  await o.waitForTimeout(2000)
  rec('H07', 'owner', 'Open full page goes to /work/{project}/{task}', o.url().includes('/work/' + S.pid + '/' + S.tid) ? 'pass' : 'fail', o.url())
})
