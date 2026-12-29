// Build b5adb4b: gate detail lines, bug chip and status menu, linked tasks, decision list. Own data: PW test <date> b5.
// burn-up, kit fields, New task Severity, linked tasks at 390, My tasks, board idle chip, palette chips, rail.
// Run: sh e2e/playwright/run.sh zz-af21   Own data: "PW test <date> b5 ..." removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-23'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-b5')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, check, status, note = '') => { rows.push({ id, check, status, note: String(note).slice(0, 300) }); console.log('B5', id, status, check, String(note).slice(0, 140)) }
const S = { tasks: [], docs: [] }
let o
const N = (s) => `PW test ${DAY} b5 ${s}`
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


test('1 Release gate rows have a detail line', async () => {
  await go(`/tasks/projects/${S.pid}/settings/fields`)
  const kb = o.getByRole('button', { name: /Set up quality tracking/ })
  await kb.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await kb.count()) await kb.click()
  await o.getByText('Quality tracking is on').first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(11000)
  await go(`/projects/${S.pid}/release`)
  await o.getByText(/Open bugs/).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1500)
  await shot('release-gate')
  const rows = await o.evaluate(() => {
    const out = []
    for (const el of document.querySelectorAll('main li, main [role=listitem], main section li')) {
      const kids = [...el.children].map((c) => (c.textContent || '').trim()).filter(Boolean)
      out.push({ t: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 160), kids: kids.length })
    }
    return out
  })
  rec('G00', 'Release gate checks listed', rows.length >= 5 ? 'pass' : 'info', rows.length + ' rows')
  const gate = rows.filter((r) => r.kids >= 2)
  gate.forEach((r, k) => rec('G' + (k + 1), 'Gate row has name and detail: ' + r.t.slice(0, 40), r.t.length > 20 ? 'pass' : 'fail', r.t))
  rec('G99', 'Rows with a detail line', gate.length >= 5 ? 'pass' : 'fail', gate.length + ' of ' + rows.length)
})

test('2 Bug chip and status menu', async () => {
  const fl = (await api('GET', `${S.B}/projects/${S.pid}/fields`)).json
  const f = (fl.items || fl).find((x) => /Found in build/i.test(x.name))
  const bug = await S.mk(N('bug chip'), {})
  S.tasks.push(bug)
  S.bug = bug
  if (f) await api('PUT', `${S.B}/tasks/${bug}/fields/${f.id}`, { value: '118' })
  rec('B00', 'Found in build field set to 118', f ? 'pass' : 'info', f ? f.id : 'no field, kit not on')
  await go(`/work/${S.pid}/${bug}`)
  await o.waitForTimeout(3500)
  await shot('bug-page')
  const t = await body()
  const m = t.match(/Found in build[^|]{0,20}/g) || []
  const chip = m.find((x) => /118/.test(x)) || ''
  const words = (chip.match(/build/gi) || []).length
  const fv = await o.locator('input').evaluateAll((els) => els.map((e) => e.value)).catch(() => [])
  rec('B01', 'Found in build 118 shows as a chip (header chip row) or as the field value, build once', /Found in build 118/.test(chip) && words === 1 ? 'pass' : (fv.includes('118') ? 'info' : 'fail'), 'chip: ' + chip + ' | field value 118: ' + fv.includes('118') + ' (task page has no chip row now)')
  const st = o.getByText('Status', { exact: true }).first().locator('xpath=following::*[self::button or @role="combobox"][1]')
  if (!(await st.count())) { rec('B02', 'Status control found', 'fail', 'no status button'); return }
  await st.click()
  await o.waitForTimeout(800)
  await shot('bug-status-menu')
  const items = await o.evaluate(() => { const d = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.textContent || '').trim() === 'Duplicate'); let p = d; while (p && p.parentElement && [...p.parentElement.children].length < 8) p = p.parentElement; return p && p.parentElement ? [...p.parentElement.children].map((c) => (c.textContent || '').trim()).filter(Boolean) : [] })
  const tail = items.slice(-3).join(',')
  rec('B02', 'Status menu items end with Done, Cancelled, Duplicate', tail === 'Done,Cancelled,Duplicate' ? 'pass' : 'fail', items.join(' | '))
  await o.keyboard.press('Escape')
})

test('3 Linked tasks section', async () => {
  const other = await S.mk(N('linked other'), {})
  S.tasks.push(other)
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await o.setViewportSize({ width: w, height: h })
    await go(`/work/${S.pid}/${S.bug}`)
    await o.waitForTimeout(3000)
    const head = o.getByRole('heading', { name: 'Linked tasks' }).first()
    rec('L' + w + '-01', 'Task page has a Linked tasks heading at ' + w, (await head.count()) ? 'pass' : 'fail')
    const btn = o.getByRole('button', { name: 'Add linked task' }).first()
    if (!(await btn.count())) { rec('L' + w + '-02', 'Add linked task button exists at ' + w, 'fail'); continue }
    await btn.scrollIntoViewIfNeeded()
    const m = await o.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) => /Add linked task/.test(x.textContent || ''))
      const sec = [...document.querySelectorAll('section')].find((x) => /Linked tasks/.test(x.textContent || '') && x.contains(b))
      const bw = b.getBoundingClientRect().width
      const pw = (sec || b.parentElement).getBoundingClientRect().width
      return { bw: Math.round(bw), pw: Math.round(pw) }
    })
    rec('L' + w + '-02', 'Add linked task button is full width at ' + w, m.bw >= m.pw - 2 ? 'pass' : 'fail', JSON.stringify(m))
    await btn.click()
    await o.waitForTimeout(800)
    await shot('linked-menu-' + w)
    const t = (await o.locator('[role=menuitem], [role=dialog], [role=menu], [role=listbox], [role=option]').allInnerTexts()).map((x) => x.trim().replace(/\n+/g, ' | ')).join(' | ')
    const all = ['Blocked by', 'Blocks', 'Tests', 'Caused by'].filter((x) => !t.includes(x))
    rec('L' + w + '-03', 'Menu has Blocked by, Blocks, Tests, Caused by at ' + w, all.length === 0 ? 'pass' : 'fail', t.slice(0, 200))
    await o.keyboard.press('Escape')
  }
  await o.setViewportSize({ width: 1440, height: 900 })
})

test('4 Decision why bullet list is a real list', async () => {
  const blocks = ['First reason', 'Second reason'].map((x) => ({ type: 'bulletListItem', props: {}, content: [{ type: 'text', text: x, styles: {} }], children: [] }))
  const r = await api('POST', `${S.AI}/projects/${S.pid}/decisions`, { title: N('decision list'), why: '- First reason\n- Second reason', why_json: blocks })
  rec('D00', 'Decision with bullet why made', r.status === 200 ? 'pass' : 'fail', r.text)
  S.dec = r.json && r.json.id
  await go(`/projects/${S.pid}/decisions`)
  await o.waitForTimeout(3500)
  await shot('decisions')
  const m = await o.evaluate(() => {
    const li = [...document.querySelectorAll('main ul li')].filter((x) => /^(First|Second) reason$/.test((x.textContent || '').trim()))
    const dash = [...document.querySelectorAll('main p, main span, main div')].some((x) => x.children.length === 0 && /^[-•]\s*First reason/.test((x.textContent || '').trim()))
    return { li: li.length, dash }
  })
  rec('D01', 'Why shows ul li with 2 items, not a dash paragraph', m.li === 2 && !m.dash ? 'pass' : 'fail', JSON.stringify(m))
})

test.afterAll(async () => {
  try {
    if (S.dec) await api('DELETE', `${S.AI}/projects/${S.pid}/decisions/${S.dec}`)
    for (const id of S.tasks) await api('DELETE', `${S.B}/tasks/${id}`)
    if (S.pid) await api('PATCH', `${S.AI}/projects/${S.pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'b5-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('B5SUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }))
})
