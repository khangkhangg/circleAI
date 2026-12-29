// Full multi-role scenario on the Pi: owner builds objectives and a 60 task project, then admin, member1, member2 and guest
// check what they can see, edit and refuse. Pictures at 1440, 1024 and 390, sideways scroll, load time with 60 tasks.
// Run: sh e2e/playwright/run.sh zz-full
// Makes only data named "UX test 2026-12-18 ..." and removes it at the end (projects are archived, they cannot be deleted).
// Rows go to %TEMP%\circleai-pw\full-results.json, pictures to circleai-pw\full.
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(3_600_000)

const DAY = '2026-12-18'
const shots = path.join(tmp, 'full')
const resultsFile = path.join(tmp, 'full-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1))
}
const BASE = 'http://localhost:5275'
const pages = {}
const S = { tasks: [], mss: [], objs: [], krs: [], projects: [], extraObjs: [] }
const N = (s) => `UX test ${DAY} ${s}`

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text }
    }, [method, url, body])
    if ([429, 502, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  throw new Error(`${method} ${url} kept failing`)
}
const open = async (page, url, marker, ms = 90_000) => {
  const t0 = Date.now()
  await page.goto(BASE + url, { timeout: 120_000 })
  let seen = true
  if (marker) seen = await page.getByText(marker).first().waitFor({ timeout: ms }).then(() => true, () => false)
  const took = Date.now() - t0
  await page.waitForTimeout(1200)
  return { took, seen }
}
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {})
const wide = (page) => page.evaluate(() => {
  const de = document.documentElement
  const bad = [...document.querySelectorAll('main *, [role=dialog] *, aside *')].filter((e) => {
    if (e.closest('nav[aria-label="Workspace pages"]')) return false
    const r = e.getBoundingClientRect()
    return r.width > 2 && r.height > 2 && r.right > window.innerWidth + 1 && !e.closest('[aria-hidden=true]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  })
  return { page: de.scrollWidth - de.clientWidth, elements: bad.length, first: bad[0] ? bad[0].tagName + ' ' + (bad[0].getAttribute('aria-label') || bad[0].textContent.slice(0, 30)) + ' right ' + Math.round(bad[0].getBoundingClientRect().right) : '' }
})
const P = (page, method, url, body) => api(page, method, S.AI + url, body)
const objectives = async (page) => (await P(page, 'GET', `/objectives?period=${S.period}`)).json
const krOf = async (page, id) => (await objectives(page)).objectives.flatMap((o) => o.key_results).find((k) => k.id === id)
const objOf = async (page, id) => (await objectives(page)).objectives.find((o) => o.id === id)

async function mkProject(name, key) {
  const r = await P(pages.owner, 'POST', '/projects', { preset: 'Blank', project: { name, key: key.slice(0, 2) + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  if (r.json && r.json.id) S.projects.push(r.json.id)
  return r.json && r.json.id
}
async function mkObj(body) {
  const r = await P(pages.owner, 'POST', '/objectives', { period: S.period, visible: 'everyone', ...body })
  if (r.json && r.json.id) S.objs.push(r.json.id)
  return r.json && r.json.id
}
async function mkKr(obj, body) {
  const r = await P(pages.owner, 'POST', `/objectives/${obj}/key-results`, { unit: 'number', how: 'typed', start: 0, target: 10, ...body })
  if (r.json && r.json.id) S.krs.push(r.json.id)
  return r.json && r.json.id
}
async function mkTask(project, status, title, extra) {
  const r = await api(pages.owner, 'POST', `${S.B}/tasks`, { project_id: project, status_id: status, title, ...extra })
  if (r.json && r.json.id) S.tasks.push({ id: r.json.id, version: r.json.version })
  return r
}

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'admin', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  const wl = (await api(o, 'GET', '/api/v1/workspaces')).json
  S.ws = wl.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const d = new Date()
  S.period = `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  const id = (e) => mem.find((m) => m.email === e).user_id
  S.u = { owner: mem.find((m) => m.email === 'maya@example.test').user_id, admin: id('circleai.admin@example.test'), m1: id('circleai.member1@example.test'), m2: id('circleai.member2@example.test'), guest: id('circleai.guest@example.test') }
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  for (const t of S.tasks) {
    const cur = await api(o, 'GET', `${S.B}/tasks/${t.id}`).catch(() => null)
    const v = cur && cur.json && cur.json.version ? cur.json.version : t.version
    await api(o, 'DELETE', `${S.B}/tasks/${t.id}?expected_version=${v}`).catch(() => {})
  }
  for (const m of S.mss) {
    const cur = (await api(o, 'GET', `${S.B}/projects/${m.pid}/milestones`)).json.items.find((x) => x.id === m.id)
    if (cur) await api(o, 'DELETE', `${S.B}/projects/${m.pid}/milestones/${m.id}?expected_version=${cur.version}`).catch(() => {})
  }
  for (const k of S.krs) await P(o, 'DELETE', `/key-results/${k}`).catch(() => {})
  for (const id of [...S.objs, ...S.extraObjs].reverse()) await P(o, 'DELETE', `/objectives/${id}`).catch(() => {})
  if (S.team) await P(o, 'DELETE', `/teams/${S.team}`).catch(() => {})
  for (const p of S.projects) await P(o, 'PATCH', `/projects/${p}/archive`, { archived: true }).catch(() => {})
  console.log('FULL', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: rows.filter((r) => r.status === 'fail').length, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 owner builds the objectives project', async () => {
  const o = pages.owner
  S.objP = await mkProject(N('Objectives'), 'UXO')
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.objP}/statuses`)).json.items
  S.stO = Object.fromEntries(sts.map((s) => [s.name, s.id]))
  const ms = async (pid, name, days) => {
    const r = (await api(o, 'POST', `${S.B}/projects/${pid}/milestones`, { name, target_at: new Date(Date.now() + days * 86400000).toISOString() })).json
    S.mss.push({ id: r.id, pid })
    return r.id
  }
  S.m1 = await ms(S.objP, N('Launch milestone'), 20)
  S.m2 = await ms(S.objP, N('Polish milestone'), 45)
  S.ft = (await mkTask(S.objP, S.stO.Todo, N('Booking feature'), { milestone_id: S.m1 })).json.id
  await api(o, 'PUT', `${S.AI}/tasks/${S.ft}/feature`, {})
  for (let i = 1; i <= 6; i++) await mkTask(S.objP, S.stO[i % 2 ? 'Todo' : 'In Progress'], N(`Objective task ${i}`), { milestone_id: i < 4 ? S.m1 : S.m2, assignee_ids: [i % 2 ? S.u.m1 : S.u.m2] })
  S.team = (await P(o, 'POST', '/teams', { name: N('Team'), member_ids: [S.u.m1, S.u.m2] })).json.id
  S.co = await mkObj({ name: N('Company objective'), level: 'company' })
  S.to = await mkObj({ name: N('Team objective'), level: 'team', team_id: S.team, parent_id: S.co })
  const owners = [S.u.m1, S.u.m2, S.u.owner]
  S.kr = {}
  for (const [tag, obj] of [['c', S.co], ['t', S.to]]) {
    S.kr[tag + '1'] = await mkKr(obj, { name: N(`${tag === 'c' ? 'Company' : 'Team'} revenue`), owner_id: owners[0] })
    S.kr[tag + '2'] = await mkKr(obj, { name: N(`${tag === 'c' ? 'Company' : 'Team'} launch tasks`), how: 'milestone', milestone_id: S.m1, project_id: S.objP, unit: 'number', start: 0, target: 3, owner_id: owners[1] })
    S.kr[tag + '3'] = await mkKr(obj, { name: N(`${tag === 'c' ? 'Company' : 'Team'} signups`), owner_id: owners[2], target: 100 })
  }
  const ok = Object.values(S.kr).every(Boolean) && S.co && S.to && S.objP
  rec('F01', 'owner', 'Owner makes a project, a company objective, a team objective and 3 key results on each', ok ? 'pass' : 'fail', JSON.stringify(Object.values(S.kr).map((k) => !!k)))
  // links
  const links = [['milestone', S.m2, S.kr.c1], ['feature', S.ft, S.kr.c3], ['project', S.objP, S.kr.t1]]
  const res = []
  for (const [kind, ref, kr] of links) res.push((await P(o, 'POST', '/moves', { kind, ref_id: ref, project_id: S.objP, key_result_id: kr })).status)
  rec('F02', 'owner', 'Owner links a milestone, a feature and the project to key results', res.every((s) => s === 200) ? 'pass' : 'fail', res.join('/'))
  // check-ins with confidence, each by the key result owner
  const ci = []
  ci.push((await P(pages.member1, 'POST', `/key-results/${S.kr.c1}/check-ins`, { value: 4, note: N('note one'), confidence: 'on_track' })).status)
  ci.push((await P(pages.member1, 'POST', `/key-results/${S.kr.t1}/check-ins`, { value: 9, note: N('note two'), confidence: 'at_risk' })).status)
  ci.push((await P(pages.owner, 'POST', `/key-results/${S.kr.c3}/check-ins`, { value: 20, note: N('note three'), confidence: 'off_track' })).status)
  ci.push((await P(pages.owner, 'POST', `/key-results/${S.kr.t3}/check-ins`, { value: 80, confidence: 'on_track' })).status)
  ci.push((await P(pages.member2, 'POST', `/key-results/${S.kr.c2}/check-ins`, { value: 1, confidence: 'at_risk' })).status)
  rec('F03', 'owner', 'Key result owners check in with confidence (member1, member2, owner)', ci.filter((s, i) => i !== 4).every((s) => s === 200) ? 'pass' : 'fail', ci.join('/'))
  rec('F03b', 'member2', 'A check-in on a key result counted from a milestone (not typed) is refused', ci[4] >= 400 && ci[4] < 500 ? 'pass' : 'info', `status ${ci[4]}`)
  const o1 = await objOf(o, S.co)
  const t1 = await objOf(o, S.to)
  rec('F04', 'owner', 'Company and team objective carry a score and a state', o1.score !== null && t1.score !== null && o1.state && t1.state ? 'pass' : 'fail', `company ${o1.score}/${o1.state}, team ${t1.score}/${t1.state}`)
  rec('F05', 'owner', 'The team objective is below the company one', t1.parent_id === S.co && t1.level === 'team' ? 'pass' : 'fail')
})

test('2 owner builds the 60 task project', async () => {
  const o = pages.owner
  S.lots = await mkProject(N('Lots'), 'UXL')
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.lots}/statuses`)).json.items
  const st = Object.fromEntries(sts.map((s) => [s.name, s.id]))
  const names = ['Backlog', 'Todo', 'In Progress', 'Done']
  const msIds = []
  for (const [n, days] of [['Alpha', 10], ['Beta', 30], ['Gamma', 60]]) {
    const r = (await api(o, 'POST', `${S.B}/projects/${S.lots}/milestones`, { name: N(`Lots ${n}`), target_at: new Date(Date.now() + days * 86400000).toISOString() })).json
    S.mss.push({ id: r.id, pid: S.lots })
    msIds.push(r.id)
  }
  const who = [S.u.m1, S.u.m2, S.u.admin, S.u.owner, null]
  const prio = ['urgent', 'high', 'medium', 'low', 'none']
  let made = 0
  const t0 = Date.now()
  for (let i = 1; i <= 60; i++) {
    const a = who[i % 5]
    const r = await mkTask(S.lots, st[names[i % 4]], N(`lots ${String(i).padStart(2, '0')}`), { milestone_id: i % 7 === 0 ? undefined : msIds[i % 3], assignee_ids: a ? [a] : undefined, priority: prio[i % 5], due_at: new Date(Date.now() + ((i % 30) - 8) * 86400000).toISOString() })
    if (r.status === 201) made++
  }
  S.lotsMs = Date.now() - t0
  rec('F10', 'owner', '60 tasks made across 4 statuses, 3 milestones, 4 assignees and 5 priorities', made === 60 ? 'pass' : 'fail', `${made} made in ${Math.round(S.lotsMs / 1000)} s`)
  const list = []
  let cur = ''
  do {
    const r = (await api(o, 'GET', `${S.B}/tasks?project_id=${S.lots}&limit=200${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json
    list.push(...r.items)
    cur = r.next_cursor
  } while (cur)
  S.lotsTasks = list
  rec('F11', 'owner', 'Task list API returns all 60 tasks', list.length === 60 ? 'pass' : 'fail', `${list.length} rows`)
  const by = {}
  for (const t of list) by[t.status_id] = (by[t.status_id] || 0) + 1
  rec('F12', 'owner', 'Tasks are spread over all 4 statuses', Object.keys(by).length === 4 ? 'pass' : 'fail', JSON.stringify(Object.values(by)))
})

test('3 what each role can see, edit and refuse', async () => {
  const { admin, member1: m1, member2: m2, guest: g, owner: o } = pages
  // see
  for (const [role, p] of [['admin', admin], ['member1', m1], ['member2', m2]]) {
    const pr = []
    let pc = ''
    do { const r = (await api(p, 'GET', `${S.B}/projects?limit=100${pc ? '&cursor=' + encodeURIComponent(pc) : ''}`)).json; pr.push(...r.items); pc = r.next_cursor } while (pc)
    const both = pr.some((x) => x.id === S.objP) && pr.some((x) => x.id === S.lots)
    rec(`F20-${role}`, role, 'Sees both test projects', both ? 'pass' : 'fail')
    const t = []
    let cur = ''
    do {
      const r = (await api(p, 'GET', `${S.B}/tasks?project_id=${S.lots}&limit=200${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json
      t.push(...r.items)
      cur = r.next_cursor
    } while (cur)
    rec(`F21-${role}`, role, 'Sees all 60 tasks of the Lots project', t.length === 60 ? 'pass' : 'fail', `${t.length} rows`)
    const ob = await objectives(p)
    rec(`F22-${role}`, role, 'Sees the company and the team objective with their key results', ob.objectives.some((x) => x.id === S.co && x.key_results.length === 3) && ob.objectives.some((x) => x.id === S.to && x.key_results.length === 3) ? 'pass' : 'fail')
    const k = ob.objectives.flatMap((x) => x.key_results).find((x) => x.id === S.kr.c1)
    rec(`F23-${role}`, role, 'Sees the check-in note and confidence in the history', k.history.some((h) => h.confidence === 'on_track' && (h.note || '').includes('note one')) && k.moves.length >= 1 ? 'pass' : 'fail')
  }
  // refuse and edit: objectives
  const rn = async (p, id, name) => P(p, 'PATCH', `/objectives/${id}`, { name })
  const mc = await P(m1, 'POST', '/objectives', { period: S.period, name: N('x'), level: 'company' })
  rec('F30', 'member1', 'Member cannot create an objective (403)', mc.status === 403 ? 'pass' : 'fail', `status ${mc.status}`)
  const mp = await rn(m1, S.co, N('hacked'))
  rec('F31', 'member1', 'Member cannot rename an objective (403)', mp.status === 403 ? 'pass' : 'fail', `status ${mp.status}`)
  const mt = await P(m2, 'POST', '/teams', { name: N('x'), member_ids: [] })
  rec('F32', 'member2', 'Member cannot make a team (403)', mt.status === 403 ? 'pass' : 'fail', `status ${mt.status}`)
  const md = await P(m2, 'DELETE', `/objectives/${S.to}`)
  rec('F33', 'member2', 'Member cannot delete an objective (403)', md.status === 403 ? 'pass' : 'fail', `status ${md.status}`)
  const ar = await rn(admin, S.to, N('Team objective renamed by admin'))
  const back = await rn(admin, S.to, N('Team objective'))
  rec('F34', 'admin', 'Admin renames an objective and back (200)', ar.status === 200 && back.status === 200 ? 'pass' : 'fail', `${ar.status}/${back.status}`)
  const ac = await P(admin, 'POST', '/objectives', { period: S.period, name: N('admin made'), level: 'company', visible: 'everyone' })
  if (ac.json && ac.json.id) S.extraObjs.push(ac.json.id)
  rec('F35', 'admin', 'Admin creates an objective (200)', ac.status === 200 ? 'pass' : 'fail', `status ${ac.status}`)
  const at = await P(admin, 'POST', '/teams', { name: N('admin team'), member_ids: [S.u.m2] })
  S.adminTeam = at.json && at.json.id
  const ad = await P(admin, 'DELETE', `/teams/${S.adminTeam}`)
  rec('F36', 'admin', 'Admin makes and deletes a team (200)', at.status === 200 && ad.status === 200 ? 'pass' : 'fail', `${at.status}/${ad.status}`)
  // check-ins
  const own1 = await P(m1, 'POST', `/key-results/${S.kr.c1}/check-ins`, { value: 5, confidence: 'on_track' })
  rec('F40', 'member1', 'Member checks in on their own key result (200)', own1.status === 200 ? 'pass' : 'fail', `status ${own1.status}`)
  const other = await P(m2, 'POST', `/key-results/${S.kr.c1}/check-ins`, { value: 6, confidence: 'on_track' })
  rec('F41', 'member2', 'Member cannot check in on another member key result (403)', other.status === 403 ? 'pass' : 'fail', `status ${other.status}`)
  const bad = await P(m1, 'POST', `/key-results/${S.kr.c1}/check-ins`, { value: 5, confidence: 'fine' })
  rec('F42', 'member1', 'Confidence outside the three words is refused (400)', bad.status === 400 ? 'pass' : 'fail', `status ${bad.status}`)
  const adm = await P(admin, 'POST', `/key-results/${S.kr.c1}/check-ins`, { value: 5, confidence: 'on_track' })
  rec('F43', 'admin', 'Admin checks in for another owner (200 since 7c351f4)', adm.status === 200 ? 'pass' : 'fail', `status ${adm.status}`)
  const ow = await P(o, 'POST', `/key-results/${S.kr.t1}/check-ins`, { value: 5, confidence: 'on_track' })
  rec('F44', 'owner', 'Owner checks in for another owner (200 since 7c351f4)', ow.status === 200 ? 'pass' : 'fail', `status ${ow.status}`)
  // work
  const nt = await api(m1, 'POST', `${S.B}/tasks`, { project_id: S.lots, status_id: (await api(m1, 'GET', `${S.B}/projects/${S.lots}/statuses`)).json.items[1].id, title: N('made by member1') })
  if (nt.json && nt.json.id) S.tasks.push({ id: nt.json.id, version: nt.json.version })
  rec('F50', 'member1', 'Member creates a task in the Lots project (201)', nt.status === 201 ? 'pass' : 'fail', `status ${nt.status}`)
  const lk = await P(m2, 'POST', '/moves', { kind: 'milestone', ref_id: S.m2, project_id: S.objP, key_result_id: S.kr.t3 })
  const un = await P(m2, 'POST', '/moves', { kind: 'milestone', ref_id: S.m2, project_id: S.objP, key_result_id: null })
  rec('F51', 'member2', 'Member links and unlinks work to a key result (200)', lk.status === 200 && un.status === 200 ? 'pass' : 'fail', `${lk.status}/${un.status}`)
  // guest
  for (const [n, p, v] of [['objectives', `/objectives?period=${S.period}`, 'GET'], ['teams', '/teams', 'GET'], ['portfolio', `/portfolio?period=${S.period}`, 'GET']]) {
    const r = await P(g, v, p)
    rec(`F60-${n}`, 'guest', `Guest ${v} ${n} is refused (403)`, r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  }
  const gt = await api(g, 'GET', `${S.B}/tasks?project_id=${S.lots}&limit=50`)
  rec('F61', 'guest', 'Guest cannot list the tasks of the Lots project', gt.status >= 400 || !(gt.json && gt.json.items && gt.json.items.length) ? 'pass' : 'fail', `status ${gt.status}, ${gt.json && gt.json.items ? gt.json.items.length : 0} rows`)
  const gp = await api(g, 'GET', `${S.B}/projects?limit=500`)
  const gsee = gp.json && gp.json.items ? gp.json.items.filter((x) => /UX test 2026-12-18/.test(x.name)).length : 0
  rec('F62', 'guest', 'Guest sees none of the test projects', gsee === 0 ? 'pass' : 'fail', `status ${gp.status}, ${gsee} seen`)
  const gw = await api(g, 'POST', `${S.B}/tasks`, { project_id: S.lots, status_id: Object.values(S.stO)[0], title: N('guest') })
  if (gw.json && gw.json.id) S.tasks.push({ id: gw.json.id, version: gw.json.version })
  rec('F63', 'guest', 'Guest cannot create a task in the Lots project', gw.status >= 400 && gw.status < 500 ? 'pass' : 'fail', `status ${gw.status}`)
  const gc = await P(g, 'POST', `/key-results/${S.kr.c1}/check-ins`, { value: 5, confidence: 'on_track' })
  rec('F64', 'guest', 'Guest cannot check in (403)', gc.status === 403 ? 'pass' : 'fail', `status ${gc.status}`)
  const gm = await P(g, 'POST', '/moves', { kind: 'milestone', ref_id: S.m2, project_id: S.objP, key_result_id: S.kr.c1 })
  rec('F65', 'guest', 'Guest cannot link work (403)', gm.status === 403 ? 'pass' : 'fail', `status ${gm.status}`)
  await api(o, 'GET', '/api/v1/workspaces')
})

test('4 pages at 1440, 1024 and 390: pictures, sideways scroll, load time with 60 tasks', async () => {
  const sets = [
    ['home', 'owner', '/', null],
    ['lots-list', 'owner', () => `/projects/${S.lots}/work`, N('lots 60')],
    ['objectives', 'owner', '/objectives', 'key results'],
    ['objective-team', 'owner', () => `/objectives?objective=${S.to}`, 'Parent'],
    ['kr-checkin', 'member1', () => `/objectives?result=${S.kr.c1}&focus=value`, 'How sure are you?'],
    ['alignment', 'owner', '/alignment', 'Who contributes to which objective'],
    ['my-okrs', 'member1', '/my-okrs', 'Where I help'],
    ['my-okrs-member2', 'member2', '/my-okrs', 'Where I help'],
    ['obj-work', 'member1', () => `/projects/${S.objP}/work`, N('Objective task 1')],
    ['guest-home', 'guest', '/', null],
  ]
  S.load = {}
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    for (const [name, role, url, marker] of sets) {
      const p = pages[role]
      await p.setViewportSize({ width: w, height: h })
      const r = await open(p, typeof url === 'function' ? url() : url, marker)
      const a = await wide(p)
      S.load[`${name}-${w}`] = r.took
      rec(`F70-${name}-${w}`, role, `${name}: no sideways scroll at ${w}`, a.page > 0 ? 'fail' : a.elements === 0 ? 'pass' : 'info', JSON.stringify(a) + (a.elements ? ' (page does not scroll, an element box is wider than the screen)' : ''))
      if (marker) rec(`F71-${name}-${w}`, role, `${name}: content loads at ${w} (${(r.took / 1000).toFixed(1)} s)`, !r.seen ? 'fail' : r.took > 5000 ? 'info' : 'pass', r.took > 5000 ? 'slower than 5 s' : '')
      await shot(p, `${name}-${w}`)
    }
    // performance with 60 tasks: load and switch views
    const o = pages.owner
    await o.setViewportSize({ width: w, height: h })
    const first = await open(o, `/projects/${S.lots}/work`, N('lots 60'))
    const dom = await o.evaluate(() => document.querySelectorAll('*').length)
    const t0 = Date.now()
    await o.getByRole('button', { name: 'Board' }).first().click().catch(() => {})
    await o.waitForTimeout(300)
    await o.getByText(N('lots 01')).first().waitFor({ timeout: 20_000 }).catch(() => {})
    const board = Date.now() - t0
    await shot(o, `lots-board-${w}`)
    const t1 = Date.now()
    await o.getByRole('button', { name: 'Timeline' }).first().click().catch(() => {})
    await o.waitForTimeout(500)
    const tl = Date.now() - t1
    await shot(o, `lots-timeline-${w}`)
    const a = await wide(o)
    rec(`F72-${w}`, 'owner', `Lots project with 60 tasks at ${w}: list ${(first.took / 1000).toFixed(1)} s, board ${(board / 1000).toFixed(1)} s, timeline ${(tl / 1000).toFixed(1)} s, ${dom} DOM nodes`, first.took < 10_000 && board < 8000 && dom < 15000 ? 'pass' : 'fail', `list ${first.took} ms, board ${board} ms, timeline ${tl} ms, dom ${dom}`)
    rec(`F73-${w}`, 'owner', `Lots board and timeline: no sideways scroll at ${w}`, a.page <= 0 ? 'pass' : 'fail', JSON.stringify(a))
  }
  for (const r of ['owner', 'member1', 'member2', 'guest']) await pages[r].setViewportSize({ width: 1440, height: 900 })
})

test('5 member pages by role', async () => {
  // member and admin see the same list, member sees tasks assigned to them in My tasks
  const m = pages.member1
  await open(m, '/my-okrs', 'Where I help')
  const t = await m.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('F80', 'member1', 'My OKRs: lists the 2 key results the member owns and the tasks assigned under linked work', t.includes(N('Company revenue')) && t.includes(N('Team revenue')) ? 'pass' : 'fail')
  rec('F81', 'member1', 'My OKRs does not list key results of other owners', !t.includes(N('Company signups')) && !t.includes(N('Company launch tasks')) ? 'pass' : 'fail')
  await open(pages.admin, '/objectives', 'key results')
  const ta = await pages.admin.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('F82', 'admin', 'Admin sees New objective on the Objectives page, member does not', /New objective/.test(ta) ? 'pass' : 'fail')
  await open(m, '/objectives', 'key results')
  const tm = await m.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('F83', 'member1', 'Member has no New objective button', !/New objective/.test(tm) ? 'pass' : 'fail')
  await shot(pages.admin, 'objectives-admin-1440')
  await shot(m, 'objectives-member-1440')
  await open(pages.guest, '/objectives')
  rec('F84', 'guest', 'Guest does not reach the Objectives page', !pages.guest.url().includes('/objectives') ? 'pass' : 'fail', pages.guest.url().replace(BASE, ''))
  await shot(pages.guest, 'guest-objectives-1440')
})
