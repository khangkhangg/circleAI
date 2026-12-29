// Build 7c351f4 extras on the Pi: owner and admin check in for a member, tag, parent risk reason,
// My year, /check-in page, Lots list due date at 390, Moves box with no links, cold loads,
// and the Intake public link as an anonymous visitor.
// Run: sh e2e/playwright/run.sh zz-full2
// Makes only data named "UX test 2026-12-18 ..." and removes it (projects are archived, forms are closed).
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(3_600_000)

const DAY = '2026-12-18'
const shots = path.join(tmp, 'full2')
const resultsFile = path.join(tmp, 'full2-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 2))
}
const BASE = 'http://localhost:5275'
const pages = {}
const S = { ws: null, projects: [], objs: [], krs: [], team: null, forms: [], tasks: [] }
const N = (s) => `UX test ${DAY} ${s}`

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch { }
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
  const seen = marker ? await page.getByText(marker).first().waitFor({ timeout: ms }).then(() => true, () => false) : true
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
  return { page: de.scrollWidth - de.clientWidth, elements: bad.length }
})

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'admin', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const d = new Date()
  S.period = `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`
  S.year = d.getFullYear()
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  const id = (e) => mem.find((m) => m.email === e).user_id
  S.u = { owner: id('maya@example.test'), admin: id('circleai.admin@example.test'), m1: id('circleai.member1@example.test'), m2: id('circleai.member2@example.test') }
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  for (const t of S.tasks) {
    const cur = await api(o, 'GET', `${S.B}/tasks/${t.id}`).catch(() => null)
    const v = cur && cur.json && cur.json.version ? cur.json.version : t.version
    await api(o, 'DELETE', `${S.B}/tasks/${t.id}?expected_version=${v}`).catch(() => {})
  }
  for (const k of S.krs) await api(o, 'DELETE', `${S.AI}/key-results/${k}`).catch(() => {})
  for (const id of [...S.objs].reverse()) await api(o, 'DELETE', `${S.AI}/objectives/${id}`).catch(() => {})
  if (S.team) await api(o, 'DELETE', `${S.AI}/teams/${S.team}`).catch(() => {})
  for (const f of S.forms) await api(o, 'PATCH', `${S.AI}/intake/${f}`, { closed: true }).catch(() => {})
  for (const p of S.projects) await api(o, 'PATCH', `${S.AI}/projects/${p}/archive`, { archived: true }).catch(() => {})
  console.log('FULL2', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: rows.filter((r) => r.status === 'fail').length, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 roles check in, tag, parent reason, My year (API)', async () => {
  const o = pages.owner
  const mkObj = async (body) => {
    const r = await api(o, 'POST', `${S.AI}/objectives`, { period: S.period, visible: 'everyone', ...body })
    if (r.json && r.json.id) S.objs.push(r.json.id)
    return r.json
  }
  const t = await api(o, 'POST', `${S.AI}/teams`, { name: N('Team'), member_ids: [S.u.m1, S.u.m2] })
  S.team = t.json && t.json.id
  S.co = (await mkObj({ name: N('Company objective'), level: 'company' })).id
  S.to = (await mkObj({ name: N('Team objective'), level: 'team', team_id: S.team, parent_id: S.co })).id
  const mk = async (obj, name, owner, target = 10) => {
    const r = await api(o, 'POST', `${S.AI}/objectives/${obj}/key-results`, { name, unit: 'number', how: 'typed', start: 0, target, owner_id: owner })
    if (r.json && r.json.id) S.krs.push(r.json.id)
    return r.json && r.json.id
  }
  S.k1 = await mk(S.to, N('Signups'), S.u.m1)
  S.k2 = await mk(S.co, N('Revenue'), S.u.owner)
  rec('G01', 'owner', 'A company objective, a team objective under it and two key results are made', S.co && S.to && S.k1 && S.k2 ? 'pass' : 'fail', `${!!S.co}/${!!S.to}/${!!S.k1}/${!!S.k2}`)

  const ci = (p, kr, body) => api(p, 'POST', `${S.AI}/key-results/${kr}/check-ins`, body)
  let r = await ci(o, S.k1, { value: 2, note: N('owner for member'), confidence: 'on_track' })
  rec('G02', 'owner', 'Owner checks in for a member\'s key result', r.status === 200 ? 'pass' : 'fail', `status ${r.status} ${r.text.slice(0, 80)}`)
  r = await ci(pages.admin, S.k1, { value: 3, note: N('admin for member'), confidence: 'on_track' })
  rec('G03', 'admin', 'Admin checks in for a member\'s key result', r.status === 200 ? 'pass' : 'fail', `status ${r.status} ${r.text.slice(0, 80)}`)
  r = await ci(pages.member2, S.k1, { value: 4, confidence: 'on_track' })
  rec('G04', 'member2', 'Another member is refused on that key result', r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  r = await ci(pages.guest, S.k1, { value: 4, confidence: 'on_track' })
  rec('G05', 'guest', 'Guest is refused (403)', r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  r = await ci(pages.member1, S.k1, { value: 5, note: N('own'), confidence: 'on_track' })
  rec('G06', 'member1', 'The key result owner still checks in', r.status === 200 ? 'pass' : 'fail', `status ${r.status}`)
  r = await ci(o, S.k1, { value: 6, date: '2999-01-01', confidence: 'on_track' })
  rec('G07', 'owner', 'A check-in dated in the future is refused (400)', r.status === 400 ? 'pass' : 'fail', `status ${r.status}`)
  r = await ci(o, S.k1, { value: 6, date: '2001-01-01', confidence: 'on_track' })
  rec('G08', 'owner', 'A check-in dated before the period is refused (400)', r.status === 400 ? 'pass' : 'fail', `status ${r.status}`)

  // tag
  r = await api(o, 'PATCH', `${S.AI}/key-results/${S.k1}`, { tag: 'committed' })
  rec('G10', 'owner', 'Owner sets tag committed on a key result', r.status === 200 ? 'pass' : 'fail', `status ${r.status} ${r.text.slice(0, 80)}`)
  const list = async (p) => ((await api(p, 'GET', `${S.AI}/objectives?period=${S.period}`)).json || { objectives: [] }).objectives
  let ko = (await list(o)).flatMap((x) => x.key_results).find((k) => k.id === S.k1)
  rec('G11', 'owner', 'The tag is read back as committed', ko && ko.tag === 'committed' ? 'pass' : 'fail', ko && ko.tag)
  r = await api(o, 'PATCH', `${S.AI}/key-results/${S.k1}`, { tag: 'stretch' })
  rec('G12', 'owner', 'Tag stretch is accepted', r.status === 200 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(o, 'PATCH', `${S.AI}/key-results/${S.k1}`, { tag: 'bogus' })
  rec('G13', 'owner', 'An unknown tag is refused (400)', r.status === 400 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(pages.member2, 'PATCH', `${S.AI}/key-results/${S.k1}`, { tag: 'committed' })
  rec('G14', 'member2', 'Another member cannot set a tag', r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(pages.guest, 'PATCH', `${S.AI}/key-results/${S.k1}`, { tag: 'committed' })
  rec('G15', 'guest', 'Guest cannot set a tag', r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(o, 'PATCH', `${S.AI}/key-results/${S.k1}`, { tag: null })
  rec('G16', 'owner', 'Tag is cleared with null', r.status === 200 ? 'pass' : 'fail', `status ${r.status}`)

  // parent risk reason: the child goes at risk, then the parent keeps a reason
  await ci(o, S.k1, { value: 1, note: N('at risk'), confidence: 'at_risk' })
  let objs = await list(o)
  let co = objs.find((x) => x.id === S.co), to = objs.find((x) => x.id === S.to)
  rec('G20', 'owner', 'A child objective with an at risk key result is at risk', to && to.state === 'at_risk' ? 'pass' : 'fail', to && to.state)
  rec('G21', 'owner', 'The parent is flagged at risk by its child', co && co.state === 'at_risk' ? 'pass' : 'info', co && co.state)
  r = await api(o, 'PATCH', `${S.AI}/objectives/${S.co}`, { name: co.name, visible: co.visible, level: co.level, risk_reason: 'Held until the Q launch' })
  rec('G22', 'owner', 'Owner saves a risk reason on the parent', r.status === 200 ? 'pass' : 'fail', `status ${r.status} ${r.text.slice(0, 80)}`)
  objs = await list(o)
  co = objs.find((x) => x.id === S.co); to = objs.find((x) => x.id === S.to)
  rec('G23', 'owner', 'With a reason the parent is no longer flagged by its child', co && co.state !== 'at_risk' ? 'pass' : 'fail', co && co.state)
  rec('G24', 'owner', 'The child stays at risk and the reason reads back', to && to.state === 'at_risk' && co && co.risk_reason === 'Held until the Q launch' ? 'pass' : 'fail', `${to && to.state} / ${co && co.risk_reason}`)
  r = await api(pages.member2, 'PATCH', `${S.AI}/objectives/${S.co}`, { name: co.name, visible: co.visible, level: co.level, risk_reason: 'x' })
  rec('G25', 'member2', 'A member cannot change a risk reason', r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(o, 'PATCH', `${S.AI}/objectives/${S.co}`, { name: co.name, visible: co.visible, level: co.level, risk_reason: 'y'.repeat(400) })
  const back = (await list(o)).find((x) => x.id === S.co)
  rec('G26', 'owner', 'A long risk reason is cut to 300 characters', r.status === 200 && back.risk_reason.length <= 300 ? 'pass' : 'info', `status ${r.status} len ${back && back.risk_reason && back.risk_reason.length}`)
  await api(o, 'PATCH', `${S.AI}/objectives/${S.co}`, { name: co.name, visible: co.visible, level: co.level, risk_reason: '' })

  // My year
  r = await api(o, 'GET', `${S.AI}/my-year?year=${S.year}`)
  rec('G30', 'owner', 'My year returns 4 quarters', r.status === 200 && r.json.quarters && r.json.quarters.length === 4 ? 'pass' : 'fail', `status ${r.status} ${r.text.slice(0, 120)}`)
  const q = r.json && r.json.quarters && r.json.quarters.find((x) => x.period === S.period)
  rec('G31', 'owner', 'This quarter has a score from the objective the owner owns', q && q.score !== null ? 'pass' : 'fail', JSON.stringify(q))
  r = await api(pages.member1, 'GET', `${S.AI}/my-year?year=${S.year}`)
  rec('G32', 'member1', 'A member reads My year', r.status === 200 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(pages.guest, 'GET', `${S.AI}/my-year?year=${S.year}`)
  rec('G33', 'guest', 'Guest is refused My year (403)', r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  r = await api(o, 'GET', `${S.AI}/my-year?year=abc`)
  rec('G34', 'owner', 'A bad year is refused (400)', r.status === 400 ? 'pass' : 'fail', `status ${r.status}`)
})

test('1b bb08270: new milestone, delete order, entered by, Tag, risk reason, quiet days', async () => {
  const o = pages.owner
  // a milestone and a project made seconds before the key result that uses them
  const p = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('Fresh'), key: 'UX' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  if (p.json && p.json.id) S.projects.push(p.json.id)
  const ms = await api(o, 'POST', `${S.B}/projects/${p.json.id}/milestones`, { name: N('Fresh milestone'), target_at: new Date(Date.now() + 20 * 86400000).toISOString() })
  const k = await api(o, 'POST', `${S.AI}/objectives/${S.to}/key-results`, { name: N('Fresh milestone KR'), unit: 'number', how: 'milestone', milestone_id: ms.json.id, project_id: p.json.id, start: 0, target: 3, owner_id: S.u.m1 })
  if (k.json && k.json.id) S.krs.push(k.json.id)
  rec('J01', 'owner', 'A key result with a milestone made seconds before is saved (no waiting)', k.status === 200 ? 'pass' : 'fail', `status ${k.status} ${k.text.slice(0, 80)}`)
  // delete an objective right after its key results
  const ob = await api(o, 'POST', `${S.AI}/objectives`, { period: S.period, visible: 'everyone', level: 'company', name: N('Delete order') })
  const kk = [] 
  for (let i = 0; i < 2; i++) kk.push((await api(o, 'POST', `${S.AI}/objectives/${ob.json.id}/key-results`, { name: N('Delete order KR ' + i), unit: 'number', how: 'typed', start: 0, target: 5, owner_id: S.u.owner })).json.id)
  await api(o, 'POST', `${S.AI}/key-results/${kk[0]}/check-ins`, { value: 1, confidence: 'on_track' })
  const dk = []
  for (const id of kk) dk.push((await api(o, 'DELETE', `${S.AI}/key-results/${id}`)).status)
  const dob = await api(o, 'DELETE', `${S.AI}/objectives/${ob.json.id}`)
  if (dob.status !== 200) S.objs.push(ob.json.id)
  rec('J02', 'owner', 'An objective is deleted right after its key results', dk.every((s) => s === 200) && dob.status === 200 ? 'pass' : 'fail', `key results ${dk.join('/')}, objective ${dob.status} ${dob.text.slice(0, 80)}`)

  // entered by X for Y in the history of the panel
  const m = pages.member1
  const op = pages.owner
  await open(op, `/objectives?result=${S.k1}&focus=value`, 'How sure are you?')
  const body = await op.locator('body').innerText()
  await shot(op, 'panel-history-entered-by-1440')
  rec('J10', 'owner', 'The history says who entered a check-in for the key result owner', /entered by .+ for .+/i.test(body) ? 'pass' : 'fail', (body.match(/entered by[^\n]*/i) || ['none'])[0])
  // Tag in the key result edit
  const tagRow = op.getByText('Tag', { exact: true }).first()
  const hasTag = (await tagRow.count()) > 0
  rec('J11', 'owner', 'The key result edit has a Tag row', hasTag ? 'pass' : 'fail')
  if (hasTag) {
    await op.getByRole('combobox', { name: 'Tag' }).click().catch(() => {})
    await op.getByRole('option', { name: /committed/i }).first().click().catch(() => {})
    await op.waitForTimeout(2500)
    const got = ((await api(o, 'GET', `${S.AI}/objectives?period=${S.period}`)).json.objectives || []).flatMap((x) => x.key_results).find((x) => x.id === S.k1)
    await shot(op, 'panel-tag-1440')
    rec('J12', 'owner', 'Tag committed chosen in the panel is saved', got && got.tag === 'committed' ? 'pass' : 'info', `tag ${got && got.tag}`)
  }
  // risk reason in the objective panel
  await open(op, `/objectives?objective=${S.co}`, 'Parent')
  const rr = op.locator('input[aria-label="Risk reason"]')
  const has = (await rr.count()) > 0
  await shot(op, 'panel-risk-reason-1440')
  rec('J20', 'owner', 'The objective panel of an objective with children shows a Risk reason field', has ? 'pass' : 'fail')
  if (has) {
    await rr.fill(N('panel reason'))
    await rr.blur()
    await op.waitForTimeout(2500)
    const co = ((await api(o, 'GET', `${S.AI}/objectives?period=${S.period}`)).json.objectives || []).find((x) => x.id === S.co)
    rec('J21', 'owner', 'A risk reason typed in the panel is saved', co && co.risk_reason === N('panel reason') ? 'pass' : 'fail', co && co.risk_reason)
    await open(op, `/objectives?objective=${S.co}`, 'Parent')
    rec('J22', 'owner', 'The saved risk reason shows again after a reload', (await op.locator('input[aria-label="Risk reason"]').inputValue()) === N('panel reason') ? 'pass' : 'fail')
  }
  // quiet days on a new key result: not nagged on day 0
  const inb = await api(pages.member1, 'GET', `${S.B}/inbox`).catch(() => null)
  const ai = await api(pages.member1, 'GET', `${S.AI}/inbox`)
  const due = ((ai.json && (ai.json.check_ins_due || (ai.json.inbox && ai.json.inbox.check_ins_due))) || [])
  const mine = due.filter((d) => /UX test 2026-12-18/.test(d.name || ''))
  rec('J30', 'member1', 'New key results made today are not listed as quiet in the inbox (days count from creation)', ai.status === 200 && mine.length === 0 ? 'pass' : 'fail', `status ${ai.status}, due ${due.length}, mine ${JSON.stringify(mine).slice(0, 150)}`)
})

test('2 pages: /check-in, My year, Lots due date, Moves box, cold loads', async () => {
  const o = pages.owner
  // /check-in at three widths as the key result owner
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    const p = pages.member1
    await p.setViewportSize({ width: w, height: h })
    const { took, seen } = await open(p, '/check-in', /Weekly check-in/)
    const body = await p.locator('body').innerText()
    const sw = await wide(p)
    await shot(p, `checkin-${w}`)
    rec(`H1-${w}`, 'member1', `Check-in page at ${w}: shows my key result and the form (${(took / 1000).toFixed(1)} s)`, seen && (await p.locator('input[name=value]').count()) > 0 ? 'pass' : 'fail', body.slice(0, 120).replace(/\s+/g, ' '))
    rec(`H2-${w}`, 'member1', `Check-in page at ${w}: no sideways scroll`, sw.page === 0 && sw.elements === 0 ? 'pass' : sw.page === 0 ? 'info' : 'fail', JSON.stringify(sw))
  }
  // one check-in through the page at 1440, in the form of my own key result
  const m = pages.member1
  await m.setViewportSize({ width: 1440, height: 900 })
  await open(m, '/check-in', 'Check-in')
  const form = m.locator('form', { hasText: 'Signups' }).first()
  await form.locator('input[name=value]').fill('7')
  await form.locator('button[type=submit]').click().catch(() => {})
  const added = await m.locator('text=Added >> visible=true').first().waitFor({ timeout: 15_000 }).then(() => true, () => false)
  await shot(m, 'checkin-1440-added')
  rec('H3', 'member1', 'A check-in sent from the page at 1440 shows Added', added ? 'pass' : 'fail')
  await m.setViewportSize({ width: 390, height: 844 })
  await open(m, '/check-in', 'Check-in')
  await m.locator('button:visible', { hasText: 'Add check-in' }).first().waitFor({ timeout: 15_000 }).catch(() => {}) // open() matches the loading title too
  await m.locator('button:visible', { hasText: 'Add check-in' }).first().waitFor({ timeout: 20_000 }).catch(() => {})
  rec('H3b', 'member1', 'At 390 the page is a full screen sheet with an Add check-in button at the bottom', (await m.locator('button:visible', { hasText: 'Add check-in' }).count()) > 0 ? 'pass' : 'fail')
  await m.setViewportSize({ width: 1440, height: 900 })
  const guest = await open(pages.guest, '/check-in', null)
  const gt = await pages.guest.locator('body').innerText()
  rec('H4', 'guest', 'Guest does not get the check-in form', (await pages.guest.locator('input[name=value]').count()) === 0 ? 'pass' : 'fail', gt.slice(0, 100).replace(/\s+/g, ' '))
  const ad = await open(pages.admin, '/check-in', null)
  rec('H5', 'admin', 'Admin sees only own key results on /check-in (none owned)', (await pages.admin.locator('input[name=value]').count()) === 0 ? 'pass' : 'info', (await pages.admin.locator('body').innerText()).slice(0, 100).replace(/\s+/g, ' '))

  // My OKRs with My year at three widths
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    await o.setViewportSize({ width: w, height: h })
    const { took, seen } = await open(o, '/my-okrs', 'My year')
    const sw = await wide(o)
    await shot(o, `my-year-${w}`)
    rec(`H6-${w}`, 'owner', `My OKRs at ${w} shows the My year card (${(took / 1000).toFixed(1)} s)`, seen ? 'pass' : 'fail')
    rec(`H7-${w}`, 'owner', `My OKRs at ${w}: no sideways scroll`, sw.page === 0 && sw.elements === 0 ? 'pass' : sw.page === 0 ? 'info' : 'fail', JSON.stringify(sw))
  }
  const ci = await o.getByRole('link', { name: 'Check in' }).count()
  rec('H8', 'owner', 'My OKRs has a Check in link', ci > 0 ? 'pass' : 'info', `${ci} links`)
  await o.setViewportSize({ width: 1440, height: 900 })

  // Lots list at 390 and Moves box with no links
  const mkP = async (name, key) => {
    const r = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name, key: key.slice(0, 2) + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
    if (r.json && r.json.id) S.projects.push(r.json.id)
    return r.json && r.json.id
  }
  const pid = await mkP(N('Due dates'), 'UXD')
  const sts = (await api(o, 'GET', `${S.B}/projects/${pid}/statuses`)).json.items
  const todo = sts.find((s) => s.name === 'Todo') || sts[0]
  for (let i = 0; i < 6; i++) {
    const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: pid, status_id: todo.id, title: N(`Due task ${i + 1}`), due_at: new Date(Date.now() + (i * 5 - 4) * 86400000).toISOString() })
    if (r.json && r.json.id) S.tasks.push({ id: r.json.id, version: r.json.version })
  }
  rec('H10', 'owner', 'A project with 6 dated tasks is made', S.tasks.length === 6 ? 'pass' : 'fail', `${S.tasks.length}`)
  await open(o, `/projects/${pid}/work`, 'Due task 1')
  const band = await o.getByText('Key results this project moves').count()
  const bodyW = await o.locator('body').innerText()
  await shot(o, 'work-no-links-1440')
  rec('H11', 'owner', 'The Moves box is hidden when no key result is linked', band === 0 && !/no key results/i.test(bodyW) ? 'pass' : 'fail', `band ${band}, text has "no key results": ${/no key results/i.test(bodyW)}`)
  await o.setViewportSize({ width: 390, height: 844 })
  await open(o, `/projects/${pid}/work`, 'Due task 1')
  await shot(o, 'lots-list-390')
  const rowText = await o.locator('main').innerText()
  const bullets = (rowText.match(/•/g) || []).length
  const dueTxt = rowText.split('\n').filter((l) => /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b|\b(Dec|Jan|Feb)\b/.test(l)).slice(0, 4).join(' | ')
  const sw2 = await wide(o)
  rec('H12', 'owner', 'List at 390: due date text and no stray bullet inside it (see picture)', 'info', `bullets ${bullets}, due lines: ${dueTxt}`)
  rec('H13', 'owner', 'List at 390: no sideways scroll', sw2.page === 0 ? 'pass' : 'fail', JSON.stringify(sw2))
  await o.setViewportSize({ width: 1440, height: 900 })

  // cold loads: a fresh sign in, first page opened
  const ctx = await o.context().browser().newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const c = await ctx.newPage()
  await signInAs(c, 'owner')
  const a = await open(c, '/alignment', 'Who contributes to which objective')
  rec('H20', 'owner', `Cold load of Alignment ${(a.took / 1000).toFixed(1)} s (goal 5 s)`, a.seen && a.took <= 5000 ? 'pass' : 'info', `${a.took} ms seen ${a.seen}`)
  await shot(c, 'alignment-cold-1440')
  const pn = await open(c, `/objectives?objective=${S.to}`, 'Parent')
  rec('H21', 'owner', `Cold load of an objective panel ${(pn.took / 1000).toFixed(1)} s (goal 5 s)`, pn.seen && pn.took <= 5000 ? 'pass' : 'info', `${pn.took} ms seen ${pn.seen}`)
  const a2 = await open(c, '/alignment', 'Who contributes to which objective')
  rec('H22', 'owner', `Second load of Alignment ${(a2.took / 1000).toFixed(1)} s`, a2.took <= 3000 ? 'pass' : 'info', `${a2.took} ms`)
  await shot(c, 'objective-panel-1440')
  await ctx.close()
})

test('2b quick add of 36 tasks, 5 rounds, with every POST /tasks status', async () => {
  const o = pages.owner
  const pid = S.projects[0]
  await o.setViewportSize({ width: 1440, height: 900 })
  const posts = []
  const consoleErr = []
  o.on('response', async (r) => {
    if (r.request().method() === 'POST' && /\/tasks(\?|$)/.test(new URL(r.url()).pathname)) {
      const ok = r.status() < 300
      let title = ''
      try { title = JSON.parse(r.request().postData() || '{}').title || '' } catch { }
      posts.push({ status: r.status(), title: title.slice(-8), body: ok ? '' : (await r.text().catch(() => '')).slice(0, 200) })
    }
  })
  o.on('console', (m) => { if (m.type() === 'error') consoleErr.push(m.text().slice(0, 200)) })
  o.on('pageerror', (e) => consoleErr.push('pageerror ' + String(e).slice(0, 200)))
  const want = Array.from({ length: 36 }, (_, i) => String(i + 1).padStart(2, '0'))
  for (let round = 1; round <= 5; round++) {
    if (round > 1) await o.waitForTimeout(50000) // pace: stay under the create rate limit
    posts.length = 0
    consoleErr.length = 0
    await open(o, `/projects/${pid}/work?new=task`, null)
    const field = o.getByRole('textbox', { name: 'New task' })
    await field.waitFor({ timeout: 30_000 })
    const tag = round === 1 ? 'Quick ' : `Quick r${round} `
    for (let i = 1; i <= 36; i++) {
      await field.fill(N(tag + String(i).padStart(2, '0')))
      await field.press('Enter')
    }
    let items = []
    for (let tries = 0; tries < 12; tries++) {
      await o.waitForTimeout(3000)
      items = []
      let cur = ''
      do {
        const r = (await api(o, 'GET', `${S.B}/tasks?project_id=${pid}&limit=200${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json
        items.push(...r.items)
        cur = r.next_cursor
      } while (cur)
      if (items.filter((x) => x.title.includes(tag)).length >= 36) break
    }
    const banner = (await o.getByText(/was not added/).allInnerTexts().catch(() => [])).join(' | ')
    await shot(o, `quick-add-round${round}`)
    const q = items.filter((x) => x.title.includes(tag))
    for (const x of q) if (!S.tasks.some((s) => s.id === x.id)) S.tasks.push({ id: x.id, version: x.version })
    const got = [...q].sort((x, y) => (x.created_at < y.created_at ? -1 : 1)).map((x) => x.title.slice(-2))
    const missing = want.filter((w) => !got.includes(w))
    const bad = posts.filter((p) => p.status >= 300)
    rec(`K1-${round}`, 'owner', `Quick add round ${round}: 36 lines typed, ${q.length} saved, ${posts.length} POST /tasks`, q.length === 36 && !bad.length ? 'pass' : bad.length && bad.every((p) => p.status === 429) && missing.length === bad.length ? 'info' : 'fail', JSON.stringify({ missing, badPosts: bad, banner, console: consoleErr.slice(0, 4), order: JSON.stringify(got) === JSON.stringify(want) }).slice(0, 290))
  }
})

test('2c Tag chosen in the key result edit and saved with the form Save', async () => {
  const op = pages.owner
  await op.setViewportSize({ width: 1440, height: 900 })
  await open(op, `/objectives?result=${S.k1}&focus=value`, 'How sure are you?')
  await op.getByRole('combobox', { name: 'Tag' }).click()
  await op.getByRole('option', { name: /committed/i }).first().click()
  const sv = op.getByRole('button', { name: 'Save', exact: true }).first()
  if (await sv.count()) await sv.click() // the form saves on pick when there is no Save button
  await op.waitForTimeout(3000)
  await shot(op, 'tag-after-save')
  const got = ((await api(pages.owner, 'GET', `${S.AI}/objectives?period=${S.period}`)).json.objectives || []).flatMap((x) => x.key_results).find((x) => x.id === S.k1)
  rec('K20', 'owner', 'Tag Committed picked in the key result edit and saved with the form Save is read back by the API', got && got.tag === 'committed' ? 'pass' : 'fail', 'tag ' + (got && got.tag))
})

test('3 Intake public link as an anonymous visitor', async () => {
  const o = pages.owner
  const pid = S.projects[0]
  const f = await api(o, 'POST', `${S.AI}/projects/${pid}/intake`, { title: N('Public off'), kind: 'bug', access: 'members', fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'High'] }] })
  const form = f.json && f.json.id
  if (form) S.forms.push(form)
  rec('I01', 'owner', 'A form with the public link off is made', form ? 'pass' : 'fail', `status ${f.status}`)
  const view = (await api(o, 'GET', `${S.AI}/projects/${pid}/intake`)).json
  const mine = view && view.forms && view.forms.find((x) => x.id === form)
  rec('I02', 'owner', 'The form has no public link while off', mine && !mine.public && !mine.public_link ? 'pass' : 'fail', JSON.stringify(mine && { public: mine.public, link: mine.public_link }))
  const on = await api(o, 'PATCH', `${S.AI}/intake/${form}`, { public: true })
  const ready = (await api(o, 'GET', `${S.AI}/settings/email`)).json
  rec('I03', 'owner', 'Turning the link on needs email set up in Settings (400 with a plain message)', on.status === 400 && /email/i.test(on.text) ? 'pass' : on.status === 200 ? 'info' : 'fail', `status ${on.status} ${on.text.slice(0, 100)} ready=${ready && ready.ready}`)
  S.linkOn = on.status === 200

  const ctx = await o.context().browser().newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const v = await ctx.newPage()
  await v.goto(BASE + '/login', { timeout: 120_000 })
  const anon = (m, u, b) => api(v, m, u, b)
  const view2 = (await api(o, 'GET', `${S.AI}/projects/${pid}/intake`)).json.forms.find((x) => x.id === form)
  const slug = S.linkOn && view2 && view2.public_link ? view2.public_link.split('/').pop() : null
  const probe = slug || form || 'nosuchform'
  let r = await anon('GET', `/ai/public/intake/${probe}`)
  rec('I10', 'anonymous', S.linkOn ? 'Public form data is served' : 'A form with the link off gives 404 to a visitor', S.linkOn ? (r.status === 200 ? 'pass' : 'fail') : (r.status === 404 ? 'pass' : 'fail'), `status ${r.status} ${r.text.slice(0, 80)}`)
  r = await anon('GET', `/ai/public/intake/${probe}/challenge`)
  rec('I11', 'anonymous', S.linkOn ? 'ALTCHA challenge is served' : 'ALTCHA challenge of a form with the link off gives 404', S.linkOn ? (r.status === 200 ? 'pass' : 'fail') : (r.status === 404 ? 'pass' : 'fail'), `status ${r.status}`)
  r = await anon('POST', `/ai/public/intake/${probe}`, { email: 'delivered@resend.dev', title: 'x', website: '' })
  rec('I12', 'anonymous', 'A send to a form with the link off gives 404', S.linkOn ? 'info' : (r.status === 404 ? 'pass' : 'fail'), `status ${r.status}`)
  r = await anon('GET', '/ai/public/intake/ticket/nosuchtoken')
  rec('I13', 'anonymous', 'A made-up status token gives 404', r.status === 404 ? 'pass' : 'fail', `status ${r.status}`)
  r = await anon('GET', `/ai/workspaces/${S.ws}/projects/${pid}/intake`)
  rec('I14', 'anonymous', 'The member form list needs sign in (401)', r.status === 401 ? 'pass' : 'fail', `status ${r.status}`)

  // pages
  const missing = await open(v, `/f/${probe}`, null)
  const mtext = (await v.locator('body').innerText()).slice(0, 200).replace(/\s+/g, ' ')
  await shot(v, 'public-form-missing-1440')
  rec('I20', 'anonymous', 'The public page shows the form when the link is on, a plain missing page when off', S.linkOn ? (/Severity/.test(mtext) ? 'pass' : 'fail') : (/exist|not found|missing/i.test(mtext) && !/Severity/.test(mtext) ? 'pass' : 'fail'), mtext)
  await v.setViewportSize({ width: 390, height: 844 })
  await open(v, '/intake/status/nosuchtoken', null)
  const st = (await v.locator('body').innerText()).slice(0, 160).replace(/\s+/g, ' ')
  const sw = await wide(v)
  await shot(v, 'status-page-390')
  rec('I21', 'anonymous', 'Status page at 390 has no sideways scroll', sw.page === 0 ? 'pass' : 'fail', `${JSON.stringify(sw)} text: ${st}`)
  await open(v, `/f/${probe}`, null)
  const sw2 = await wide(v)
  await shot(v, 'public-form-missing-390')
  rec('I22', 'anonymous', 'The missing public page at 390 has no sideways scroll', sw2.page === 0 ? 'pass' : 'fail', JSON.stringify(sw2))
  await ctx.close()

  if (!S.linkOn) {
    rec('I30', 'anonymous', 'ALTCHA solve, honeypot, 6th send in an hour gives 429, real status page', 'info', 'Not tested: the link cannot be turned on because email is not set up on the Pi, and settings are not changed in this test')
  }
})
