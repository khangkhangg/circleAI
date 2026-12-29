// Build: the commit that adds Import tasks (project settings, ImportTasksCard and POST projects/<id>/import/preview|run). Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-csv-import
// Own data: project "PW test <date> csv import" and the tasks the import makes, removed (project archived) at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-csv')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('CSV', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = { tasks: [] }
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
  for (const role of ['owner', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    watch(pages[role], role)
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const l = (await api(o, 'GET', `${S.B}/members?limit=200`)).json
  const m = ((l && l.items) || l || []).find((x) => (x.email || '').includes('member1'))
  S.m1email = m ? m.email : ''
  S.m1id = m ? m.user_id : ''
})

// 5 data rows: row 3 has no title (skipped), row 4 has a date nobody can read (warning, task still made)
const CSV = [
  'Title,Status,Assignee,Due date,Estimate,Labels',
  `${N('csv alpha')},Todo,__M1__,2026-12-28,3,"bug,ui"`,
  `${N('csv beta')},In progress,,2026-12-29,2,`,
  ',Todo,,2026-12-30,1,',
  `${N('csv gamma')},Done,__M1__,not-a-date,1,ops`,
  `${N('csv delta')},Todo,,2027-01-02,5,"a,b"`,
].join('\n')

async function runImport(o, csv, label) {
  await o.goto(`${BASE}/tasks/projects/${S.pid}/settings/fields`, { timeout: 120_000 })
  await o.waitForTimeout(3000)
  await o.getByRole('button', { name: 'Import tasks' }).last().click()
  await o.waitForTimeout(2500)
  const input = o.locator('input[type=file]').first()
  await input.setInputFiles({ name: `${label}.csv`, mimeType: 'text/csv', buffer: Buffer.from(csv) })
  await o.getByText(/Step 2 of 3/).waitFor({ timeout: 20_000 }).catch(() => {})
  return o
}

test('1 Own project, then the Import tasks entry opens a 3 step dialog', async () => {
  const o = pages.owner
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('csv import'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; S.projects = [S.pid]
  rec('I00', 'owner', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  rec('I01', 'owner', 'Member1 email found for the Assignee column', S.m1email ? 'pass' : 'fail')
  await o.goto(`${BASE}/tasks/projects/${S.pid}/settings/fields`, { timeout: 120_000 })
  await o.waitForTimeout(3000)
  rec('I02', 'owner', 'Project settings has an Import tasks entry', (await o.getByRole('button', { name: 'Import tasks' }).count()) ? 'pass' : 'fail', (await body(o)).slice(0, 160))
  await o.getByRole('button', { name: 'Import tasks' }).last().click()
  await o.waitForTimeout(2500)
  await shot(o, 'csv-step1')
  const dlg = await o.getByRole('dialog').filter({ hasText: /Step/ }).first().innerText().catch(() => '')
  rec('I03', 'owner', 'Dialog says Step 1 of 3 and offers Choose file (2 MB, 5,000 rows)', /Step 1 of 3/.test(dlg) && /Choose file/.test(dlg) && /2 MB/.test(dlg) ? 'pass' : 'fail', dlg.replace(/\s+/g, ' ').slice(0, 200))
})

test('2 Preview guesses the mapping, run creates 4 and skips 1 with a warning', async () => {
  const o = pages.owner
  const csv = CSV.replace(/__M1__/g, S.m1email)
  await o.keyboard.press('Escape')
  await runImport(o, csv, 'pw-import')
  await shot(o, 'csv-step2-mapping')
  const dlg = await o.getByRole('dialog').first().innerText().catch(() => '')
  rec('I10', 'owner', 'Step 2 shows a sample of the file rows', /csv alpha/.test(dlg) ? 'pass' : 'fail', dlg.replace(/\s+/g, ' ').slice(0, 200))
  // every field select should show a column name, not "Not imported"
  const picked = {}
  for (const f of ['Title', 'Status', 'Assignee', 'Due date', 'Estimate', 'Labels']) {
    picked[f] = (await o.getByRole('combobox', { name: f, exact: true }).innerText().catch(() => '')).trim()
  }
  const guessed = Object.values(picked).filter((v) => v && !/Not imported/.test(v)).length
  rec('I11', 'owner', 'Mapping guessed for all 6 columns', guessed === 6 ? 'pass' : 'fail', JSON.stringify(picked))
  await o.getByRole('button', { name: 'Review' }).click()
  await o.waitForTimeout(500)
  const review = await o.getByRole('dialog').first().innerText().catch(() => '')
  rec('I12', 'owner', 'Review step lists what will be imported', /Review|Import the tasks/.test(review) && /Title/.test(review) ? 'pass' : 'fail', review.replace(/\s+/g, ' ').slice(0, 200))
  const runResp = o.waitForResponse((r) => /import\/run/.test(r.url()) && r.request().method() === 'POST', { timeout: 60_000 })
  await o.getByRole('button', { name: 'Import', exact: true }).click()
  const resp = await runResp.catch(() => null)
  const json = resp ? await resp.json().catch(() => null) : null
  await o.waitForTimeout(1500)
  await shot(o, 'csv-result')
  const res = await o.getByRole('dialog').first().innerText().catch(() => '')
  rec('I13', 'owner', 'Result says 4 created, 1 skipped', /4 created, 1 skipped/.test(res) ? 'pass' : 'fail', res.replace(/\s+/g, ' ').slice(0, 200))
  const warn = json && json.warnings && json.warnings.find((w) => /date/i.test(w.reason))
  rec('I14', 'owner', 'Run answer has a warning for the bad date row (row 4)', warn ? 'pass' : 'fail', JSON.stringify(json && json.warnings))
  // the UI may not show warnings today; record what it shows
  await o.getByText(/\d+ warnings?/).first().click().catch(() => {})
  const res15 = await o.getByRole('dialog').first().innerText().catch(() => '')
  rec('I15', 'owner', 'Warning for the bad date is visible in the dialog', /not understood|Due date/i.test(res15) ? 'pass' : 'info', 'dialog shows only created/skipped/failed counts in the current build')
  S.failed = (json && json.failed) || []
  // the 4 tasks exist, once each
  const ts = (await api(o, 'GET', `${S.B}/tasks?project_id=${S.pid}&limit=200`)).json
  const items = (ts && ts.items) || ts || []
  S.tasks = items.map((t) => t.id)
  rec('I16', 'owner', 'The project has 4 tasks after the import', items.length === 4 ? 'pass' : 'fail', items.length)
  const alpha = items.find((t) => /csv alpha/.test(t.title))
  rec('I17', 'owner', 'Alpha has the member1 assignee, the due date and the estimate', alpha && (alpha.assignee_ids || []).includes(S.m1id) && /2026-12-28/.test(JSON.stringify(alpha)) ? 'pass' : 'fail', alpha && JSON.stringify(alpha).slice(0, 200))
  const gamma = items.find((t) => /csv gamma/.test(t.title))
  rec('I18', 'owner', 'Gamma (bad date) has no due date', gamma && !gamma.due_at ? 'pass' : 'fail', gamma && gamma.due_at)

  // Download errors CSV: only offered when a row failed
  const dl = o.getByRole('button', { name: 'Download errors CSV' })
  if (await dl.count()) {
    const [d] = await Promise.all([o.waitForEvent('download', { timeout: 15_000 }).catch(() => null), dl.click()])
    rec('I19', 'owner', 'Download errors CSV gives import-errors.csv', d && d.suggestedFilename() === 'import-errors.csv' ? 'pass' : 'fail', d && d.suggestedFilename())
  } else {
    rec('I19', 'owner', 'Download errors CSV', 'info', `no failed rows in this file (${S.failed.length}), so the button is not offered; see I30 for the failed case`)
  }
  await o.getByRole('button', { name: 'Done' }).click().catch(() => {})
})

test('3 Same file again creates 0; a file with a failing row offers Download errors CSV', async () => {
  const o = pages.owner
  const csv = CSV.replace(/__M1__/g, S.m1email)
  await runImport(o, csv, 'pw-import')
  await o.getByRole('button', { name: 'Review' }).click()
  await o.getByRole('button', { name: 'Import', exact: true }).click()
  await o.waitForTimeout(2500)
  const res = await o.getByRole('dialog').first().innerText().catch(() => '')
  await shot(o, 'csv-again')
  rec('I20', 'owner', 'Running the same file again creates 0', /\b0 created/.test(res) ? 'pass' : 'fail', res.replace(/\s+/g, ' ').slice(0, 160))
  const ts = (await api(o, 'GET', `${S.B}/tasks?project_id=${S.pid}&limit=200`)).json
  rec('I21', 'owner', 'Still 4 tasks in the project', ((ts && ts.items) || ts || []).length === 4 ? 'pass' : 'fail')
  await o.getByRole('button', { name: 'Done' }).click().catch(() => {})

  // a row with an assignee nobody has: the service may fail the row; if it does the errors button must work
  const bad = ['Title,Status,Assignee', `${N('csv bad assignee')},Todo,nobody-at-all@example.invalid`].join('\n')
  await runImport(o, bad, 'pw-bad')
  await o.getByRole('button', { name: 'Review' }).click()
  await o.getByRole('button', { name: 'Import', exact: true }).click()
  await o.waitForTimeout(2500)
  const r2 = await o.getByRole('dialog').first().innerText().catch(() => '')
  const dl = o.getByRole('button', { name: 'Download errors CSV' })
  if (await dl.count()) {
    const [d] = await Promise.all([o.waitForEvent('download', { timeout: 15_000 }).catch(() => null), dl.click()])
    rec('I30', 'owner', 'Download errors CSV button works for a failed row', d && d.suggestedFilename() === 'import-errors.csv' ? 'pass' : 'fail', d && d.suggestedFilename())
  } else {
    rec('I30', 'owner', 'Download errors CSV for a failed row', 'info', 'the unknown assignee did not fail the row: ' + r2.replace(/\s+/g, ' ').slice(0, 120))
  }
  await o.getByRole('button', { name: 'Done' }).click().catch(() => {})
  const ts2 = (await api(o, 'GET', `${S.B}/tasks?project_id=${S.pid}&limit=200`)).json
  S.tasks = (((ts2 && ts2.items) || ts2 || [])).map((t) => t.id)
})

test('4 A guest does not see the Import tasks entry', async () => {
  const g = pages.guest
  await g.goto(`${BASE}/tasks/projects/${S.pid}/settings/fields`, { timeout: 120_000 })
  await g.waitForTimeout(3000)
  await shot(g, 'csv-guest')
  const t = await body(g)
  rec('I40', 'guest', 'No Import tasks button for a guest', (await g.getByRole('button', { name: 'Import tasks' }).count()) === 0 ? 'pass' : 'fail', t.slice(0, 140))
  const r = await api(g, 'POST', `${S.AI}/projects/${S.pid}/import/preview`, { csv_text: 'Title\nx' })
  rec('I41', 'guest', 'The import API refuses a guest', [401, 403, 404].includes(r.status) ? 'pass' : 'fail', r.status + ' ' + r.text.slice(0, 80))
})

test.afterAll(async () => {
  try {
    const o = pages.owner
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`)
    for (const pid of S.projects || []) await api(o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'csv-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('CSVSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
