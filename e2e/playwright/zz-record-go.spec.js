// Build: the commit that makes Record go on the Release page ask first when a check is not green (AlertDialog, Cancel focused, then record with force). Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-record-go
// Own data: 3 projects "PW test <date> record go ..." each with a release, removed (projects archived) at the end. Decisions recorded stay in those projects only.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-rg')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('RG', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = { projects: [] }
const gate = []
const N = (s) => `PW test ${DAY} ${s}`

const watch = (page, who) => {
  page.on('console', (m) => { if (m.type() === 'error') gate.push(`${who} console: ${m.text().slice(0, 140)}`) })
  page.on('pageerror', (e) => gate.push(`${who} pageerror: ${String(e).slice(0, 140)}`))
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
  for (const role of ['owner', 'admin', 'member1']) {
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

// a project with quality tracking on, a release, and the owner signed as go or no-go
async function makeRelease(label, vote) {
  const o = pages.owner
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N(label), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  const pid = pr.json && pr.json.id
  if (!pid) return { pid: null, text: pr.text }
  S.projects.push(pid)
  await o.goto(`${BASE}/tasks/projects/${pid}/settings/fields`, { timeout: 120_000 })
  const kb = o.getByRole('button', { name: /Set up quality tracking/ })
  await kb.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await kb.count()) await kb.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 40_000 }).catch(() => {})
  const rel = await api(o, 'POST', `${S.AI}/projects/${pid}/releases`, { name: 'v1.0', launch_date: '2026-12-31' })
  const rid = rel.json && (rel.json.id || (rel.json.release && rel.json.release.id))
  const sg = await api(o, 'POST', `${S.AI}/projects/${pid}/release/sign`, { vote: vote === 'no-go' ? 'no_go' : vote, release: rid })
  return { pid, rid, signStatus: sg.status, text: sg.text }
}
const gateOf = async (pid, rid) => ((await api(pages.owner, 'GET', `${S.AI}/projects/${pid}/release?release=${rid}`)).json) || {}

test('1 A waiting check: Record go opens the confirm dialog, Cancel is focused and records nothing', async () => {
  const o = pages.owner
  const g = await makeRelease('record go waiting', 'go')
  S.p1 = g
  rec('G00', 'owner', 'Project, release and own go sign-off made', g.pid && g.rid && g.signStatus === 200 ? 'pass' : 'fail', g.text)
  if (!g.pid || !g.rid) return
  const gt = await gateOf(g.pid, g.rid)
  const notGreen = (gt.checks || []).filter((c) => c.state === 'fail' || c.state === 'wait')
  S.waitTitles = notGreen.map((c) => c.title)
  rec('G01', 'owner', 'The release has at least one check that is not green', notGreen.length ? 'pass' : 'fail', JSON.stringify(S.waitTitles))
  rec('G02', 'owner', 'go_ok is true and the API knows can_record', gt.go_ok && gt.can_record ? 'pass' : 'info', `go_ok=${gt.go_ok} can_record=${gt.can_record} go_label=${gt.go_label}`)
  await o.goto(`${BASE}/projects/${g.pid}/release`, { timeout: 120_000 })
  await o.getByRole('button', { name: /Record go/ }).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const btn = o.getByRole('button', { name: /^Record go/ }).first()
  await shot(o, 'rg-page')
  await btn.click()
  await o.waitForTimeout(600)
  const dlg = o.getByRole('alertdialog')
  const text = await dlg.innerText().catch(() => '')
  await shot(o, 'rg-confirm')
  rec('G10', 'owner', 'A confirm dialog opens', (await dlg.count()) ? 'pass' : 'fail', text.replace(/\s+/g, ' ').slice(0, 200))
  rec('G11', 'owner', 'The dialog says a check is not green and asks Record go anyway?', /not green/.test(text) && /Record go anyway\?/.test(text) ? 'pass' : 'fail', text.replace(/\s+/g, ' ').slice(0, 160))
  rec('G12', 'owner', 'The dialog names the waiting check', S.waitTitles.some((t) => text.includes(t)) ? 'pass' : 'info', 'titles ' + JSON.stringify(S.waitTitles) + ' (current build says only the count; the lead asked for the name)')
  const focus = await o.evaluate(() => (document.activeElement && document.activeElement.textContent || '').trim())
  rec('G13', 'owner', 'Cancel has focus when the dialog opens', /^Cancel$/.test(focus) ? 'pass' : 'fail', focus)
  await o.getByRole('button', { name: 'Cancel' }).click()
  await o.waitForTimeout(800)
  const after = await gateOf(g.pid, g.rid)
  rec('G14', 'owner', 'Cancel records nothing', (await dlg.count()) === 0 && !(after.past || []).length ? 'pass' : 'fail', JSON.stringify((after.past || []).length))
  // Escape is the same as Cancel
  await btn.click()
  await o.waitForTimeout(500)
  await o.keyboard.press('Escape')
  await o.waitForTimeout(500)
  rec('G15', 'owner', 'Escape closes the dialog without recording', (await dlg.count()) === 0 && !((await gateOf(g.pid, g.rid)).past || []).length ? 'pass' : 'fail')
})

test('2 Confirming records the go with force, as an owner action', async () => {
  const o = pages.owner
  const g = S.p1
  if (!g || !g.rid) { rec('G20', 'owner', 'Needs test 1', 'fail', 'no release'); return }
  const net = []
  const h = (r) => { if (/release\/record/.test(r.url()) && r.request().method() === 'POST') net.push(r) }
  o.on('response', h)
  await o.getByRole('button', { name: /^Record go/ }).first().click()
  await o.getByRole('alertdialog').waitFor({ timeout: 10_000 }).catch(() => {})
  await o.getByRole('button', { name: 'Record go anyway' }).click()
  for (let k = 0; k < 30 && !net.length; k++) await o.waitForTimeout(500)
  await o.waitForTimeout(1500)
  o.off('response', h)
  const sent = net[0] && JSON.parse(net[0].request().postData() || '{}')
  rec('G20', 'owner', 'Record go anyway sends verdict go with force true', sent && sent.verdict === 'go' && sent.force === true ? 'pass' : 'fail', JSON.stringify(sent))
  const t21 = net[0] ? await net[0].text().catch(() => '') : ''
  rec('G21', 'owner', 'The record answers 200', net[0] && net[0].status() === 200 ? 'pass' : 'fail', t21.slice(0, 200))
  rec('G21b', 'owner', 'The record body says forced true (product answer: or is it only in Past decisions)', /"forced":\s*true/.test(t21) ? 'pass' : 'info', t21.slice(0, 200))
  await shot(o, 'rg-recorded')
  const after = await gateOf(g.pid, g.rid)
  rec('G22', 'owner', 'The decision shows in the release history (past)', (after.past || []).some((p) => p.verdict === 'go') ? 'pass' : 'fail', JSON.stringify((after.past || [])[0]).slice(0, 160))
  // without force the service refuses a not-green go
  const bare = await api(o, 'POST', `${S.AI}/projects/${g.pid}/release/record`, { verdict: 'go', release: g.rid })
  rec('G23', 'owner', 'The API refuses a not-green go without force (409)', bare.status === 409 ? 'pass' : 'fail', bare.status + ' ' + bare.text.slice(0, 100))
  // other roles
  const m = await api(pages.member1, 'POST', `${S.AI}/projects/${g.pid}/release/record`, { verdict: 'go', release: g.rid, force: true })
  rec('G24', 'member1', 'A member cannot record a forced go', [401, 403, 409].includes(m.status) ? 'pass' : 'fail', m.status + ' ' + m.text.slice(0, 100))
  await pages.member1.goto(`${BASE}/projects/${g.pid}/release`, { timeout: 120_000 })
  await pages.member1.waitForTimeout(3000)
  const mb = pages.member1.getByRole('button', { name: /^Record go/ })
  rec('G25', 'member1', 'A member sees Record go disabled when a check is not green', !(await mb.count()) || (await mb.first().isDisabled()) ? 'pass' : 'fail')
  // the lead says owner only; the service lets admins force too, so record what the admin gets
  const a = await api(pages.admin, 'POST', `${S.AI}/projects/${g.pid}/release/record`, { verdict: 'go', release: g.rid, force: true })
  rec('G26', 'admin', 'Admin forcing a go (service code allows owner and admin)', 'info', a.status + ' ' + a.text.slice(0, 100))
})

test('3 Record no-go is never guarded; all-green records at once', async () => {
  const o = pages.owner
  const g = await makeRelease('record go nogo', 'no-go')
  S.p2 = g
  rec('G30', 'owner', 'Second project with a no-go sign-off made', g.pid && g.rid && g.signStatus === 200 ? 'pass' : 'fail', g.text)
  if (!g.pid || !g.rid) return
  await o.goto(`${BASE}/projects/${g.pid}/release`, { timeout: 120_000 })
  await o.getByRole('button', { name: 'Record no-go' }).waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const net = []
  const h = (r) => { if (/release\/record/.test(r.url()) && r.request().method() === 'POST') net.push(r) }
  o.on('response', h)
  await o.getByRole('button', { name: 'Record no-go' }).click()
  await o.waitForTimeout(2500)
  o.off('response', h)
  await shot(o, 'rg-nogo')
  rec('G31', 'owner', 'Record no-go opens no dialog and records straight away', (await o.getByRole('alertdialog').count()) === 0 && net[0] && net[0].status() === 200 ? 'pass' : 'fail', net[0] && net[0].status())
  const after = await gateOf(g.pid, g.rid)
  rec('G32', 'owner', 'The no-go is in the release history', (after.past || []).some((p) => (p.verdict === 'no-go' || p.verdict === 'no_go')) ? 'pass' : 'fail')

  // all green: only possible when every check passes; manual checks can be ticked through the API, the rest need real tests
  const g3 = await makeRelease('record go green', 'go')
  S.p3 = g3
  if (!g3.rid) { rec('G40', 'owner', 'Third project made', 'fail', g3.text); return }
  let gt = await gateOf(g3.pid, g3.rid)
  for (const c of (gt.checks || []).filter((x) => x.manual && x.state !== 'pass')) {
    await api(o, 'POST', `${S.AI}/projects/${g3.pid}/release/check`, { key: c.key, state: 'pass', release: g3.rid })
  }
  gt = await gateOf(g3.pid, g3.rid)
  const still = (gt.checks || []).filter((c) => c.state === 'fail' || c.state === 'wait')
  if (still.length) {
    rec('G40', 'owner', 'All-green records at once', 'info', 'not tested: checks that need real runs stay waiting: ' + still.map((c) => c.key).join(', ') + '. Run it on a project that has a passing test run.')
    return
  }
  await o.goto(`${BASE}/projects/${g3.pid}/release`, { timeout: 120_000 })
  await o.getByRole('button', { name: /^Record go/ }).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const net2 = []
  const h2 = (r) => { if (/release\/record/.test(r.url()) && r.request().method() === 'POST') net2.push(r) }
  o.on('response', h2)
  await o.getByRole('button', { name: /^Record go/ }).first().click()
  await o.waitForTimeout(2500)
  o.off('response', h2)
  rec('G40', 'owner', 'All-green Record go records at once with no dialog', (await o.getByRole('alertdialog').count()) === 0 && net2[0] && net2[0].status() === 200 ? 'pass' : 'fail', net2[0] && net2[0].status())
})

test.afterAll(async () => {
  try {
    for (const pid of S.projects) await api(pages.owner, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'rg-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('RGSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
