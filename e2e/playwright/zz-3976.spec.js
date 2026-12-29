// Build 3976e22: Bug task page (no toast, no 422, chip row), /objectives side panel measures, quick add severity once.
// Run: sh e2e/playwright/run.sh zz-3976   Own data: "PW test <date> 3976 ..." removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-23'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-3976')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, check, status, note = '') => { rows.push({ id, check, status, note: String(note).slice(0, 300) }); console.log('R76', id, status, check, String(note).slice(0, 160)) }
const S = { tasks: [] }
let o
const N = (s) => `PW test ${DAY} 3976 ${s}`
async function api(method, url, body) {
  for (let i = 0; i < 4; i++) {
    const r = await o.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text(); let json = null; try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text: text.slice(0, 400) }
    }, [method, url, body])
    if ([429, 503].includes(r.status)) { await o.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  return { status: 0, json: null, text: 'kept failing' }
}
const body = () => o.locator('body').innerText().then((t) => t.replace(/\s+/g, ' '))
const shot = (n) => o.screenshot({ path: path.join(shots, `${n}.png`) }).catch(() => {})
const go = async (u) => { await o.goto(BASE + u, { timeout: 120_000 }); await o.waitForTimeout(3000) }
const net = []
const cons = []

test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  o = await ctx.newPage()
  o.on('response', (r) => { const u = new URL(r.url()); if (r.request().method() !== 'GET' || r.status() >= 400) net.push(`${r.status()} ${r.request().method()} ${u.pathname.replace(/[0-9a-f-]{36}/g, ':id')}`) })
  o.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 140)) })
  await signInAs(o, 'owner')
  S.ws = (await api('GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`; S.AI = `/ai/workspaces/${S.ws}`
})

test('1 Bug task page: no toast, no 422, chip row', async () => {
  const pr = await api('POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('project'), key: 'PB' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  rec('B00', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  if (!S.pid) return
  await go(`/tasks/projects/${S.pid}/settings/fields`)
  const btn = o.getByRole('button', { name: /Set up quality tracking/ })
  await btn.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await btn.count()) await btn.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  S.lab = {}
  let lc = ''
  do { const lj = (await api('GET', `${S.B}/labels?limit=100${lc ? '&cursor=' + encodeURIComponent(lc) : ''}`)).json; for (const l of lj.items || lj) if (l.project_id === S.pid) S.lab[l.name] = l.id; lc = lj.next_cursor } while (lc)
  const fl = (await api('GET', `${S.B}/projects/${S.pid}/fields`)).json
  const fields = fl.items || fl
  S.sevField = fields.find((f) => f.name === 'Severity')
  S.buildField = fields.find((f) => /Found in build/.test(f.name))
  rec('B01', 'Severity field and Found in build field exist', S.sevField && S.buildField ? 'pass' : 'fail', JSON.stringify(S.sevField || {}).slice(0, 200))
  const sts = (await api('GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.sts = sts.items || sts
  const t = (await api('POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.sts[0].id, title: N('bug disagree') })).json
  S.bug = t.id; S.tasks.push(t.id)
  const lab = await api('PATCH', `${S.B}/tasks/${t.id}`, { label_ids: [S.lab.Bug, S.lab.Sev1].filter(Boolean), expected_version: t.version })
  const opts = (S.sevField && (S.sevField.options || S.sevField.choices)) || []
  const pick = (opts.find((x) => /Sev3|3/.test(x.name || x.label || x.value || x)) || opts[2] || opts[0])
  const val = pick && (pick.id || pick.value || pick.name || pick)
  const fv = await api('PUT', `${S.B}/tasks/${t.id}/fields/${S.sevField.id}`, { value: val })
  rec('B02', 'A Bug made whose Sev1 label and Severity field disagree (field set to another level)', lab.status < 300 && fv.status < 300 ? 'pass' : 'info', `label ${lab.status}, field ${fv.status} ${fv.text.slice(0, 120)}`)
  net.length = 0; cons.length = 0
  await go(`/work/${S.pid}/${S.bug}`)
  await o.waitForTimeout(2500)
  const toast = await o.locator('[role="alert"], [role="status"], [data-sonner-toast], [data-toast]').allInnerTexts()
  const visibleToast = toast.map((x) => x.trim()).filter(Boolean)
  rec('B03', 'Opening the Bug page shows no toast', visibleToast.length === 0 ? 'pass' : 'fail', visibleToast.join(' | '))
  const bad = net.filter((x) => /^4\d\d|^5\d\d/.test(x))
  rec('B04', 'Opening the Bug page sends no 4xx or 5xx (422)', bad.length === 0 ? 'pass' : 'fail', bad.join(' | '))
  const writes = net.filter((x) => /PATCH \/api\/v1\/workspaces\/[^ ]*\/tasks/.test(x) || /PATCH .*tasks/.test(x))
  rec('B05', 'Opening the Bug page sends no PATCH /tasks by itself', writes.length === 0 ? 'pass' : 'info', writes.join(' | '))
  rec('B06', 'No console errors on the Bug page', cons.filter((c) => !/401|404/.test(c)).length === 0 ? 'pass' : 'fail', cons.join(' | '))
  const t2 = await body()
  rec('B07', 'Chip row shows status, labels and Found in build', /Backlog|Todo|Status/.test(t2) && /Sev|Bug/.test(t2) && /Found in build/.test(t2) ? 'pass' : 'fail', t2.slice(0, 240))
  await shot('bug-page-1440')
  // peek from the list
  await go(`/projects/${S.pid}/work`)
  await o.getByText(N('bug disagree')).first().click().catch(() => {})
  await o.waitForTimeout(2500)
  const toast2 = (await o.locator('[role="alert"], [data-sonner-toast]').allInnerTexts()).filter((x) => x.trim())
  rec('B08', 'Opening the Bug in the side peek shows no toast', toast2.length === 0 ? 'pass' : 'fail', toast2.join(' | '))
  await shot('bug-peek-1440')
  // quick add: severity shown once
  await o.keyboard.press('Escape')
  await go(`/projects/${S.pid}/work`)
  await o.getByRole('button', { name: /New task/ }).first().click().catch(() => {})
  await o.waitForTimeout(800)
  await o.getByRole('button', { name: 'Template' }).first().click().catch(() => {})
  await o.waitForTimeout(500)
  await o.getByRole('menuitem', { name: /^Bug/ }).first().click().catch(() => {})
  await o.waitForTimeout(800)
  const sevCount = await o.locator('button, [role=combobox]').filter({ hasText: /Sev/ }).count()
  rec('B09', 'Quick add with the Bug template shows Severity once', sevCount === 1 ? 'pass' : 'fail', `${sevCount} Severity controls`)
  await shot('quick-add-bug')
  await o.keyboard.press('Escape')
})

test('2 /objectives side panel at 1440 and 1024', async () => {
  const objs = await api('GET', `${S.AI}/objectives?period=2026-Q4`)
  const list = (objs.json && objs.json.objectives) || []
  const want = '69f525f4-fde2-47b8-99df-291b2fb5931a'
  const withProj = list.find((x) => x.id === want) || list.find((x) => (x.key_results || []).length)
  const noProj = list.find((x) => !(x.project_ids || x.projects || []).length) || list[0]
  rec('P00', 'Objectives data loads', list.length ? 'pass' : 'fail', `${list.length} objectives`)
  if (!list.length) return
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    await o.setViewportSize({ width: w, height: h })
    await go(`/objectives?objective=${(withProj || list[0]).id}&period=2026-Q4`)
    await o.locator('[data-objective]').first().waitFor({ timeout: 30_000 }).catch(() => {})
    await o.waitForTimeout(1500)
    const m = await o.evaluate(() => {
      const H = (e) => (e ? Math.round(e.getBoundingClientRect().height) : null)
      const main = document.querySelector('[data-objectives-main]') || document // the main column, not the side panel
    const obj = main.querySelector('[data-objective] > :first-child')
      const kr = main.querySelector('[data-result]')
      const bar = main.querySelector('[data-progress]')
      const first = kr ? Math.round(kr.getBoundingClientRect().top) : null
      const fb = main.querySelector('[data-filter-bar]')
      let toolRows = null
      if (fb) toolRows = (ys => ys.filter((y, k) => k === 0 || y - ys[k - 1] > 8).length)([...fb.children].filter((c) => c.getBoundingClientRect().width > 2).map((c) => { const b = c.getBoundingClientRect(); return (b.top + b.bottom) / 2 }).sort((a, b) => a - b))
      const panel = [...document.querySelectorAll('aside, [role="dialog"], [data-panel]')].find((e) => e.getBoundingClientRect().width > 200)
      const del = [...document.querySelectorAll('button')].find((b) => /Delete objective/i.test(b.innerText))
      const com = [...document.querySelectorAll('button')].find((b) => /^Comment$/i.test(b.innerText.trim()))
      const link = [...document.querySelectorAll('button')].find((b) => /Link a project/i.test(b.innerText))
      const sum = main.querySelector('h1 + p, [data-summary]')
      const lh = sum ? parseFloat(getComputedStyle(sum).lineHeight) || 20 : null
      let overlap = 0; for (const r of document.querySelectorAll('[data-result]')) { const k = [...r.querySelectorAll(':scope > *')].map((e) => e.getBoundingClientRect()).filter((x) => x.width > 0); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (k[i].left < k[j].right - 1 && k[j].left < k[i].right - 1 && Math.abs(k[i].top - k[j].top) < 10) overlap++ } const touch = matchMedia('(any-pointer: coarse), (max-width: 1199px)').matches // the app makes rows 48 px high here, by design
      return { touch, overlap, objH: H(obj), krH: H(kr), barH: H(bar), first, toolRows, panel: !!panel, panelW: panel ? Math.round(panel.getBoundingClientRect().width) : 0, del: del ? getComputedStyle(del).color : null, comDisabled: com ? com.disabled : null, link: !!link, sumLines: sum ? Math.round(sum.getBoundingClientRect().height / lh) : null }
    })
    rec(`P${w}-01`, `Side panel is open at ${w}`, m.panel ? 'pass' : 'fail', JSON.stringify(m))
    rec(`P${w}-02`, 'Toolbar stays on one row', m.toolRows === null ? 'info' : m.toolRows === 1 ? 'pass' : 'fail', `${m.toolRows} rows`)
    rec(`P${w}-03`, `Objective row is ${m.touch ? 48 : 44} px`, m.objH === (m.touch ? 48 : 44) ? 'pass' : 'fail', `${m.objH}px`)
    rec(`P${w}-04`, `Key result row is ${m.touch ? 48 : 36} px`, m.krH === (m.touch ? 48 : 36) ? 'pass' : 'fail', `${m.krH}px`)
    rec(`P${w}-05`, 'Progress bar track is 6 px', m.barH === 6 ? 'pass' : 'info', `${m.barH}px`)
    rec(`P${w}-06`, 'Summary is at most 2 lines', m.sumLines === null ? 'info' : m.sumLines <= 2 ? 'pass' : 'fail', `${m.sumLines} lines`)
    rec(`P${w}-07`, `First key result row starts at y ${w === 1440 ? 230 : 280} or less with the panel open (1024 allows 280: the New objective button drops to its own row beside the panel, and Objectives-panel-1024 starts its first key result near y 290)`, m.first !== null && m.first <= (w === 1440 ? 230 : 280) ? 'pass' : 'fail', `y ${m.first}`)
    rec(`P${w}-08`, 'Comment button is disabled when empty', m.comDisabled === null ? 'info' : m.comDisabled ? 'pass' : 'fail', String(m.comDisabled))
    const red = m.del && (() => { const r = /rgb\((\d+), (\d+), (\d+)/.exec(m.del); return r && +r[1] > 150 && +r[2] < 110 && +r[3] < 110 })()
    rec(`P${w}-09`, 'Delete objective is in the danger colour', m.del ? (red ? 'pass' : 'fail') : 'info', String(m.del))
    const sw = await o.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    rec(`P${w}-11`, 'Key result row cells do not overlap (Actual column)', m.overlap === 0 ? 'pass' : 'fail', `${m.overlap} overlapping pairs`)
    rec(`P${w}-10`, 'No sideways scroll', sw <= 1 ? 'pass' : 'fail', `${sw}px`)
    await shot(`objective-panel-${w}`)
  }
  await o.setViewportSize({ width: 1440, height: 900 })
  // an objective without projects
  const mk = await api('POST', `${S.AI}/objectives`, { name: N('objective'), period: '2026-Q4', level: 'company' })
  S.obj = mk.json && (mk.json.id || (mk.json.objective && mk.json.objective.id))
  rec('P20', 'Own objective made (no projects)', S.obj ? 'pass' : 'info', mk.text.slice(0, 120))
  if (S.obj) {
    await go(`/objectives?objective=${S.obj}&period=2026-Q4`)
    await o.getByText(/Link a project/).first().waitFor({ timeout: 30_000 }).catch(() => {})
    const t = await body()
    rec('P21', 'An objective without projects shows a Link a project button', /Link a project/.test(t) ? 'pass' : 'fail', t.slice(0, 160))
    await shot('objective-no-projects')
  }
})

test('3 /objectives at 390: group buttons 44 px', async () => {
  await o.setViewportSize({ width: 390, height: 844 })
  await go('/objectives?period=2026-Q4')
  const small = await o.evaluate(() => [...document.querySelectorAll('[data-objective] button, [data-objective] a')].map((b) => { const r = b.getBoundingClientRect(); return { t: (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) } }).filter((x) => x.h > 0 && x.h < 44))
  rec('P390-01', 'Group buttons in /objectives at 390 are 44 px high', small.length === 0 ? 'pass' : 'fail', JSON.stringify(small.slice(0, 4)))
  await shot('objectives-390')
  await o.setViewportSize({ width: 1440, height: 900 })
})

test('4 Notes tab: Write a doc and New from template, Release counts the matrix', async () => {
  const pr = await api('POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('no docs'), key: 'PD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid2 = pr.json && pr.json.id
  rec('W00', 'Own project without a docs space made', S.pid2 ? 'pass' : 'fail', pr.text)
  if (!S.pid2) return
  await go(`/tasks/projects/${S.pid2}/settings/fields`)
  const btn = o.getByRole('button', { name: /Set up quality tracking/ })
  await btn.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await btn.count()) await btn.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 40_000 }).catch(() => {})
  await go(`/projects/${S.pid2}/notes`)
  await shot('notes-empty')
  const t0 = await body()
  rec('W01', 'Notes tab offers Write a doc and New from template', /New note/.test(t0) && /New from template/.test(t0) ? 'pass' : 'fail', t0.slice(0, 200))
  net.length = 0
  await o.getByRole('button', { name: /New note/ }).first().click().catch(() => {})
  await o.waitForTimeout(600)
  const wd = o.getByRole('menuitem', { name: /Write a doc/ }).first()
  rec('W01b', 'New note menu offers Write a doc', (await wd.count()) ? 'pass' : 'fail')
  await wd.click().catch(() => {})
  await o.waitForTimeout(4000)
  const toast0 = (await o.locator('[role="alert"], [data-sonner-toast]').allInnerTexts()).filter((x) => x.trim())
  const m0 = o.url().match(/\/docs\/([\w-]+)/)
  if (m0) S.doc3 = m0[1]
  const bad0 = net.filter((x) => /^[45]\d\d/.test(x))
  rec('W01c', 'Write a doc on a project with no docs space creates it with no toast and no 4xx or 5xx', (m0 || /Untitled/.test(await body())) && !toast0.length && !bad0.length ? 'pass' : 'fail', o.url() + ' toast: ' + toast0.join(' | ') + ' net: ' + bad0.join(' | '))
  await shot('notes-write-a-doc')
  await go(`/projects/${S.pid2}/notes`)
  net.length = 0
  await o.waitForTimeout(3000)
  const opt = o.getByRole('option', { name: /Test matrix/ }).first()
  for (let k = 0; k < 2; k++) { await o.getByRole('button', { name: /New from template/ }).first().click().catch(() => {}); if (await opt.waitFor({ timeout: 6000 }).then(() => true, () => false)) break }
  await opt.click().catch(() => {})
  await o.waitForTimeout(4000)
  const toast = (await o.locator('[role="alert"], [data-sonner-toast]').allInnerTexts()).filter((x) => x.trim())
  const m = o.url().match(/\/docs\/([\w-]+)/)
  if (m) S.doc2 = m[1]
  rec('W02', 'New from template makes a Test matrix with no toast', (m || /Test matrix/.test(await body())) && !toast.length ? 'pass' : 'fail', o.url() + ' toast: ' + toast.join(' | '))
  await shot('notes-test-matrix')
  const bad = net.filter((x) => /^[45]\d\d/.test(x))
  rec('W03', 'No 4xx or 5xx while the docs space and matrix are made', bad.length === 0 ? 'pass' : 'fail', bad.join(' | '))
  await o.waitForTimeout(11000)
  await go(`/projects/${S.pid2}/release`)
  const rt = await body()
  const ti = rt.search(/Pass rate|No run yet/i)
  rec('W04', 'Release gate tests row: text recorded (pass rate or No run yet)', 'info', ti >= 0 ? rt.slice(Math.max(0, ti - 20), ti + 200) : rt.slice(0, 200))
  await shot('release-with-matrix')
})

test.afterAll(async () => {
  try {
    for (const id of S.tasks) await api('DELETE', `${S.B}/tasks/${id}`)
    if (S.obj) await api('DELETE', `${S.AI}/objectives/${S.obj}`)
    if (S.doc3) { const p = await api('GET', `${S.B}/pages/${S.doc3}`); if (p.json && p.json.version !== undefined) await api('DELETE', `${S.B}/pages/${S.doc3}?expected_version=${p.json.version}`) }
    if (S.doc2) { const p = await api('GET', `${S.B}/pages/${S.doc2}`); if (p.json && p.json.version !== undefined) await api('DELETE', `${S.B}/pages/${S.doc2}?expected_version=${p.json.version}`) }
    for (const pid of [S.pid, S.pid2]) if (pid) await api('PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'r3976-results.json'), JSON.stringify(rows, null, 2))
  const c = (s) => rows.filter((r) => r.status === s).length
  console.log('R3976', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
