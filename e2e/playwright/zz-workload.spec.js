// Build 13640a3: Workload page, capacity, rebalance, your load, ask for help.
// Run: sh e2e/playwright/run.sh zz-workload
// Own data: project "PW test <date> quality" plus its tasks and docs, removed (project archived) at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-wl')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('WL', id, status, check, String(note).slice(0, 120)) }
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
test('1 owner: /workload page, range switcher, capacity dialog, settings unit', async () => {
  const o = pages.owner
  const bad = []
  o.on('response', (r) => { if (r.status() >= 400 && /workload/.test(r.url())) bad.push(`${r.status()} ${new URL(r.url()).pathname}`) })
  await go(o, '/workload')
  await o.getByText(/Workload/).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(3000)
  await shot(o, 'wl-owner')
  const t = await body(o)
  rec('W01', 'owner', '/workload loads with the Workload title', /Workload/.test(t) && !/You do not have access/.test(t) ? 'pass' : 'fail', t.slice(0, 200))
  const nav = await o.getByRole('link', { name: /Workload/ }).count() + await o.getByRole('button', { name: /Workload/ }).count()
  rec('W02', 'owner', 'Owner sees a Workload entry in the navigation', nav ? 'pass' : 'info', 'count ' + nav)
  for (const r of ['sprint', 'week', 'month', 'quarter', 'year']) {
    await go(o, `/workload?range=${r}`)
    const tt = await body(o)
    rec('W03-' + r, 'owner', `Range ${r} loads without an error`, !/Something went wrong|could not finish/i.test(tt) ? 'pass' : 'fail', tt.slice(0, 120))
  }
  const rb = o.getByRole('button', { name: /Week|Month|Quarter|Sprint/ })
  rec('W04', 'owner', 'Range switcher control is on the page', (await rb.count()) ? 'pass' : 'info', 'buttons ' + (await rb.count()))
  await go(o, '/workload')
  await o.getByRole('button', { name: 'Set capacity' }).first().click().catch(() => {})
  await o.waitForTimeout(1200)
  const dlg = (await o.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await shot(o, 'wl-capacity-dialog')
  rec('W05', 'owner', 'Set capacity dialog opens with a points or hours unit and Save', /Set capacity/.test(dlg) && /points/i.test(dlg) && /hours/i.test(dlg) && /Save/.test(dlg) ? 'pass' : 'fail', dlg.slice(0, 240))
  await o.getByRole('button', { name: 'Cancel' }).first().click().catch(() => {})
  await go(o, '/settings')
  const st = await body(o)
  await shot(o, 'wl-settings')
  rec('W06', 'owner', 'Settings General offers the estimate unit (points or hours)', /points|hours/i.test(st) ? 'pass' : 'info', st.slice(0, 200))
  rec('W07', 'owner', 'No 4xx or 5xx from workload calls', bad.length === 0 ? 'pass' : 'fail', bad.join(' | '))
})
test('2 owner: member panel, team filter, drill-down chip, rebalance on own data', async () => {
  const o = pages.owner
  await go(o, '/workload')
  await o.waitForTimeout(3000)
  await o.locator('ul[aria-label="Team load"] li').first().waitFor({ timeout: 45_000 }).catch(() => {})
  const rows = o.locator('ul[aria-label="Team load"] li')
  const n = await rows.count()
  rec('W10', 'owner', 'Team load list has member rows', n > 0 ? 'pass' : 'info', 'rows ' + n)
  if (n) {
    await rows.first().getByRole('button').first().click().catch(() => {})
    await o.waitForTimeout(1500)
    await shot(o, 'wl-member-panel')
    const tabs = (await o.getByRole('tab').allInnerTexts().catch(() => [])).map((x) => x.trim())
    rec('W11', 'owner', 'Member panel opens with tabs (Workload, Delivery, Objectives)', /Workload/.test(tabs.join()) ? 'pass' : 'info', tabs.join(' | '))
    const chips = await o.getByRole('button', { name: /Features done|on track/ }).count()
    rec('W12', 'owner', 'Drill-down chip (Features done, objectives on track) is present', chips ? 'pass' : 'info', 'chips ' + chips)
    await o.keyboard.press('Escape')
  }
  const team = o.getByRole('combobox', { name: /Team/ }).first()
  rec('W13', 'owner', 'Team filter control is on the page', (await team.count()) ? 'pass' : 'info', '')
  // rebalance: own data only
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('workload'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; S.projects = [S.pid]
  rec('W14', 'owner', 'Own project made for rebalance', S.pid ? 'pass' : 'fail', pr.text)
  await go(o, '/workload')
  await o.getByRole('button', { name: /Rebalance/ }).first().click().catch(() => {})
  await o.waitForTimeout(3000)
  const dlg = (await o.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await shot(o, 'wl-rebalance')
  rec('W15', 'owner', 'Rebalance dialog opens with Accept, Skip or Close', /Rebalance/.test(dlg) ? 'pass' : 'info', dlg.slice(0, 260))
  const mine = /PW test/.test(dlg) && !/Neo|PW sim|Meridian/.test(dlg)
  const acc = o.getByRole('button', { name: 'Accept' }).first()
  if (mine && (await acc.count()) && !(await acc.isDisabled())) {
    await acc.click(); await o.waitForTimeout(2500)
    const u = o.getByRole('button', { name: 'Undo' }).first()
    rec('W16', 'owner', 'Accept moves tasks and offers Undo', (await u.count()) ? 'pass' : 'fail', '')
    if (await u.count()) { await u.click(); await o.waitForTimeout(2000) }
  } else {
    rec('W16', 'owner', 'Accept and Undo run only on my own PW test suggestions', 'info', 'suggestions are not all mine, so no Accept: ' + dlg.slice(0, 200))
    await o.getByRole('button', { name: 'Close' }).first().click().catch(() => {})
  }
})
test('3 member: no Workload page, Your load card, Ask for help, Accept in member2 Inbox', async () => {
  const o = pages.owner, m1 = pages.member1, m2 = pages.member2
  await go(m1, '/workload')
  const t = await body(m1)
  rec('W20', 'member1', 'Member sees the locked Workload page (no access)', /You do not have access|Owners and admins/.test(t) ? 'pass' : 'fail', t.slice(0, 160))
  const nav = await m1.getByRole('link', { name: /^Workload$/ }).count()
  rec('W21', 'member1', 'No Workload tab in the member navigation', nav === 0 ? 'pass' : 'fail', 'links ' + nav)
  if (!S.pid) { const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('workload help'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' }); S.pid = pr.json && pr.json.id; S.projects = [S.pid] }
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  const m1id = await idByEmail('member1'), m2id = await idByEmail('member2')
  const mk = async (n) => { const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (sts.items || sts)[0].id, title: N(n), assignee_ids: [m1id] }); if (r.json && r.json.id) S.tasks.push(r.json.id); return r.json }
  const t1 = await mk('help task one'); await mk('help task two')
  await api(o, 'PUT', `${S.B}/tasks/${t1.id}/estimate`, { estimate: 3 }).catch(() => {})
  await go(m1, '/tasks?view=mine')
  await m1.getByText(/Your load/).first().waitFor({ timeout: 30_000 }).catch(() => {})
  await shot(m1, 'wl-your-load')
  const t2 = await body(m1)
  rec('W22', 'member1', 'My tasks shows the Your load card', /Your load/.test(t2) ? 'pass' : 'fail', t2.slice(0, 160))
  await m1.getByRole('button', { name: 'Ask for help' }).first().click().catch(() => {})
  await m1.waitForTimeout(1500)
  const dlg = (await m1.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await shot(m1, 'wl-ask-for-help')
  rec('W23', 'member1', 'Ask for help dialog opens (Ask, Tasks to hand over, Message)', /Ask for help/.test(dlg) ? 'pass' : 'fail', dlg.slice(0, 240))
  await m1.getByRole('combobox', { name: 'Ask' }).click().catch(() => {})
  await m1.getByRole('option', { name: /Member Two|member2/i }).first().click().catch(() => {})
  await m1.getByRole('checkbox').first().check().catch(() => {})
  await m1.getByRole('textbox', { name: /Message/ }).fill('PW test please take this').catch(() => {})
  await m1.getByRole('button', { name: 'Send request' }).click().catch(() => {})
  await m1.waitForTimeout(2500)
  const sent = /Request sent/.test(await body(m1))
  rec('W24', 'member1', 'Send request shows "Request sent."', sent ? 'pass' : 'info', '')
  await go(m2, '/inbox')
  await m2.getByText(/asks you to take/).first().waitFor({ timeout: 30_000 }).catch(() => {})
  await shot(m2, 'wl-help-inbox')
  const ti = await body(m2)
  rec('W25', 'member2', 'member2 Inbox shows the request with Accept and Decline', /asks you to take/.test(ti) && /Accept/.test(ti) ? 'pass' : (sent ? 'fail' : 'info'), ti.slice(0, 200))
  const ac = m2.getByRole('button', { name: 'Accept' }).first()
  if (await ac.count()) { await ac.click(); await m2.waitForTimeout(2500); rec('W26', 'member2', 'Accept says "Accepted. The task is yours now."', /Accepted\. The task is yours now/.test(await body(m2)) ? 'pass' : 'info', '') }
})

test.afterAll(async () => {
  try {
    for (const id of S.tasks) await api(pages.owner, 'DELETE', `${S.B}/tasks/${id}`)
    for (const pid of S.projects || []) await api(pages.owner, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'wl-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('WLSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
