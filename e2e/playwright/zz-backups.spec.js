// Build: the commit that adds the Backups card (Settings > General) and GET/POST /ai/admin/backups, /ai/admin/backups/drill. Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-backups
// Own data: none. Read only, except the restore test, which only reads a copy of the newest backup.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-bk')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('BK', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = {}
const gate = []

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
  S.AI = `/ai/workspaces/${S.ws}`
})

const card = (p) => p.getByText('Backups', { exact: true })

test('1 The card is visible to owner and admin, hidden from a member', async () => {
  for (const role of ['owner', 'admin', 'member1']) {
    const p = pages[role]
    await p.goto(`${BASE}/settings`, { timeout: 120_000 })
    await p.waitForTimeout(3500)
    await shot(p, `bk-${role}`)
    const n = await card(p).count()
    if (role === 'member1') rec('B03', role, 'A member does not see the Backups card', n === 0 ? 'pass' : 'fail', (await body(p)).slice(0, 140))
    else rec(role === 'owner' ? 'B01' : 'B02', role, 'Backups card is on Settings', n ? 'pass' : 'fail', (await body(p)).slice(0, 140))
  }
  const m = await api(pages.member1, 'GET', `/ai/admin/backups?workspace=${S.ws}`)
  rec('B04', 'member1', 'The backups API refuses a member (403)', m.status === 403 ? 'pass' : 'fail', m.status)
})

test('2 Off state stops the run, otherwise list and Run restore test', async () => {
  const o = pages.owner
  await o.goto(`${BASE}/settings`, { timeout: 120_000 })
  await o.waitForTimeout(3500)
  const t = await body(o)
  if (/Backups are off/.test(t)) {
    rec('B10', 'owner', 'Backups are off on this server (CIRCLEAI_BACKUP_DIR not set)', 'info', 'stopped: set CIRCLEAI_BACKUP_DIR to test the list and the restore test')
    return
  }
  const list = o.locator('section,div').filter({ has: card(o) }).last().locator('li')
  const n = await list.count()
  rec('B11', 'owner', 'The card lists backups with size, age and a Verified badge', n > 0 && /Verified|Not verified/.test(await list.first().innerText()) ? 'pass' : 'fail', n + ' rows')
  rec('B12', 'owner', 'At most 10 backups are listed', n <= 10 ? 'pass' : 'fail', n)
  // admin sees the list but not the button
  const a = pages.admin
  await a.goto(`${BASE}/settings`, { timeout: 120_000 })
  await a.waitForTimeout(3500)
  rec('B13', 'admin', 'Admin sees the list without Run restore test', (await a.getByRole('button', { name: 'Run restore test' }).count()) === 0 && (await a.locator('li').filter({ hasText: /Verified/ }).count()) > 0 ? 'pass' : 'fail')
  const ar = await api(a, 'POST', `/ai/admin/backups/drill?workspace=${S.ws}`, {})
  rec('B14', 'admin', 'The restore test API refuses an admin (403)', ar.status === 403 ? 'pass' : 'fail', ar.status)
  await o.getByRole('button', { name: 'Run restore test' }).click()
  await o.getByRole('status').filter({ hasText: /Restore test/ }).waitFor({ timeout: 180_000 }).catch(() => {})
  await shot(o, 'bk-drill')
  const s = await o.getByRole('status').filter({ hasText: /Restore test/ }).innerText().catch(() => '')
  rec('B15', 'owner', 'Run restore test shows "Restore test passed at <time>"', /Restore test passed at/.test(s) ? 'pass' : 'fail', s)
})

test.afterAll(async () => {
  fs.writeFileSync(path.join(shots, 'bk-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('BKSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
