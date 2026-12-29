// Shared parts of the pw14 round. Test data is named PW test 2026-12-27 and removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs, tmp } = require('./helpers')

const BASE = 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-pw14')
fs.mkdirSync(OUT, { recursive: true })
const N = (s) => `PW test 2026-12-27 ${s}`
const rows = []
const R = (role, check, status, note = '') => {
  rows.push({ role, check, status, note: String(note).slice(0, 400) })
  console.log('RR', role, check, status, String(note).slice(0, 260))
}
const S = { tasks: [], projects: [], docs: [], t: {} }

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

/** Own data: a project named PW test 2026-12-27 m with 6 tasks. Fixed baseline is read by the spec. */
async function seed(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await signInAs(p, 'owner')
  const ws = (await api(p, 'GET', '/api/v1/workspaces')).j[0].id
  S.ws = ws
  S.B = `/api/v1/workspaces/${ws}`
  S.AI = `/ai/workspaces/${ws}`
  const mem = (await api(p, 'GET', `${S.B}/members`)).j.items
  const by = (n) => (mem.find((x) => x.email === `circleai.${n}@example.test`) || {}).user_id
  S.u = { admin: by('admin'), m1: by('member1'), m2: by('member2') }
  const pr = await api(p, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('m'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-27', access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.j && pr.j.id
  if (S.pid) S.projects.push(S.pid)
  S.pj = pr
  const st = (await api(p, 'GET', `${S.B}/projects/${S.pid}/statuses`)).j.items[0].id
  S.st = st
  S.mk = async (p, key, title, who, estimate, due) => {
    const t = await api(p, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: st, title: N(title), assignee_ids: who ? [who] : [], ...(estimate ? { estimate } : {}), ...(due ? { due_at: due } : {}) })
    if (t.j && t.j.id) { S.tasks.push(t.j.id); S.t[key] = t.j.id } else R('owner', 'Setup task ' + key, 'fail', t.t)
  }
  R('owner', 'Setup: own data made', S.pid ? 'info' : 'fail', JSON.stringify({ p: pr.s, u: S.u }))
  await ctx.close()
}

async function teardown(browser, name) {
  const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await signInAs(p, 'owner')
  for (const id of S.docs) await api(p, 'DELETE', `${S.B}/pages/${id}`).catch(() => {})
  for (const id of S.tasks) await api(p, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {})
  for (const id of S.projects) {
    const g = await api(p, 'GET', `${S.B}/projects/${id}`).catch(() => ({})); const d = await api(p, 'DELETE', `${S.B}/projects/${id}?expected_version=${g.j && g.j.version}`).catch(() => ({}))
    console.log('PROJDEL', d.s, d.t)
    if (d.s !== 200 && d.s !== 204) await api(p, 'PATCH', `${S.AI}/projects/${id}/archive`, { archived: true }).catch(() => {})
  }
  await ctx.close()
  fs.writeFileSync(path.join(tmp, `pw14-${name}.json`), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('PW14SUM', name, JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), notTested: c('not tested') }))
}

async function as(browser, role, fn, width = 1440, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  try { await signInAs(p, role); await fn(p) } catch (e) {
    const m = e.message.split('\n')[0]
    R(role, 'Run stopped', 'fail', m)
  }
  await ctx.close().catch(() => {})
}

module.exports = { test, R, S, N, api, go, shot, body, as, seed, teardown, rows, OUT, BASE, path, fs }
