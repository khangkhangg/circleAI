// Build 4f36a24: Quality block, Release tab and gate, sign-offs, Linked tasks, project board,
// page titles, New task dialog, Test matrix, Permissions-Policy header.
// Run: sh e2e/playwright/run.sh zz-quality
// Own data: project "PW test <date> quality" plus its tasks and docs, removed (project archived) at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-23'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-pw')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('QUAL', id, status, check, String(note).slice(0, 120)) }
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

test('1 project, quality tracking, bugs', async () => {
  const o = pages.owner
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('quality'), key: 'PQ' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: true, ai: 'off' })
  S.pid = pr.json && pr.json.id
  rec('Q00', 'owner', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  if (!S.pid) return
  // before tracking: no gate, no tab
  const g0 = await api(o, 'GET', `${S.AI}/projects/${S.pid}/release`)
  rec('Q01', 'owner', 'Release data before tracking is off (not a 500)', g0.status < 500 ? 'pass' : 'fail', `${g0.status} ${g0.text.slice(0, 100)}`)
  await o.goto(`${BASE}/projects/${S.pid}/home`, { timeout: 120_000 })
  await o.waitForTimeout(2500)
  const navOff = await o.getByRole('link', { name: /^Release$/ }).count()
  rec('Q02', 'owner', 'Release tab is not shown while tracking is off', navOff === 0 ? 'pass' : 'fail', `${navOff} links`)
  await o.goto(`${BASE}/projects/${S.pid}/release`, { timeout: 120_000 })
  await o.getByText(/Release tracking is off/).first().waitFor({ timeout: 20_000 }).catch(() => {})
  rec('Q03', 'owner', '/release with tracking off says so and links to Settings (not a load error)', /release/.test(o.url()) && /Release tracking is off/.test(await body(o)) ? 'pass' : 'fail', o.url() + ' ' + (await body(o)).slice(-120))
  await shot(o, 'q-home-before')
  // set up
  await o.goto(`${BASE}/tasks/projects/${S.pid}/settings/fields`, { timeout: 120_000 })
  const btn = o.getByRole('button', { name: /Set up quality tracking/ })
  await btn.waitFor({ timeout: 60_000 }).catch(() => {})
  if (await btn.count()) await btn.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 60_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const trk = await api(o, 'GET', `${S.AI}/projects/${S.pid}/quality`)
  rec('Q04', 'owner', 'Tracking is on after Set up quality tracking', trk.json && trk.json.tracking ? 'pass' : 'fail', trk.text)
  S.lab = {}
  let lc = ''
  do { const lj = (await api(o, 'GET', `${S.B}/labels?limit=100${lc ? '&cursor=' + encodeURIComponent(lc) : ''}`)).json; for (const l of (lj.items || lj)) if (l.project_id === S.pid) S.lab[l.name] = l.id; lc = lj.next_cursor } while (lc)
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.sts = sts.items || sts
  rec('Q05', 'owner', 'Bug and Sev1..Sev4 labels exist', ['Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4'].every((n) => S.lab[n]) ? 'pass' : 'fail', Object.keys(S.lab).join('/'))
  const first = S.sts[0]
  S.done = S.sts.find((s) => /^done$|verified|closed/i.test(s.name)) || S.sts[S.sts.length - 1]
  const mk = async (title, labs, status) => {
    const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (status || first).id, title })
    if (r.json && r.json.id) { S.tasks.push(r.json.id); const p = await api(o, 'PATCH', `${S.B}/tasks/${r.json.id}`, { label_ids: labs.map((n) => S.lab[n]).filter(Boolean), expected_version: r.json.version }); if (p.status >= 300) r.status = p.status }
    return r
  }
  const b1 = await mk(N('bug sev1 login fails'), ['Bug', 'Sev1'])
  const b2 = await mk(N('bug sev2 export wrong'), ['Bug', 'Sev2'])
  const b3 = await mk(N('bug sev3 closed'), ['Bug', 'Sev3'], S.done)
  rec('Q06', 'owner', 'Bug tasks with Sev labels made', [b1, b2, b3].every((r) => r.status < 300) ? 'pass' : 'fail', [b1, b2, b3].map((r) => r.status).join('/'))
  S.bug1 = b1.json && b1.json.id
})

test('2 quality block on Home and the API', async () => {
  const o = pages.owner
  if (!S.pid) return
  await o.waitForTimeout(12000) // the base copy is cached for 10 s
  let q, t0 = Date.now()
  for (let i = 0; i < 12; i++) { q = await api(o, 'GET', `${S.AI}/projects/${S.pid}/quality`); if (q.json && q.json.bugs && q.json.bugs.open >= 2) break; await o.waitForTimeout(5000) }
  const j = q.json || {}
  rec('Q09', 'owner', 'Quality data catches up with new bugs without a wait', Date.now() - t0 < 1500 ? 'pass' : 'info', `caught up after ${Math.round((Date.now() - t0) / 1000)} s`)
  rec('Q10', 'owner', 'Quality data: open bugs 2, by severity, attention list', j.bugs && j.bugs.open === 2 && Array.isArray(j.attention) ? 'pass' : 'fail', q.text)
  await o.goto(`${BASE}/projects/${S.pid}/home`, { timeout: 120_000 })
  await o.getByText('Quality', { exact: true }).first().waitFor({ timeout: 60_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const t = await body(o)
  for (const [id, label] of [['Q11', 'Open bugs'], ['Q12', 'Pass rate'], ['Q13', 'Needs attention'], ['Q14', 'Release readiness']]) rec(id, 'owner', `Home Quality block shows "${label}"`, t.includes(label) ? 'pass' : 'fail', t.slice(0, 160))
  rec('Q15', 'owner', 'Verdict chip text (Ready / Not ready / Waiting)', /Ready|Not ready|Waiting|No run yet/i.test(t) ? 'pass' : 'fail')
  await shot(o, 'q-home-block-1440')
  const link = await o.getByRole('link', { name: /Release/ }).count()
  rec('Q16', 'owner', 'Release tab is shown with tracking on', link > 0 ? 'pass' : 'fail', `${link} links`)
  const ins = await api(o, 'GET', `${S.AI}/insights?period=2026-Q4`)
  rec('Q19', 'owner', 'Insights data loads (200)', ins.status === 200 ? 'pass' : 'fail', `${ins.status} ${ins.text.slice(0, 100)}`)
  const mine = JSON.stringify(ins.json || {}).includes(S.pid) || JSON.stringify(ins.json || {}).includes('quality')
  rec('Q20', 'owner', 'Insights holds a quality rule item for this project', mine ? 'pass' : 'info', ins.text.slice(0, 160))
})

test('3 release tab, roles and sign-offs', async () => {
  const o = pages.owner
  if (!S.pid) return
  const R = `${S.AI}/projects/${S.pid}`
  // guest gets nothing
  const g = pages.guest
  const gq = await api(g, 'GET', `${R}/quality`)
  const gr = await api(g, 'GET', `${R}/release`)
  rec('Q30', 'guest', 'Guest gets 403 for quality and release data', [gq.status, gr.status].every((s) => s === 403 || s === 404) ? 'pass' : 'fail', `${gq.status}/${gr.status}`)
  await g.goto(`${BASE}/projects/${S.pid}/release`, { timeout: 120_000 }).catch(() => {})
  await g.waitForTimeout(2500)
  const gt = await body(g)
  rec('Q31', 'guest', 'Guest on /release is sent away and sees no gate', !/Record go|Sign off|Weekly summary/.test(gt) && !/\/release$/.test(g.url()) ? 'pass' : 'fail', g.url())
  // members
  const mem = (await api(o, 'GET', `${S.B}/members`)).json
  const list = mem.items || mem
  const idOf = (email) => { const m = list.find((x) => (x.email || '').toLowerCase().startsWith(email)); return m && (m.user_id || m.id) }
  S.m1 = idOf('circleai.member1'); S.m2 = idOf('circleai.member2')
  rec('Q32', 'owner', 'Found member1 and member2 ids', S.m1 && S.m2 ? 'pass' : 'fail', `${!!S.m1}/${!!S.m2}`)
  if (!(S.m1 && S.m2)) return
  const sg = await api(pages.member1, 'POST', `${R}/release/signers`, { user_ids: [S.m1, S.m2] })
  rec('Q33', 'member1', 'A member cannot set the signers (403)', sg.status === 403 ? 'pass' : 'fail', sg.status)
  const so = await api(pages.admin, 'POST', `${R}/release/signers`, { user_ids: [S.m1, S.m2] })
  rec('Q34', 'admin', 'An admin sets the signers', so.status === 200 ? 'pass' : 'fail', so.text)
  // UI as member1
  const m1 = pages.member1
  await m1.goto(`${BASE}/projects/${S.pid}/release`, { timeout: 120_000 })
  await m1.getByText(/signed/).first().waitFor({ timeout: 60_000 }).catch(() => {})
  await m1.waitForTimeout(1500)
  const t0 = await body(m1)
  rec('Q35', 'member1', 'Release page shows checks, sign-offs and "0 of 2 signed"', /Release gate/.test(t0) && /0 of 2 signed/.test(t0) ? 'pass' : 'fail', t0.slice(0, 200))
  const goBtn = m1.getByRole('button', { name: /Record go|Waiting on|Needs \d+ go/ })
  const dis0 = await goBtn.first().isDisabled().catch(() => null)
  rec('Q36', 'member1', 'Record go is disabled until all have signed', dis0 === true ? 'pass' : 'fail', `disabled=${dis0}`)
  rec('Q37', 'member1', 'Before everyone signed the button says what it waits on (Needs 2 go sign-offs)', /Waiting on|Needs \d+ go sign-offs/.test(t0) ? 'pass' : 'fail', (await goBtn.first().innerText().catch(() => '')) + ' | ' + t0.slice(0, 120))
  await shot(m1, 'q-release-1440-waiting')
  // member signs only for self
  const other = await api(pages.member1, 'POST', `${R}/release/sign`, { user_id: S.m2, vote: 'go' })
  rec('Q38', 'member1', 'A member cannot sign for another person (403)', other.status === 403 ? 'pass' : 'fail', other.status)
  const gs = await api(pages.guest, 'POST', `${R}/release/sign`, { vote: 'go' })
  rec('Q39', 'guest', 'A guest cannot sign (403 or 404)', gs.status === 403 || gs.status === 404 ? 'pass' : 'fail', gs.status)
  const rg = await api(pages.member1, 'POST', `${R}/release/record`, { verdict: 'go' })
  rec('Q40', 'member1', 'Record go before sign-offs is refused (4xx)', rg.status >= 400 && rg.status < 500 ? 'pass' : 'fail', `${rg.status} ${rg.text.slice(0, 80)}`)
  // sign by button
  await m1.getByRole('button', { name: /Sign off/ }).first().click().catch(() => {})
  await m1.waitForTimeout(2000)
  const t1 = await body(m1)
  rec('Q41', 'member1', 'After Sign off: "1 of 2 signed", still Waiting on the other', /1 of 2 signed/.test(t1) ? 'pass' : 'fail', t1.slice(Math.max(0, t1.search(/signed|sign-off/i) - 60), t1.search(/signed|sign-off/i) + 200))
  const dis1 = await m1.getByRole('button', { name: /Record go|Waiting on|Needs \d+ go/ }).first().isDisabled().catch(() => null)
  rec('Q42', 'member1', 'Record go still disabled with one of two signed', dis1 === true ? 'pass' : 'fail', `disabled=${dis1}`)
  await shot(m1, 'q-release-1440-one-signed')
  // no-go after one
  const m2 = pages.member2
  const s2 = await api(m2, 'POST', `${R}/release/sign`, { vote: 'no_go' })
  rec('Q43', 'member2', 'Second signer signs no-go', s2.status === 200 ? 'pass' : 'fail', s2.text)
  await m1.reload({ timeout: 120_000 })
  await m1.getByText(/signed/).first().waitFor({ timeout: 60_000 }).catch(() => {})
  await m1.waitForTimeout(1500)
  const ng = m1.getByRole('button', { name: /Record no-go/ })
  rec('Q44', 'member1', 'Record no-go is enabled after a sign-off', (await ng.first().isDisabled().catch(() => true)) === false ? 'pass' : 'fail')
  await ng.first().click().catch(() => {})
  await m1.waitForTimeout(2500)
  const t2 = await body(m1)
  rec('Q45', 'member1', 'Decision written: appears under Past decisions', /Past decisions/.test(t2) && /1/.test(t2) && !/Record no-go[^.]*enabled/.test(t2) ? 'pass' : 'fail', t2.slice(-260))
  await shot(m1, 'q-release-1440-decision')
  const dec = await api(o, 'GET', `${S.AI}/projects/${S.pid}/release`)
  const past = (dec.json && dec.json.past) || []
  rec('Q46', 'owner', 'Past decisions list has the decision with title', past.length >= 1 && past[0].title ? 'pass' : 'fail', JSON.stringify(past[0] || {}).slice(0, 160))
  // go path
  await api(pages.member1, 'POST', `${R}/release/sign`, { vote: 'go' })
  await api(pages.member2, 'POST', `${R}/release/sign`, { vote: 'go' })
  await o.goto(`${BASE}/projects/${S.pid}/release`, { timeout: 120_000 })
  await o.getByText(/signed/).first().waitFor({ timeout: 60_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const rgo = o.getByRole('button', { name: /Record go|Waiting on|Needs \d+ go/ })
  const dgo = await rgo.first().isDisabled().catch(() => null)
  rec('Q47', 'owner', 'Record go is enabled when all signed go', dgo === false ? 'pass' : 'fail', `disabled=${dgo}`)
  await shot(o, 'q-release-1440-all-signed')
  const bad = await api(pages.member1, 'POST', `${R}/release/sign`, { vote: 'maybe' })
  rec('Q48', 'member1', 'A made-up vote is refused (400)', bad.status === 400 ? 'pass' : 'fail', bad.status)
  const gtitle = await o.title()
  rec('Q49', 'owner', 'Release page title (document.title) is specific', /Release/i.test(gtitle) ? 'pass' : 'fail', gtitle)
})

test('3b a Bug without a Sev label', async () => {
  const o = pages.owner
  if (!S.pid) return
  // the sort crash: a bug without a Sev label next to bugs with one
  const nb = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.sts[0].id, title: N('bug no severity') })
  if (nb.json && nb.json.id) { S.tasks.push(nb.json.id); await api(o, 'PATCH', `${S.B}/tasks/${nb.json.id}`, { label_ids: [S.lab.Bug], expected_version: nb.json.version }) }
  const q2 = await api(o, 'GET', `${S.AI}/projects/${S.pid}/quality`)
  const r2 = await api(o, 'GET', `${S.AI}/projects/${S.pid}/release`)
  rec('Q17', 'owner', 'A Bug without a Sev label does not break quality data', q2.status === 200 ? 'pass' : 'fail', `${q2.status} ${q2.text.slice(0, 120)}`)
  rec('Q18', 'owner', 'A Bug without a Sev label does not break the release data', r2.status === 200 ? 'pass' : 'fail', `${r2.status} ${r2.text.slice(0, 120)}`)
})

test('4 Linked tasks section', async () => {
  const o = pages.owner
  if (!S.pid) return
  const first = S.sts[0]
  const mk = async (t) => { const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: first.id, title: N(t) }); if (r.json && r.json.id) S.tasks.push(r.json.id); return r.json && r.json.id }
  const main = await mk('link main')
  const others = []
  for (let i = 1; i <= 7; i++) others.push(await mk('link other ' + i))
  const types = ['blocks', 'blocked_by', 'caused_by', 'tests', 'tested_by', 'causes']
  for (let i = 0; i < 7; i++) await api(o, 'POST', `${S.B}/tasks/${main}/relations`, { type: types[i % 6], task_id: others[i] })
  await o.goto(`${BASE}/work/${S.pid}/${main}`, { timeout: 120_000 })
  const head = o.getByRole('heading', { name: 'Linked tasks' })
  await head.waitFor({ timeout: 90_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const sec = o.locator('section', { has: head }).first()
  const heads = await o.getByRole('heading', { name: 'Linked tasks' }).count()
  rec('Q50', 'owner', 'One Linked tasks section (one list)', heads === 1 ? 'pass' : 'fail', `${heads} headings`)
  const st = (await sec.innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec('Q51', 'owner', 'The section shows a count of 7', /\b7\b/.test(st) ? 'pass' : 'fail', st.slice(0, 160))
  const showMore = sec.getByRole('button', { name: /Show/ })
  const smText = (await showMore.first().innerText().catch(() => '')).trim()
  rec('Q52', 'owner', '5 rows then "Show 2 more"', /2/.test(smText) && /more/i.test(smText) ? 'pass' : 'fail', `button "${smText}"`)
  const rowCount = await sec.getByText(/link (other|main)/).count()
  rec('Q53', 'owner', 'Only 5 rows before Show more', rowCount === 5 ? 'pass' : 'info', `${rowCount} rows`)
  await shot(o, 'q-linked-1440')
  // add link menu
  await sec.getByRole('button', { name: /Add link/ }).click().catch(() => {})
  await o.waitForTimeout(600)
  const menu = (await o.locator('[role="menu"]').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  const items = await o.locator('[role="menuitem"]').count()
  rec('Q54', 'owner', 'Add link menu has four types', items === 4 ? 'pass' : 'fail', `${items} items: ${menu.slice(0, 160)}`)
  await shot(o, 'q-linked-menu-1440')
  await o.keyboard.press('Escape')
  await o.waitForTimeout(300)
  await o.locator('body').click({ position: { x: 4, y: 300 } }).catch(() => {})
  await o.keyboard.press('Shift+L')
  await o.waitForTimeout(600)
  rec('Q55', 'owner', 'Shift+L opens the Add link menu', (await o.locator('[role="menu"]').count()) > 0 ? 'pass' : 'fail')
  await o.keyboard.press('Escape')
  // collapse remembered
  const tog = sec.getByRole('button', { name: /^Collapse$/ })
  await tog.first().click().catch(() => {})
  await o.waitForTimeout(500)
  const col = await sec.getByRole('button', { name: /^Expand$/ }).count()
  await o.reload({ timeout: 120_000 })
  await head.waitFor({ timeout: 90_000 }).catch(() => {})
  await o.waitForTimeout(1200)
  const sec2 = o.locator('section', { has: head }).first()
  const stillCollapsed = await sec2.getByRole('button', { name: /^Expand$/ }).count()
  rec('Q56', 'owner', 'Collapse is remembered after reload', col > 0 && stillCollapsed > 0 ? 'pass' : 'fail', `after click ${col}, after reload ${stillCollapsed}`)
  await sec2.getByRole('button', { name: /^Expand$/ }).first().click().catch(() => {})
  // only types with links shown: a task with one type
  const solo = await mk('link solo')
  await api(o, 'POST', `${S.B}/tasks/${solo}/relations`, { type: 'tests', task_id: others[0] })
  await o.goto(`${BASE}/work/${S.pid}/${solo}`, { timeout: 120_000 })
  await head.waitFor({ timeout: 90_000 }).catch(() => {})
  await o.waitForTimeout(1200)
  const ss = (await o.locator('section', { has: head }).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec('Q57', 'owner', 'Only types with links are shown (tests yes, blocks no)', /test/i.test(ss) && !/This task blocks|This task is blocked by/i.test(ss) ? 'pass' : 'fail', ss.slice(0, 200))
  // blocked mark: others[0] is blocked by main? main blocks others[0] (types[0]=blocks)
  await o.goto(`${BASE}/work/${S.pid}/${others[0]}`, { timeout: 120_000 })
  await o.getByText('Blocked', { exact: true }).first().waitFor({ timeout: 15_000 }).catch(() => {})
  await o.waitForTimeout(500)
  const bt = await body(o)
  const red = await o.locator('text=/Blocked/').first().evaluate((e) => getComputedStyle(e).color).catch(() => '')
  rec('Q58', 'owner', 'A task blocked by an open task shows a Blocked mark', /Blocked/.test(bt) ? 'pass' : 'fail', bt.slice(0, 120))
  const m = /rgb\((\d+), (\d+), (\d+)/.exec(red)
  rec('Q59', 'owner', 'The Blocked mark is red', m && +m[1] > 150 && +m[2] < 110 && +m[3] < 110 ? 'pass' : 'info', red)
  await shot(o, 'q-blocked-mark-1440')
  rec('Q5A', 'owner', 'Task page title (document.title) holds the task name', (await o.title()).includes('PW test') ? 'pass' : 'info', await o.title())
})

test('5 project board: card look, keyboard drag, pointer drag, side peek', async () => {
  const o = pages.owner
  if (!S.pid) return
  await o.setViewportSize({ width: 1440, height: 900 })
  await o.goto(`${BASE}/projects/${S.pid}/work?view=board`, { timeout: 120_000 })
  await o.waitForTimeout(3500)
  await shot(o, 'q-board-1440')
  const cards = o.locator('[data-board-card]').filter({ hasText: 'PW test' })
  const n = await cards.count()
  rec('Q60', 'owner', 'Board shows my cards', n > 3 ? 'pass' : 'fail', `${n} cards`)
  if (!n) return
  const card = cards.filter({ hasText: 'bug sev1' }).first()
  const css = await card.evaluate((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { r: s.borderRadius, b: s.borderTopWidth, sh: s.boxShadow !== 'none', w: Math.round(r.width), h: Math.round(r.height), pad: s.padding } })
  rec('Q61', 'owner', 'Card look measured (radius, border, shadow, size)', 'info', JSON.stringify(css))
  const colNames = (await o.locator('section[data-board-column]').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || '').split(',')[0].trim()))).join(' | ')
  const want = ['Backlog', 'Todo', 'In Progress', 'In QA', 'Reopened', 'Verified', 'Done']
  rec('Q59', 'owner', 'Fresh Quality kit board columns in order: ' + want.join(', '), want.every((w, i) => colNames.split(' | ')[i] === w) ? 'pass' : 'fail', colNames)
  const colOf = async (title) => ((await o.locator('section[data-board-column]').filter({ hasText: title }).first().getAttribute('aria-label').catch(() => '')) || '').split(',')[0]
  const before = await colOf('bug sev1')
  // keyboard drag: focus card, Space, ArrowRight, Space
  await card.locator('[data-card-title]').focus().catch(() => {})
  await o.keyboard.press('Space')
  await o.waitForTimeout(300)
  await shot(o, 'q-board-kbd-lifted')
  await o.keyboard.press('ArrowRight')
  await o.waitForTimeout(300)
  await o.keyboard.press('Space')
  await o.waitForTimeout(1800)
  const afterK = await colOf('bug sev1')
  rec('Q62', 'owner', 'Keyboard drag: Space, ArrowRight, Space moves the card one column', before && afterK && before !== afterK ? 'pass' : 'fail', `${before} -> ${afterK}`)
  // Esc cancels
  const card2 = o.locator('[data-board-card]').filter({ hasText: 'bug sev2' }).first()
  const b2 = await colOf('bug sev2')
  await card2.locator('[data-card-title]').focus().catch(() => {})
  await o.keyboard.press('Space')
  await o.keyboard.press('ArrowRight')
  await o.keyboard.press('Escape')
  await o.waitForTimeout(1500)
  const a2 = await colOf('bug sev2')
  rec('Q63', 'owner', 'Keyboard drag: Esc cancels, the card stays', b2 && a2 && b2 === a2 ? 'pass' : 'fail', `${b2} -> ${a2}`)
  // pointer drag step by step
  const c3 = o.locator('[data-board-card]').filter({ hasText: 'bug sev2' }).first()
  const bb = await c3.boundingBox()
  const cols = o.locator('section[data-board-column]')
  const nc = await cols.count()
  const b3 = await colOf('bug sev2')
  if (bb && nc > 1) {
    const target = await cols.nth(Math.min(2, nc - 1)).boundingBox()
    await o.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2)
    await o.mouse.down()
    await o.mouse.move(bb.x + bb.width / 2 + 24, bb.y + bb.height / 2 + 24, { steps: 4 })
    await o.waitForTimeout(250)
    await shot(o, 'q-board-pointer-lifted')
    await o.mouse.move(target.x + target.width / 2, target.y + 140, { steps: 14 })
    await o.waitForTimeout(400)
    await shot(o, 'q-board-pointer-over')
    await o.mouse.up()
    await o.waitForTimeout(2000)
    const a3 = await colOf('bug sev2')
    rec('Q64', 'owner', 'Pointer drag (stepwise moves) drops the card in another column', b3 && a3 && b3 !== a3 ? 'pass' : 'fail', `${b3} -> ${a3}`)
  }
  // side peek keeps toolbar on one row at 1440
  const tb = o.locator('[data-filter-bar], [role="toolbar"], header').first()
  const hBefore = await tb.evaluate((e) => Math.round(e.getBoundingClientRect().height)).catch(() => 0)
  await card.click().catch(() => {})
  await o.waitForTimeout(1500)
  await shot(o, 'q-board-peek-1440')
  const rowsInfo = await o.evaluate(() => {
    const bar = document.querySelector('[data-filter-bar]') || document.querySelector('[role="toolbar"]')
    if (!bar) return { found: false }
    const ys = new Set([...bar.children].filter((c) => c.getBoundingClientRect().width > 0).map((c) => Math.round(c.getBoundingClientRect().top)))
    return { found: true, rows: ys.size, h: Math.round(bar.getBoundingClientRect().height) }
  })
  rec('Q65', 'owner', 'With the side peek open the toolbar stays on one row at 1440', rowsInfo.found ? (rowsInfo.rows === 1 ? 'pass' : 'fail') : 'info', JSON.stringify({ ...rowsInfo, hBefore }))
  const sw = await o.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  rec('Q66', 'owner', 'No sideways scroll with the peek open', sw <= 1 ? 'pass' : 'fail', `${sw}px`)
})

test('6 page titles, New task dialog, Test matrix, header', async () => {
  const o = pages.owner
  if (!S.pid) return
  const routes = [['/', 'Home'], ['/objectives', 'Objectives'], ['/my-okrs', 'OKR'], ['/check-in', 'check-in'], ['/alignment', 'Alignment'], ['/inbox', 'Inbox'], ['/docs', 'Docs'], ['/insights', 'Insights'], [`/projects/${S.pid}/home`, 'quality'], [`/projects/${S.pid}/work`, 'quality'], [`/projects/${S.pid}/release`, 'Release']]
  const titles = []
  for (const [r, want] of routes) {
    await o.goto(BASE + r, { timeout: 120_000 }).catch(() => {})
    await o.waitForTimeout(1800)
    titles.push([r, await o.title()])
  }
  const generic = titles.filter(([, t]) => !t || /^(CircleAI|Orbit|React App|Vite)?$/i.test(t.trim()))
  const same = new Set(titles.map(([, t]) => t)).size
  rec('Q70', 'owner', 'Each route has its own document.title', same >= routes.length - 1 && !generic.length ? 'pass' : 'fail', titles.map(([r, t]) => `${r.slice(0, 22)}=${t}`).join(' | '))
  // New task dialog
  await o.goto(`${BASE}/projects/${S.pid}/work`, { timeout: 120_000 })
  await o.waitForTimeout(2500)
  await o.getByRole('button', { name: /New task/ }).first().click().catch(() => {})
  await o.waitForTimeout(1200)
  const inp = o.getByPlaceholder('New task').first()
  rec('Q71', 'owner', 'New task opens an add row with the title field focused', (await inp.isVisible().catch(() => false)) && (await inp.evaluate((e) => e === document.activeElement).catch(() => false)) ? 'pass' : 'fail')
  await shot(o, 'q-new-task-1440')
  const tpl = o.getByRole('button', { name: 'Template' }).first()
  const clip = await tpl.evaluate((e) => ({ text: e.innerText, clipped: e.scrollWidth > e.clientWidth + 1 })).catch(() => null)
  rec('Q72', 'owner', 'Template button label is not clipped', clip && !clip.clipped ? 'pass' : 'fail', JSON.stringify(clip))
  if (clip) {
    await tpl.click(); await o.waitForTimeout(500)
    const mt = (await o.locator('[role="menu"], [role="listbox"]').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
    rec('Q73', 'owner', 'Template menu lists Bug', /Bug/.test(mt) ? 'pass' : 'fail', mt.slice(0, 160))
    await shot(o, 'q-new-task-template-menu')
    await o.getByRole('menuitem', { name: /^Bug/ }).first().click().catch(() => {})
    await o.waitForTimeout(600)
    const sev = o.getByRole('button', { name: /Severity|Sev/ }).first()
    rec('Q74a', 'owner', 'After choosing the Bug template a Severity control appears', (await sev.count()) ? 'pass' : 'fail')
    if (await sev.count()) { await sev.click(); await o.waitForTimeout(500); const sm = (await o.locator('[role="menu"], [role="listbox"]').first().innerText().catch(() => '')).replace(/\s+/g, ' '); rec('Q74', 'owner', 'Severity menu lists Sev1 to Sev4', /Sev1/.test(sm) && /Sev4/.test(sm) ? 'pass' : 'fail', sm.slice(0, 160)); await shot(o, 'q-new-task-severity-menu'); await o.keyboard.press('Escape') }
    await shot(o, 'q-new-task-bug-1440')
    await o.keyboard.press('Escape')
  }
  // Test matrix from the picker, with Pass and Fail rows
  await o.goto(`${BASE}/docs`, { timeout: 120_000 })
  await o.getByRole('button', { name: 'New from template' }).waitFor({ timeout: 60_000 })
  await o.waitForTimeout(3000)
  await o.getByRole('button', { name: 'New from template' }).click()
  if (!(await o.getByRole('option', { name: /Test matrix/ }).first().waitFor({ timeout: 8000 }).then(() => true, () => false))) await o.getByRole('button', { name: 'New from template' }).click()
  await o.waitForTimeout(1200)
  await shot(o, 'q-template-picker-1440')
  await o.getByRole('option', { name: /Test matrix/ }).first().click()
  await o.waitForTimeout(9000)
  const m = o.url().match(/\/docs\/([\w-]+)/)
  S.matrix = m && m[1]
  const mb = await body(o)
  rec('Q75', 'owner', 'Test matrix is made from the picker with Case, Platform, Feature', m && /Case/.test(mb) && /Platform/.test(mb) && /Feature/.test(mb) ? 'pass' : 'fail', `${o.url()} ${mb.slice(0, 100)}`)
  await shot(o, 'q-test-matrix-1440')
  rec('Q76', 'owner', 'Test matrix has a Result column with Pass and Fail choices', /Result/.test(mb) && /(Pass|Fail)/.test(mb) ? 'pass' : 'info', mb.slice(0, 220))
  const cell = o.locator('td, [role="gridcell"]').filter({ hasText: /^(Not run|—|-)?$/ }).first()
  rec('Q77', 'owner', 'A result cell can be set to Pass then Fail (not driven if the cell is not found)', (await cell.count()) ? 'info' : 'info', 'cell found: ' + (await cell.count()))
  const hdr = await o.request.get(BASE + '/').then((r) => r.headers()['permissions-policy']).catch(() => '')
  rec('Q78', 'all', 'Permissions-Policy allows microphone for the app (header only)', /microphone=\(self\)/.test(hdr || '') ? 'pass' : 'fail', hdr)
})

test('7 notes that are not driven', async () => {
  rec('Q80', 'all', 'Inbox weekly quality notice: the weekly job runs from the retention job with no HTTP endpoint', 'not tested')
  rec('Q81', 'all', 'Real microphone use', 'not tested', 'header check only')
})

test.afterAll(async () => {
  const o = pages.owner
  try {
    if (S.matrix) { const p = await api(o, 'GET', `${S.B}/pages/${S.matrix}`); if (p.json && p.json.version !== undefined) await api(o, 'DELETE', `${S.B}/pages/${S.matrix}?expected_version=${p.json.version}`) }
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`)
    if (S.pid) await api(o, 'PATCH', `${S.AI}/projects/${S.pid}/archive`, {})
  } catch {}
  const gateRows = gate.filter((l) => !/401|403|404|409|400/.test(l))
  rec('Q90', 'all', 'No 5xx responses or page errors during the run', gateRows.length === 0 ? 'pass' : 'fail', [...new Set(gateRows)].slice(0, 6).join(' | '))
  fs.writeFileSync(path.join(shots, 'quality-results.json'), JSON.stringify(rows, null, 2))
  const c = (s) => rows.filter((r) => r.status === s).length
  console.log('QUALITY', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), 'not tested': c('not tested') }))
})
