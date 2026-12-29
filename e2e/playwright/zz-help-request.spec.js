// Build 13640a3: member1 asks member2 for help, Accept and Decline.
// Run: sh e2e/playwright/run.sh zz-help-request
// Own data: project "PW test <date> quality" plus its tasks and docs, removed (project archived) at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-hr')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('HR', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = { tasks: [] }
const gate = []
const N = (s) => `PW test ${DAY} ${s}`

const watch = (page, who) => {
  page.on('console', (m) => { if (m.type() === 'error') gate.push(`${who} console: ${m.text().slice(0, 140)}`) })
  page.on('pageerror', (e) => gate.push(`${who} pageerror: ${String(e).slice(0, 140)}`))
  page.on('response', (r) => { if (r.status() >= 500) gate.push(`${who} HTTP ${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`) })
}

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text: text.slice(0, 400) }
    }, [method, url, body])
    if ([429, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  return { status: 0, json: null, text: 'kept failing' }
}
const body = (p) => p.locator('body').innerText().then((t) => t.replace(/\s+/g, ' '))
const shot = (p, name) => p.screenshot({ path: path.join(shots, `${name}.png`) }).catch(() => {})

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'admin', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    watch(pages[role], role)
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
})
const go = async (p, u) => { await p.goto(BASE + u, { timeout: 120_000 }); await p.waitForTimeout(3000) }
const idByEmail = async (frag) => { const r = await api(pages.owner, 'GET', `${S.B}/members?limit=200`); const l = r.json && (r.json.items || r.json); const m = (l || []).find((x) => (x.email || '').includes(frag)); return m && m.user_id }
async function ask(label, tid) {
  const m1 = pages.member1
  const net = []
  const h = (r) => { if (/help|ask/i.test(r.url()) && r.request().method() !== 'GET') net.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`) }
  m1.on('response', h)
  await go(m1, `/work/${S.pid}/${tid}`)
  await m1.getByRole('button', { name: 'Status', exact: true }).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await m1.waitForTimeout(1500)
  const more = m1.getByRole('button', { name: /More|Actions|Options/i }).first()
  if (await more.count()) await more.click().catch(() => {}); else await m1.locator('button:has(svg)').last().click().catch(() => {})
  await m1.waitForTimeout(800)
  await shot(m1, 'hr-' + label + '-menu')
  const items = (await m1.getByRole('menuitem').allInnerTexts()).join(' | ')
  rec(label + '-01', 'member1', 'Task page menu has Ask for help', (await m1.getByRole('menuitem', { name: 'Ask for help' }).count()) ? 'pass' : 'fail', 'items: ' + items)
  await m1.getByRole('menuitem', { name: 'Ask for help' }).first().click().catch(() => {})
  await m1.waitForTimeout(1500)
  const dlg = (await m1.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec(label + '-02', 'member1', 'Ask for help dialog opens from the task page with the task already picked', /Ask for help/.test(dlg) ? 'pass' : 'fail', dlg.slice(0, 200))
  await shot(m1, 'hr-' + label + '-dialog')
  if (!/Ask for help/.test(dlg)) { m1.off('response', h); return false }
  await m1.getByRole('combobox', { name: 'Ask' }).click().catch(() => {})
  await m1.getByRole('option', { name: /Member Two|member2/i }).first().click().catch(() => {})
  await m1.getByRole('textbox', { name: /Message/ }).fill('PW test ' + label).catch(() => {})
  await m1.getByRole('button', { name: 'Send request' }).click().catch(() => {})
  await m1.getByText(/Request sent/).first().waitFor({ timeout: 15_000 }).catch(() => {})
  await m1.waitForTimeout(500)
  const t = await body(m1)
  await shot(m1, 'hr-' + label + '-sent')
  m1.off('response', h)
  rec(label + '-03', 'member1', 'Send request shows "Request sent." (no JSON error)', /Request sent/.test(t) ? 'pass' : 'fail', 'net: ' + net.join(' | ') + ' | ' + t.slice(0, 160))
  return /Request sent/.test(t)
}
test('1 setup own project and tasks for member1', async () => {
  const o = pages.owner
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('help request'), key: 'PH' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; S.projects = [S.pid]
  rec('H00', 'owner', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.m1 = await idByEmail('member1'); S.m2 = await idByEmail('member2')
  const mk = async (n) => { const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (sts.items || sts)[0].id, title: N(n), assignee_ids: [S.m1] }); if (r.json && r.json.id) S.tasks.push(r.json.id); return r.json }
  S.t1 = await mk('help one'); S.t2 = await mk('help two')
  rec('H01', 'owner', 'Two tasks assigned to member1', S.t1 && S.t2 && S.m1 && S.m2 ? 'pass' : 'fail', `${!!S.m1}/${!!S.m2}`)
})
test('2 request one: member2 Accepts in the Inbox, the task moves to member2', async () => {
  const sent = await ask('A', S.t1.id)
  if (!sent) return
  const m2 = pages.member2
  await go(m2, '/inbox')
  await m2.getByText(/asks you to take/).first().waitFor({ timeout: 30_000 }).catch(() => {})
  await shot(m2, 'hr-A-inbox')
  const t = await body(m2)
  rec('H10', 'member2', 'Inbox shows the request with Accept and Decline', /asks you to take/.test(t) && /Accept/.test(t) && /Decline/.test(t) ? 'pass' : 'fail', t.slice(0, 200))
  const net2 = []
  m2.on('response', (r) => { if (r.request().method() !== 'GET') net2.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname} ${r.status() >= 400 ? '' : ''}`) })
  await m2.getByRole('button', { name: 'Accept' }).first().click().catch(() => {})
  await m2.getByText(/Accepted\./).first().waitFor({ timeout: 15_000 }).catch(() => {})
  await m2.waitForTimeout(500)
  rec('H11', 'member2', 'Accept says "Accepted. The task is yours now."', /Accepted\. The task is yours now/.test(await body(m2)) ? 'pass' : 'fail', 'net: ' + net2.join(' | '))
  const tk = (await api(pages.owner, 'GET', `${S.B}/tasks/${S.t1.id}`)).json
  const mine = tk && (tk.assignee_ids || []).includes(S.m2)
  rec('H12', 'owner', 'Task now has member2 as assignee (API)', mine ? 'pass' : 'fail', JSON.stringify(tk && tk.assignee_ids))
})
test('3 request two: member2 Declines', async () => {
  const sent = await ask('B', S.t2.id)
  if (!sent) return
  const m2 = pages.member2
  await go(m2, '/inbox')
  await m2.getByText(/asks you to take/).first().waitFor({ timeout: 30_000 }).catch(() => {})
  const net3 = []
  m2.on('response', (r) => { if (r.request().method() !== 'GET') net3.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`) })
  await m2.getByRole('button', { name: 'Decline' }).first().click().catch(() => {})
  await m2.waitForTimeout(3000)
  await shot(m2, 'hr-B-declined')
  rec('H20', 'member2', 'Decline says "Declined."', /Declined/.test(await body(m2)) ? 'pass' : 'info', 'net: ' + net3.join(' | '))
  const tk = (await api(pages.owner, 'GET', `${S.B}/tasks/${S.t2.id}`)).json
  rec('H21', 'owner', 'Declined task stays with member1 (API)', tk && (tk.assignee_ids || []).includes(S.m1) && !(tk.assignee_ids || []).includes(S.m2) ? 'pass' : 'fail', JSON.stringify(tk && tk.assignee_ids))
})

test.afterAll(async () => {
  try {
    for (const id of S.tasks) await api(pages.owner, 'DELETE', `${S.B}/tasks/${id}`)
    for (const pid of S.projects || []) await api(pages.owner, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'hr-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('HRSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
