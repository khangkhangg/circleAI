// Build: the commit that adds the Calendar card (Settings > Notifications) and GET /ai/calendar/<token>.ics. Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-calendar
// Own data: project "PW test <date> calendar" with one task that has a due date, removed (project archived) at the end. The link is turned off at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-cal')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('CAL', id, status, check, String(note).slice(0, 120)) }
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

// a plain request with no cookies, the way a calendar app calls the link
const bare = async (browser, url) => {
  const ctx = await browser.newContext()
  try {
    const r = await ctx.request.get(url, { maxRedirects: 0 })
    return { status: r.status(), headers: r.headers(), text: await r.text() }
  } finally { await ctx.close() }
}

test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  pages.owner = await ctx.newPage()
  watch(pages.owner, 'owner')
  await signInAs(pages.owner, 'owner')
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
})

test('1 Settings > Notifications: Create link shows the URL once with Copy', async ({ browser }) => {
  const o = pages.owner
  // own task with a due date, so the feed has something to show
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('calendar'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; S.projects = [S.pid]
  rec('C00', 'owner', 'Own project made', S.pid ? 'pass' : 'fail', pr.text)
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.title = N('calendar due task')
  const me = (await api(o, 'GET', '/api/v1/auth/me')).json
  const meId = me && (me.id || (me.user && me.user.id))
  const mk = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (sts.items || sts)[0].id, title: S.title, due_at: '2026-12-30T12:00:00Z', assignee_ids: meId ? [meId] : [] })
  if (mk.json && mk.json.id) S.tasks.push(mk.json.id)
  rec('C01', 'owner', 'Own task with a due date made', mk.json && mk.json.id ? 'pass' : 'fail', mk.text)

  await o.goto(BASE + '/settings/notifications', { timeout: 120_000 })
  await o.waitForTimeout(3000)
  await shot(o, 'cal-card-off')
  rec('C02', 'owner', 'Notifications page has a Calendar card', /Calendar/.test(await body(o)) ? 'pass' : 'fail', (await body(o)).slice(0, 200))

  // if a link is already on from an earlier run, turn it off so the test starts clean
  const off = o.getByRole('button', { name: 'Turn off' })
  if (await off.count()) { await off.first().click(); await o.waitForTimeout(1500) }
  await o.getByRole('button', { name: 'Create link' }).click()
  await o.waitForTimeout(2000)
  const input = o.getByLabel('Calendar link')
  S.url1 = await input.inputValue().catch(() => '')
  await shot(o, 'cal-link-shown')
  rec('C03', 'owner', 'Create link shows a read-only URL ending .ics', /\/ai\/calendar\/[\w-]+\.ics$/.test(S.url1) ? 'pass' : 'fail', S.url1.replace(/[\w-]{12,}\.ics$/, '<token>.ics'))
  rec('C04', 'owner', 'Copy button next to the URL', (await o.getByRole('button', { name: 'Copy' }).count()) ? 'pass' : 'fail')
  rec('C05', 'owner', 'The note says the link is shown once', /only shown once|shown only once|only once/i.test(await body(o)) ? 'pass' : 'info', 'text is "It is shown only once"')
  // reload: the URL must be gone, only Reset link and Turn off remain
  await o.reload()
  await o.waitForTimeout(3000)
  rec('C06', 'owner', 'After reload the URL is not shown again, Reset link and Turn off are', (await o.getByLabel('Calendar link').count()) === 0 && (await o.getByRole('button', { name: 'Reset link' }).count()) && (await o.getByRole('button', { name: 'Turn off' }).count()) ? 'pass' : 'fail')
})

test('2 The .ics URL works without cookies and sends no-store', async ({ browser }) => {
  const r = await bare(browser, S.url1)
  rec('C10', 'anon', 'GET the .ics with no cookies gives 200', r.status === 200 ? 'pass' : 'fail', r.status)
  rec('C11', 'anon', 'Content-Type is text/calendar', /text\/calendar/.test(r.headers['content-type'] || '') ? 'pass' : 'fail', r.headers['content-type'])
  rec('C12', 'anon', 'Body has BEGIN:VCALENDAR', /BEGIN:VCALENDAR/.test(r.text) ? 'pass' : 'fail', r.text.slice(0, 60))
  rec('C13', 'anon', 'Own task with a due date is in the feed', r.text.includes(S.title) ? 'pass' : 'fail', r.text.includes('VEVENT') ? 'events there, title missing' : 'no VEVENT')
  rec('C14', 'anon', 'Cache-Control has no-store', /no-store/.test(r.headers['cache-control'] || '') ? 'pass' : 'fail', r.headers['cache-control'])
  const bad = await bare(browser, S.url1.replace(/[\w-]+\.ics$/, 'not-a-real-token.ics'))
  rec('C15', 'anon', 'A made-up token gives 404 and no calendar body', bad.status === 404 && !/BEGIN:VCALENDAR/.test(bad.text) ? 'pass' : 'fail', bad.status)
})

test('3 Reset link makes the old URL 404, Turn off makes the new one 404', async ({ browser }) => {
  const o = pages.owner
  await o.goto(BASE + '/settings/notifications', { timeout: 120_000 })
  await o.waitForTimeout(3000)
  await o.getByRole('button', { name: 'Reset link' }).click()
  await o.waitForTimeout(800)
  await shot(o, 'cal-reset-confirm')
  const dlg = await o.getByRole('alertdialog').or(o.getByRole('dialog')).first().innerText().catch(() => '')
  rec('C20', 'owner', 'Reset link asks to confirm and says the old link stops working', /old link/i.test(dlg) ? 'pass' : 'fail', dlg.replace(/\s+/g, ' ').slice(0, 160))
  await o.getByRole('button', { name: 'Reset link' }).last().click()
  await o.waitForTimeout(2500)
  S.url2 = await o.getByLabel('Calendar link').inputValue().catch(() => '')
  rec('C21', 'owner', 'Reset shows a new URL', S.url2 && S.url2 !== S.url1 ? 'pass' : 'fail')
  const oldR = await bare(browser, S.url1)
  rec('C22', 'anon', 'The old URL now gives 404', oldR.status === 404 ? 'pass' : 'fail', oldR.status)
  const newR = await bare(browser, S.url2)
  rec('C23', 'anon', 'The new URL gives 200', newR.status === 200 ? 'pass' : 'fail', newR.status)

  await o.reload()
  await o.waitForTimeout(3000)
  await o.getByRole('button', { name: 'Turn off' }).click()
  await o.waitForTimeout(2500)
  await shot(o, 'cal-off-again')
  rec('C24', 'owner', 'After Turn off the card offers Create link again', (await o.getByRole('button', { name: 'Create link' }).count()) ? 'pass' : 'fail')
  const gone = await bare(browser, S.url2)
  rec('C25', 'anon', 'The new URL gives 404 after Turn off', gone.status === 404 ? 'pass' : 'fail', gone.status)
})

test.afterAll(async () => {
  try {
    const o = pages.owner
    // leave the link off even if a test stopped half way
    await api(o, 'DELETE', `${S.AI}/calendar/token`, {})
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`)
    for (const pid of S.projects || []) await api(o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'cal-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('CALSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
