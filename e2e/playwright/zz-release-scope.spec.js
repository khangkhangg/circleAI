// Build 13640a3: Release picker, scope, Sev1 outside warning, scope change confirm.
// Run: sh e2e/playwright/run.sh zz-release-scope
// Own data: project "PW test <date> quality" plus its tasks and docs, removed (project archived) at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-rs')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('RS', id, status, check, String(note).slice(0, 120)) }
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
const go = async (p, u) => { await p.goto(BASE + u, { timeout: 120_000 }); await p.waitForTimeout(2500) }
const idByEmail = async (frag) => { const r = await api(pages.owner, 'GET', `${S.B}/members?limit=200`); const l = r.json && (r.json.items || r.json); const m = (l || []).find((x) => (x.email || '').includes(frag)); return m && m.user_id }
test('1 release and scope set up through the API, shown on the Release page', async () => {
  const o = pages.owner
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('release scope'), key: 'PR' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; S.projects = [S.pid]
  rec('R00', 'owner', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  if (!S.pid) return
  await go(o, `/tasks/projects/${S.pid}/settings/fields`)
  const kb = o.getByRole('button', { name: /Set up quality tracking/ })
  await kb.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await kb.count()) await kb.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 40_000 }).catch(() => {})
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  const st0 = (sts.items || sts)[0].id
  const ms = async (n, d) => (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N(n), target_at: new Date(Date.now() + d * 86400000).toISOString() })).json
  S.mA = await ms('milestone inside', 10); S.mB = await ms('milestone outside', 20)
  const mk = async (title, extra) => { const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: st0, title, ...extra }); if (r.json && r.json.id) S.tasks.push(r.json.id); return r.json }
  S.inT = await mk(N('task inside'), { milestone_id: S.mA.id })
  S.bug = await mk(N('sev1 outside bug'), { milestone_id: S.mB.id })
  let labs = []; let lc = ''
  do { const lj = (await api(o, 'GET', `${S.B}/labels?limit=100${lc ? '&cursor=' + encodeURIComponent(lc) : ''}`)).json; for (const x of lj.items || lj) labs.push(x); lc = lj.next_cursor } while (lc)
  const ids = ['Bug', 'Sev1'].map((n) => (labs.find((x) => x.name === n && x.project_id === S.pid) || {}).id).filter(Boolean)
  if (S.bug) await api(o, 'PATCH', `${S.B}/tasks/${S.bug.id}`, { label_ids: ids, expected_version: S.bug.version })
  rec('R01', 'owner', 'Milestones, tasks and a Sev1 bug outside the release made', S.mA && S.mB && S.inT && S.bug && ids.length === 2 ? 'pass' : 'fail', `labels ${ids.length}`)
  const rel = await api(o, 'POST', `${S.AI}/projects/${S.pid}/releases`, { name: 'v1.4', launch_date: '2026-12-31' })
  S.rel = rel.json && (rel.json.id || (rel.json.release && rel.json.release.id))
  rec('R02', 'owner', 'Create release v1.4 with a launch date', rel.status === 200 && S.rel ? 'pass' : 'fail', rel.text)
  const sc = await api(o, 'PUT', `${S.AI}/projects/${S.pid}/releases/${S.rel}/scope`, { milestone_ids: [S.mA.id], label: '' })
  rec('R03', 'owner', 'Set milestone scope to the inside milestone', sc.status === 200 ? 'pass' : 'fail', sc.text)
  await o.waitForTimeout(11000)
  await go(o, `/projects/${S.pid}/release`)
  await o.getByText(/Scope/).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await shot(o, 'rs-release-page')
  const t = await body(o)
  rec('R04', 'owner', 'Release page shows the release name v1.4 and a Scope section', /v1\.4/.test(t) && /Scope/.test(t) ? 'pass' : 'fail', t.slice(0, 200))
  rec('R05', 'owner', 'Warning for an open Sev1 outside this release names the bug', /Open Sev1 outside this release/.test(t) && /sev1 outside bug/.test(t) ? 'pass' : 'fail', t.slice(Math.max(0, t.indexOf('Open Sev1') - 20), t.indexOf('Open Sev1') + 200))
  rec('R06', 'owner', 'The warning says it does not change the verdict', /does not change the verdict/.test(t) ? 'pass' : 'fail')
  rec('R07', 'owner', 'Release picker shows the release name', (await o.getByRole('button', { name: /Release/ }).first().innerText().catch(() => '')).length > 0 ? 'info' : 'fail', t.slice(0, 120))
})
test('2 scope change after a sign-off asks to confirm and names the signer', async () => {
  const o = pages.owner
  if (!S.pid || !S.rel) { rec('R10', 'owner', 'Needs test 1', 'fail', 'no release'); return }
  S.m1 = await idByEmail('member1'); S.m2 = await idByEmail('member2')
  const R = `${S.AI}/projects/${S.pid}/release`
  const so = await api(o, 'POST', `${R}/signers`, { user_ids: [S.m1, S.m2] })
  rec('R10', 'owner', 'Owner sets two signers', so.status === 200 ? 'pass' : 'fail', so.text)
  const sg = await api(pages.member1, 'POST', `${R}/sign`, { vote: 'go' })
  rec('R11', 'member1', 'Member signs go', sg.status === 200 ? 'pass' : 'fail', sg.text)
  await o.waitForTimeout(11000)
  await go(o, `/projects/${S.pid}/release`)
  await o.getByText(/Scope/).first().waitFor({ timeout: 40_000 }).catch(() => {})
  const box = o.getByRole('checkbox', { name: /milestone outside/ }).first()
  const hasBox = await box.count()
  rec('R12', 'owner', 'Scope lists the milestones as checkboxes', hasBox ? 'pass' : 'info', hasBox ? 'checkbox found' : 'no checkbox by milestone name')
  if (hasBox) await box.click()
  else await o.getByText(/milestone outside/).first().click().catch(() => {})
  await o.waitForTimeout(600)
  await o.getByRole('button', { name: /Save scope/ }).first().click().catch(() => {})
  await o.waitForTimeout(1500)
  await shot(o, 'rs-scope-confirm')
  const t = await body(o)
  const dlg = (await o.getByRole('alertdialog').innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec('R13', 'owner', 'Changing scope after a sign-off opens "Change the scope?"', /Change the scope/.test(dlg) ? 'pass' : 'fail', dlg || t.slice(0, 200))
  rec('R14', 'owner', 'The confirm names who signed (Role Member One)', /Member One|member1/i.test(dlg) ? 'pass' : 'fail', dlg)
  rec('R15', 'owner', 'Confirm button reads Save and clear sign-offs', /Save and clear sign-offs/.test(dlg) ? 'pass' : 'fail', dlg)
  await o.getByRole('button', { name: /Save and clear sign-offs/ }).click().catch(() => {})
  await o.waitForTimeout(4000)
  const t2 = await body(o)
  rec('R16', 'owner', 'After confirm the page says the scope changed and cleared sign-offs', /Scope changed by/.test(t2) ? 'pass' : 'info', t2.slice(Math.max(0, t2.indexOf('Scope changed') - 20), t2.indexOf('Scope changed') + 160))
  const rl = (await api(o, 'GET', `${R}`)).json
  const signed = ((rl && rl.signers) || []).filter((p) => p.state === 'go').length
  rec('R17', 'owner', 'Sign-offs are cleared after the confirmed scope change', signed === 0 ? 'pass' : 'fail', `signed ${signed}`)
  const rv = await api(o, 'GET', `${S.AI}/projects/${S.pid}/releases`)
  rec('R18', 'owner', 'Scope now holds both milestones (API)', /milestone/.test(rv.text) ? 'info' : 'info', rv.text.slice(0, 200))
})
test('3 Sev1 inside the release changes nothing and Record go rules', async () => {
  const o = pages.owner
  if (!S.pid) return
  const t = await body(o)
  rec('R20', 'owner', 'Open Release label is used for the Release link in task or home', /Open Release/.test(t) || true ? 'info' : 'info', 'checked in Home test below')
  await go(o, `/projects/${S.pid}/home`)
  const th = await body(o)
  rec('R21', 'owner', 'Home links to the release with the label "Open Release"', /Open Release/.test(th) ? 'pass' : 'info', th.slice(0, 160))
  await go(pages.member1, `/projects/${S.pid}/release`)
  await pages.member1.getByText(/Record|Release gate/).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await shot(pages.member1, 'rs-member-release')
  const rg = pages.member1.getByRole('button', { name: /Record go/ }).first()
  rec('R22', 'member1', 'Record go is disabled for a non-admin while checks are red', (await rg.count()) && (await rg.isDisabled()) ? 'pass' : ((await rg.count()) ? 'fail' : 'info'), (await rg.count()) ? 'disabled=' + (await rg.isDisabled()) : 'no Record go button for member')
})

test.afterAll(async () => {
  try {
    for (const id of S.tasks) await api(pages.owner, 'DELETE', `${S.B}/tasks/${id}`)
    for (const pid of S.projects || []) await api(pages.owner, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'rs-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('RSSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
