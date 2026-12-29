// Shared parts of the roles round on c3cc713. Test data is named PW test 2026-12-26 and removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs, tmp } = require('./helpers')

const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw9')
fs.mkdirSync(OUT, { recursive: true })
const N = (s) => `PW test 2026-12-26 ${s}`
const rows = []
const R = (role, check, status, note = '') => {
  rows.push({ role, check, status, note: String(note).slice(0, 400) })
  console.log('RR', role, check, status, String(note).slice(0, 260))
}
const S = { tasks: [], projects: [], objs: [] }
let owner

async function api(page, method, url, body) {
  return page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text()
    let j = null
    try { j = JSON.parse(t) } catch {}
    return { s: r.status, j, t: t.slice(0, 300) }
  }, [method, url, body])
}
const go = async (p, u, ms = 1500) => {
  await p.goto(BASE + u, { waitUntil: 'load', timeout: 120_000 }).catch(() => {})
  await p.locator('main, [role=main]').first().waitFor({ timeout: 30_000 }).catch(() => {})
  await p.waitForLoadState('networkidle', { timeout: 40_000 }).catch(() => {})
  await p.waitForFunction(() => !document.querySelector('[class*=animate-pulse], [class*=skeleton], [aria-busy=true]'), null, { timeout: 30_000 }).catch(() => {})
  await p.waitForTimeout(ms)
}
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {})
const body = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
const focusInfo = (p) => p.evaluate(() => {
  const a = document.activeElement
  return a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40) + (a.closest('[data-project-row]') ? ' [data-project-row]' : '')
})

/** Own data: one project, one task (estimate 3, owned by member1), one objective. */
async function seed(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await signInAs(p, 'owner')
  const ws = (await api(p, 'GET', '/api/v1/workspaces')).j[0].id
  S.B = `/api/v1/workspaces/${ws}`
  S.AI = `/ai/workspaces/${ws}`
  const mem = (await api(p, 'GET', `${S.B}/members`)).j.items
  S.m1 = (mem.find((x) => x.email === 'circleai.member1@example.test') || {}).user_id
  const pr = await api(p, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('project'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-26', access: 'workspace', guests: false, ai: 'off' })
  console.log('PROJ', pr.s, pr.t)
  S.pid = pr.j && pr.j.id
  if (S.pid) S.projects.push(S.pid)
  const sts = (await api(p, 'GET', `${S.B}/projects/${S.pid}/statuses`)).j
  const t = await api(p, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: sts.items[0].id, title: N('task one'), assignee_ids: [S.m1].filter(Boolean), estimate: 3 })
  S.tid = t.j && t.j.id
  if (S.tid) S.tasks.push(S.tid)
  S.m2 = (mem.find((x) => x.email === 'circleai.member2@example.test') || {}).user_id
  const t2 = await api(p, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: sts.items[0].id, title: N('task two'), assignee_ids: [S.m2].filter(Boolean), estimate: 2 })
  if (t2.j && t2.j.id) S.tasks.push(t2.j.id)
  const ob = await api(p, 'POST', `${S.AI}/objectives`, { period: '2026-Q4', name: N('objective'), visible: 'everyone' })
  S.obj = ob.j && ob.j.id
  if (S.obj) S.objs.push(S.obj)
  R('owner', 'Setup: own data made', S.pid && S.tid ? 'info' : 'fail', JSON.stringify({ p: pr.s, t: t.s, o: ob.s, m1: !!S.m1 }))
  await ctx.close()
}
async function teardown(browser, name) {
  const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await signInAs(p, 'owner')
  for (const id of S.tasks) await api(p, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {})
  for (const id of S.objs) await api(p, 'DELETE', `${S.AI}/objectives/${id}`).catch(() => {})
  for (const id of S.projects) { const d = await api(p, 'DELETE', `${S.B}/projects/${id}`).catch(() => ({})); console.log('PROJDEL', d.s, d.t); if (d.s !== 200 && d.s !== 204) await api(p, 'PATCH', `${S.AI}/projects/${id}/archive`).catch(() => {}) }
  await ctx.close()
  fs.writeFileSync(path.join(tmp, `pw9-${name}.json`), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('PW8SUM', name, JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), notTested: c('not tested') }))
}
/** One signed-in context per call, closed after fn, so a crash costs one role. */
async function as(browser, role, fn, width = 1440, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  try {
    await signInAs(p, role)
    await fn(p)
  } catch (e) {
    const m = e.message.split('\n')[0]
    R(role, 'Run stopped', 'fail', (/crash/i.test(m) ? 'BROWSER: ' : '') + m)
  }
  await ctx.close().catch(() => {})
}
/** Runs the spec body for each role; name is the area. */
function area(name, roles, fn, { width, height } = {}) {
  test.describe.configure({ mode: 'serial' })
  test.setTimeout(900_000)
  test.beforeAll(async ({ browser }) => { await seed(browser) })
  test.afterAll(async ({ browser }) => { await teardown(browser, name) })
  test(name, async ({ browser }) => {
    for (const role of roles) {
      const n = rows.length
      await as(browser, role, (p) => fn(p, role), width, height)
      if (rows.slice(n).some((r) => /crash/i.test(r.note))) { R(role, 'Retry once after Page crashed (the browser, not the app)', 'info', ''); await as(browser, role, (p) => fn(p, role), width, height) }
    }
  })
}
module.exports = { test, area, R, S, N, api, go, shot, body, focusInfo, BASE }
