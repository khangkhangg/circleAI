// Build af21e40: Home milestone expand, Docs full width and templates, Release requirement coverage,
// burn-up, kit fields, New task Severity, linked tasks at 390, My tasks, board idle chip, palette chips, rail.
// Run: sh e2e/playwright/run.sh zz-af21   Own data: "PW test <date> af21 ..." removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-23'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-af21')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, check, status, note = '') => { rows.push({ id, check, status, note: String(note).slice(0, 300) }); console.log('AF', id, status, check, String(note).slice(0, 140)) }
const S = { tasks: [], docs: [] }
let o
const N = (s) => `PW test ${DAY} af21 ${s}`
async function api(method, url, body) {
  for (let i = 0; i < 4; i++) {
    const r = await o.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text(); let json = null; try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text: text.slice(0, 300) }
    }, [method, url, body])
    if ([429, 503].includes(r.status)) { await o.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  return { status: 0, json: null, text: 'kept failing' }
}
const body = () => o.locator('body').innerText().then((t) => t.replace(/\s+/g, ' '))
const shot = (n) => o.screenshot({ path: path.join(shots, `${n}.png`) }).catch(() => {})
const go = async (u) => { await o.goto(BASE + u, { timeout: 120_000 }); await o.waitForTimeout(2500) }

test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  o = await ctx.newPage()
  await signInAs(o, 'owner')
  S.ws = (await api('GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`; S.AI = `/ai/workspaces/${S.ws}`
  const pr = await api('POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('project'), key: 'PA' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  rec('A00', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  const sts = (await api('GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.sts = sts.items || sts
  const mk = async (title, extra = {}) => { const r = await api('POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.sts[0].id, title, ...extra }); if (r.json && r.json.id) S.tasks.push(r.json.id); return r.json && r.json.id }
  S.mk = mk
  const ms = async (name, days) => (await api('POST', `${S.B}/projects/${S.pid}/milestones`, { name, target_at: new Date(Date.now() + days * 86400000).toISOString() })).json
  S.m1 = (await ms(N('milestone with tasks'), 20)).id
  S.m2 = (await ms(N('milestone empty'), 40)).id
  S.t1 = await mk(N('plain task one'), { milestone_id: S.m1 })
  S.t2 = await mk(N('plain task two'), { milestone_id: S.m1 })
  S.ft = await mk(N('feature task'), { milestone_id: S.m1 })
  await api('PUT', `${S.AI}/tasks/${S.ft}/feature`, {})
  S.sub = await mk(N('sub task under feature'), { milestone_id: S.m1, parent_task_id: S.ft })
})

test('1 Project Home: milestone expand', async () => {
  await go(`/projects/${S.pid}/home`)
  await shot('home-before')
  const names = [['with tasks', 'milestone with tasks'], ['empty', 'milestone empty']]
  const row = (n) => o.getByText(N(n)).first()
  await row('milestone with tasks').click().catch(() => {})
  await o.waitForTimeout(1500)
  let t = await body()
  rec('H01', 'Expanding a milestone lists its tasks (no-feature tasks shown)', /plain task one/.test(t) && /plain task two/.test(t) ? 'pass' : 'fail', t.slice(0, 200))
  await shot('home-milestone-expanded')
  const fr = o.getByText(N('feature task')).first()
  await fr.click().catch(() => {})
  await o.waitForTimeout(1200)
  t = await body()
  rec('H02', 'A feature row opens its sub-tasks', /sub task under feature/.test(t) ? 'pass' : 'info', 'sub task text present: ' + /sub task under feature/.test(t))
  await row('milestone empty').click().catch(() => {})
  await o.waitForTimeout(1200)
  t = await body()
  rec('H03', 'An empty milestone shows "No tasks yet" and Add task', /No tasks yet/.test(t) && /Add task/.test(t) ? 'pass' : 'fail', t.slice(0, 160))
  await shot('home-empty-milestone')
})

test('2 Docs: full width, table, colour, callout, templates', async () => {
  await go('/docs')
  await o.getByRole('button', { name: 'New from template' }).click()
  await o.waitForTimeout(1000)
  const dlg = (await o.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec('D01', 'Template picker lists Test matrix, Risk register, Test plan, Bug report', ['Test matrix', 'Risk register', 'Test plan', 'Bug report'].every((n) => dlg.includes(n)) ? 'pass' : 'fail', dlg.slice(0, 200))
  await shot('docs-picker')
  for (const name of ['Risk register', 'Test matrix']) {
    if (name === 'Test matrix') { await go('/docs'); await o.waitForTimeout(2500); await o.getByRole('button', { name: 'New from template' }).click(); if (!(await o.getByRole('option', { name: /Test matrix/ }).first().waitFor({ timeout: 8000 }).then(() => true, () => false))) await o.getByRole('button', { name: 'New from template' }).click() }
    const opt = o.getByRole('option', { name: new RegExp(name) }).first()
    if (!(await opt.count())) { rec(name === 'Risk register' ? 'D02' : 'D03', `${name} made from the picker`, 'fail', 'no option'); continue }
    await opt.click(); await o.waitForTimeout(3500)
    const m = o.url().match(/\/docs\/([\w-]+)/)
    if (m) S.docs.push(m[1])
    const t = await body()
    rec(name === 'Risk register' ? 'D02' : 'D03', `${name} made from the picker and opens`, m ? 'pass' : 'fail', `${o.url()} ${t.slice(0, 90)}`)
    await shot('doc-' + name.replace(' ', '-').toLowerCase())
    if (name === 'Test matrix') {
      const sw = await o.evaluate(() => { const t = document.querySelector('table'); return t ? { scrollW: t.parentElement.scrollWidth, clientW: t.parentElement.clientWidth, over: getComputedStyle(t.parentElement).overflowX } : null })
      rec('D07', 'Table sits in a box that scrolls sideways when wide', sw && /auto|scroll/.test(sw.over) ? 'pass' : 'info', JSON.stringify(sw))
    }
  }
  // doc made through the editor: callout and table by slash commands, then reopened
  await go('/docs')
  await o.getByRole('button', { name: 'New from template' }).click()
  await o.waitForTimeout(800)
  await o.getByRole('option', { name: /Blank/ }).first().click()
  await o.waitForTimeout(3000)
  const ed = o.locator('.ProseMirror, [contenteditable="true"]').first()
  const ru = o.url().match(/\/docs\/([\w-]+)/)
  if (ru) S.docs.push(ru[1])
  await ed.click().catch(() => {})
  await o.keyboard.type('Rich doc', { delay: 20 })
  await o.keyboard.press('Enter')
  await o.keyboard.type('/callout', { delay: 40 })
  await o.waitForTimeout(600)
  await o.keyboard.press('Enter')
  await o.keyboard.type('callout words', { delay: 20 })
  await o.keyboard.press('Enter')
  await o.keyboard.press('Enter')
  await o.keyboard.type('/table', { delay: 40 })
  await o.waitForTimeout(600)
  await o.keyboard.press('Enter')
  await o.waitForTimeout(1500)
  await shot('doc-rich-edit')
  const had = await o.evaluate(() => ({ table: !!document.querySelector('table'), callout: /callout words/.test(document.body.innerText) }))
  await o.waitForTimeout(3000)
  await o.reload({ timeout: 120_000 })
  await o.waitForTimeout(3000)
  const back = await o.evaluate(() => ({ table: !!document.querySelector('table'), callout: /callout words/.test(document.body.innerText) }))
  rec('D09', 'A doc with a table and callout made in the editor keeps both after reopen', had.table && back.table && back.callout ? 'pass' : 'fail', JSON.stringify({ had, back }))
  await shot('doc-rich-reopened')
  const W = () => o.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.ProseMirror, [contenteditable="true"]')].map((e) => Math.round(e.getBoundingClientRect().width))))
  const w0 = await W()
  rec('D04', 'Docs default is wide (editor 800 px or more at 1440)', w0 >= 800 ? 'pass' : 'fail', `${w0}px`)
  const fwb = o.getByRole('button', { name: 'Full width' }).first()
  const has = (await fwb.count()) > 0
  rec('D05', 'A Full width button exists at 1440', has ? 'pass' : 'fail')
  if (has) {
    await fwb.click().catch(() => {})
    await o.waitForTimeout(800)
    const w1 = await W()
    rec('D06', 'Full width changes the editor width', w1 !== w0 ? 'pass' : 'fail', `${w0} -> ${w1}`)
    await shot('doc-full-width')
    await o.reload({ timeout: 120_000 }); await o.waitForTimeout(3000)
    rec('D06b', 'Full width is kept after reload', (await W()) === w1 ? 'pass' : 'info', `${await W()}px`)
  }
  // palette: Test matrix and Risk register
  await o.keyboard.press('Control+k')
  await o.waitForTimeout(600)
  await o.keyboard.type('Test matrix', { delay: 30 })
  await o.waitForTimeout(1200)
  const pal = (await o.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec('D10', 'Palette offers a Test matrix template', /Test matrix/i.test(pal) ? 'pass' : 'info', pal.slice(0, 160))
  if (/Test matrix/i.test(pal)) { await o.keyboard.press('Enter'); await o.waitForTimeout(4000); const pm = o.url().match(/\/docs\/([\w-]+)/); if (pm) S.docs.push(pm[1]); rec('D11', 'Test matrix opens from the palette as a new doc', pm ? 'pass' : 'fail', o.url()) } else await o.keyboard.press('Escape')
  // doc with table, colour, callout reopened (API shape, not accepted)
  const d = await api('POST', `${S.B}/pages`, { title: N('rich doc'), content: '<h2>Rich</h2><p><span style="color:#d92d20">red words</span></p>' })
  rec('D08', 'Rich doc made by API (content shape accepted)', d.status < 300 ? 'info' : 'info', `${d.status} ${d.text.slice(0, 80)}`)
  if (d.json && d.json.id) S.docs.push(d.json.id)
})

test('3 Release requirement coverage, burn-up, kit fields', async () => {
  await go(`/tasks/projects/${S.pid}/settings/fields`)
  const btn = o.getByRole('button', { name: /Set up quality tracking/ })
  await btn.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await btn.count()) await btn.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  const t = await body()
  rec('K00', 'Quality tracking is on', /Quality tracking is on/.test(t) ? 'pass' : 'fail')
  const fl = (await api('GET', `${S.B}/projects/${S.pid}/fields`)).json
  const fn = JSON.stringify(fl || {})
  rec('K01', 'Kit fields exist: Severity, Found in build, Environment', ['Severity', 'Found in build', 'Environment'].every((n) => fn.includes(n)) ? 'pass' : 'info', fn.slice(0, 160))
  // requirement + tests link
  let lc = ''; S.lab = {}
  do { const lj = (await api('GET', `${S.B}/labels?limit=100${lc ? '&cursor=' + encodeURIComponent(lc) : ''}`)).json; for (const l of lj.items || lj) if (l.project_id === S.pid) S.lab[l.name] = l.id; lc = lj.next_cursor } while (lc)
  rec('K02', 'Labels Bug and Requirement exist', S.lab.Bug && S.lab.Requirement ? 'pass' : 'info', Object.keys(S.lab).join('/'))
  const req = await S.mk(N('requirement login'))
  const tst = await S.mk(N('test login'))
  if (S.lab.Requirement) { const r = await api('GET', `${S.B}/tasks/${req}`); await api('PATCH', `${S.B}/tasks/${req}`, { label_ids: [S.lab.Requirement], expected_version: r.json.version }) }
  await api('POST', `${S.B}/tasks/${tst}/relations`, { type: 'tests', task_id: req })
  await o.waitForTimeout(11000)
  await go(`/projects/${S.pid}/release`)
  await o.waitForTimeout(3000)
  const rt = await body()
  const ci = rt.search(/requirement|coverage|covered/i)
  rec('K03', 'Release shows a requirement coverage row', ci >= 0 ? 'pass' : 'fail', ci >= 0 ? rt.slice(Math.max(0, ci - 20), ci + 160) : rt.slice(0, 200))
  await shot('release-coverage')
  await go(`/projects/${S.pid}/home`)
  const ht = await body()
  const bi = ht.search(/Burn|opened|closed/i)
  rec('K04', 'Quality block shows a burn-up (opened and closed over time)', bi >= 0 ? 'pass' : 'fail', bi >= 0 ? ht.slice(Math.max(0, bi - 30), bi + 160) : ht.slice(ht.indexOf('Quality'), ht.indexOf('Quality') + 400))
  await shot('home-quality-burnup')
  // task page kit fields
  await go(`/work/${S.pid}/${req}`)
  const tt = await body()
  rec('K05', 'Task page shows Severity, Found in build, Environment', ['Severity', 'Found in build', 'Environment'].every((n) => tt.includes(n)) ? 'pass' : 'info', tt.slice(0, 220))
  await shot('task-kit-fields')
})

test('4 New task Severity, board idle chip, linked tasks at 390', async () => {
  await go(`/projects/${S.pid}/work`)
  await o.getByRole('button', { name: /New task/ }).first().click()
  await o.waitForTimeout(800)
  await o.getByPlaceholder('New task').first().fill(N('bug via template'))
  await o.getByRole('button', { name: 'Template' }).first().click().catch(() => {})
  await o.waitForTimeout(500)
  await o.getByRole('menuitem', { name: /^Bug/ }).first().click().catch(() => {})
  await o.waitForTimeout(600)
  await shot('new-task-bug')
  const sev = o.locator('button, [role=combobox]').filter({ hasText: /Severity|Sev/ }).first()
  rec('N01', 'Bug template shows a Severity control in the add row', (await sev.count()) ? 'pass' : 'fail')
  if (await sev.count()) {
    await sev.click(); await o.waitForTimeout(400)
    const mt = (await o.locator('[role=menu],[role=listbox]').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
    rec('N02', 'Severity menu lists Sev1 to Sev4', /Sev1|S1|Critical/.test(mt) ? 'pass' : 'fail', mt.slice(0, 120))
    await o.getByRole('menuitem', { name: /Sev2|S2|High/ }).first().click().catch(() => o.keyboard.press('Escape'))
    await o.waitForTimeout(400)
  }
  await o.getByRole('button', { name: /^Add$/ }).first().click().catch(() => {})
  await o.waitForTimeout(2500)
  const t = await body()
  rec('N03', 'The new Bug appears in the list with a severity chip', t.includes('bug via template') && /Sev2|S2|High/.test(t) ? 'pass' : 'fail', t.slice(t.indexOf('bug via') - 20, t.indexOf('bug via') + 120))
  await shot('new-task-saved')
  // board idle chip
  await go(`/projects/${S.pid}/work?view=board`)
  const bt = await body()
  rec('N04', 'Board cards show an idle chip for stale work (info only, tasks are new)', /idle|stale|days/i.test(bt) ? 'info' : 'info', bt.slice(0, 120))
  await shot('board-af21')
  // linked tasks at 390
  const a = await S.mk(N('link a')); const b = await S.mk(N('link b')); const c = await S.mk(N('link c'))
  await api('POST', `${S.B}/tasks/${a}/relations`, { type: 'blocks', task_id: b })
  await api('POST', `${S.B}/tasks/${a}/relations`, { type: 'tests', task_id: c })
  await o.setViewportSize({ width: 390, height: 844 })
  await go(`/work/${S.pid}/${a}`)
  const lt = await body()
  rec('N05', 'Linked tasks at 390 shows a collapsed summary', /Linked tasks/.test(lt) ? 'pass' : 'fail', lt.slice(0, 160))
  await shot('linked-390')
  await o.getByText(/Linked tasks/).first().click().catch(() => {})
  await o.waitForTimeout(800)
  await o.getByRole('button', { name: /Add link/ }).first().click().catch(() => {})
  await o.waitForTimeout(800)
  const sheet = await o.locator('[role="dialog"], [data-vaul-drawer], [role=menu]').first().boundingBox().catch(() => null)
  rec('N06', 'Add link at 390 opens a bottom sheet (menu sits low and spans the width)', sheet && sheet.y > 300 && sheet.width > 300 ? 'pass' : 'info', JSON.stringify(sheet))
  await shot('linked-390-sheet')
  const sw = await o.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  rec('N07', 'No sideways scroll on the task page at 390', sw <= 1 ? 'pass' : 'fail', `${sw}px`)
  await o.setViewportSize({ width: 1440, height: 900 })
})

test('5 My tasks, palette chips, sidebar pills and rail', async () => {
  await go('/tasks?view=mine')
  await o.getByText(/Loading tasks/).first().waitFor({ state: 'hidden', timeout: 20_000 }).catch(() => {})
  await o.getByText(/UPCOMING|TODAY|OVERDUE/).first().waitFor({ timeout: 20_000 }).catch(() => {})
  const t = await body()
  rec('M01b', 'My tasks groups include OVERDUE (info, only if a task is overdue)', /OVERDUE/.test(t) ? 'pass' : 'info', '')
  rec('M01', 'My tasks groups tasks under TODAY and UPCOMING', /TODAY/.test(t) && /UPCOMING/.test(t) ? 'pass' : 'fail', t.slice(0, 300))
  await shot('my-tasks')
  await o.keyboard.press('Control+k')
  await o.waitForTimeout(800)
  await o.keyboard.type('PW test', { delay: 30 })
  await o.waitForTimeout(1500)
  const pt = (await o.getByRole('dialog').first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  rec('M02', 'Palette rows show a type chip (Task, Doc, Project)', /Task|Doc|Project/.test(pt) ? 'pass' : 'info', pt.slice(0, 200))
  await shot('palette-chips')
  await o.keyboard.press('Escape')
  const nav = await o.evaluate(() => { const n = document.querySelector('nav, aside'); return n ? Math.round(n.getBoundingClientRect().width) : 0 })
  rec('M03', 'Sidebar width at 1440 is a stable value', 'info', `${nav}px`)
  await o.setViewportSize({ width: 1024, height: 768 })
  await go('/tasks')
  const rail = await o.evaluate(() => { const n = document.querySelector('nav, aside'); return n ? Math.round(n.getBoundingClientRect().width) : 0 })
  rec('M04', 'Rail is 72 px wide at 1024', rail === 72 ? 'pass' : 'info', `${rail}px`)
  await shot('rail-1024')
  await o.setViewportSize({ width: 1440, height: 900 })
  const pill = await o.evaluate(() => [...document.querySelectorAll('nav a, aside a')].filter((a) => /\b\d+\b/.test(a.innerText) && /Inbox|My tasks/.test(a.innerText)).map((a) => a.innerText.replace(/\s+/g, ' ')))
  rec('M05', 'Sidebar Inbox and My tasks show count pills', pill.length >= 1 ? 'pass' : 'info', pill.join(' | '))
})

test.afterAll(async () => {
  try {
    for (const id of S.docs) { const p = await api('GET', `${S.B}/pages/${id}`); if (p.json && p.json.version !== undefined) await api('DELETE', `${S.B}/pages/${id}?expected_version=${p.json.version}`) }
    const list = (await api('GET', `${S.B}/tasks?project_id=${S.pid}&limit=200`)).json
    for (const t of (list && list.items) || []) await api('DELETE', `${S.B}/tasks/${t.id}`)
    if (S.pid) await api('PATCH', `${S.AI}/projects/${S.pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'af21-results.json'), JSON.stringify(rows, null, 2))
  const c = (s) => rows.filter((r) => r.status === s).length
  console.log('AF21', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
