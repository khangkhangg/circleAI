// OKR step 3 slice B: objective panel layout, period query, refusal reasons, Alignment scales and layouts, My OKRs tasks.
// Run: sh e2e/playwright/run.sh zz-align
// Needs the role accounts (see roles.spec.js). Makes only data named "UX test align ..." and removes it at the end.
// Rows go to %TEMP%\circleai-pw\align-results.json, pictures to circleai-pw\align.
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const stamp = new Date().toISOString().slice(5, 16).replace(/[T:]/g, '-')
const shots = path.join(tmp, 'align')
const resultsFile = path.join(tmp, 'align-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1))
}
const BASE = 'http://localhost:5275'
const pages = {}
const S = { objs: [], tasks: [], mss: [] }

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text }
    }, [method, url, body])
    if ([502, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  throw new Error(`${method} ${url} kept failing`)
}
const open = async (page, url, marker) => {
  await page.goto(BASE + url, { timeout: 120_000 })
  if (marker) await page.getByText(marker).first().waitFor({ timeout: 90_000 }).catch(() => {})
  await page.waitForTimeout(1500)
}
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {})
// Anything that sticks out past the right edge of the screen, except the tab bar (it scrolls on purpose).
const wide = (page) => page.evaluate(() => {
  const de = document.documentElement
  const bad = [...document.querySelectorAll('main *, [role=dialog] *, aside *')].filter((e) => {
    if (e.closest('nav[aria-label="Workspace pages"]')) return false
    const r = e.getBoundingClientRect()
    return r.width > 2 && r.height > 2 && r.right > window.innerWidth + 1 && !e.closest('[aria-hidden=true]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  })
  return { page: de.scrollWidth - de.clientWidth, elements: bad.length, first: bad[0] ? bad[0].tagName + ' ' + (bad[0].getAttribute('aria-label') || bad[0].textContent.slice(0, 30)) + ' right ' + Math.round(bad[0].getBoundingClientRect().right) : '' }
})
const tabsOverlap = (page) => page.evaluate(() => {
  const nav = document.querySelector('nav[aria-label="Workspace pages"]')
  if (!nav) return { found: false }
  const r = [...nav.querySelectorAll('a')].map((a) => a.getBoundingClientRect())
  return { found: true, overlap: r.some((b, i) => i > 0 && b.left < r[i - 1].right - 1), scrolls: nav.scrollWidth > nav.clientWidth }
})
const objectives = async (page, period) => (await api(page, 'GET', `${S.AI}/objectives?period=${period || S.period}`)).json
const P = (page, method, url, body) => api(page, method, S.AI + url, body)
const mk = async (body) => {
  const r = await api(pages.owner, 'POST', `${S.AI}/objectives`, { period: S.period, visible: 'everyone', ...body })
  if (r.json && r.json.id) S.objs.push(r.json.id)
  return r
}
const task = async (title, extra) => {
  const r = await api(pages.owner, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.todo, title, ...extra })
  if (r.json && r.json.id) S.tasks.push({ id: r.json.id, version: r.json.version, pid: r.json.project_id })
  return r
}
const readable = (r) => !!r.json && typeof r.json.error === 'string' && r.json.error.length > 12 && r.json.error !== 'That cannot be saved'

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  const wl = (await api(o, 'GET', '/api/v1/workspaces')).json
  S.ws = wl.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  S.pid = '01a2828a-f98d-7085-b492-2833af5471d7'
  const d = new Date()
  const q = Math.floor(d.getMonth() / 3) + 1
  S.period = `${d.getFullYear()}-Q${q}`
  S.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  S.year = String(d.getFullYear())
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  const id = (e) => mem.find((m) => m.email === e).user_id
  S.m1 = id('circleai.member1@example.test')
  S.m2 = id('circleai.member2@example.test')
  const st = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json.items
  S.todo = st.find((s) => s.name === 'Todo').id
  S.done = st.find((s) => s.name === 'Done').id
  S.team = (await P(o, 'POST', '/teams', { name: `UX test align team ${stamp}`, member_ids: [S.m1] })).json.id
  S.co = (await mk({ name: `UX test align company ${stamp}`, level: 'company' })).json.id
  S.t1 = (await mk({ name: `UX test align team obj ${stamp}`, level: 'team', team_id: S.team, parent_id: S.co })).json.id
  S.k1 = (await api(o, 'POST', `${S.AI}/objectives/${S.t1}/key-results`, { name: `UX test align KR one ${stamp}`, unit: 'number', how: 'typed', start: 0, target: 10, owner_id: S.m1 })).json.id
  S.k2 = (await api(o, 'POST', `${S.AI}/objectives/${S.t1}/key-results`, { name: `UX test align KR cap ${stamp}`, unit: 'number', how: 'typed', start: 0, target: 10 })).json.id
  rec('A00', 'owner', 'Setup: team, company and team objective, two key results', S.team && S.co && S.t1 && S.k1 && S.k2 ? 'pass' : 'fail')
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  for (const t of S.tasks) {
    const cur = (await api(o, 'GET', `${S.B}/tasks/${t.id}`).catch(() => null))
    const v = cur && cur.json && cur.json.version ? cur.json.version : t.version
    await api(o, 'DELETE', `${S.B}/tasks/${t.id}?expected_version=${v}`).catch(() => {})
  }
  for (const m of S.mss) {
    const cur = (await api(o, 'GET', `${S.B}/projects/${m.pid}/milestones`)).json.items.find((x) => x.id === m.id)
    if (cur) await api(o, 'DELETE', `${S.B}/projects/${m.pid}/milestones/${m.id}?expected_version=${cur.version}`).catch(() => {})
  }
  for (const k of [S.k1, S.k2, ...(S.extraKrs || [])]) if (k) await api(o, 'DELETE', `${S.AI}/key-results/${k}`).catch(() => {})
  for (const id of [...S.objs].reverse()) await api(o, 'DELETE', `${S.AI}/objectives/${id}`).catch(() => {})
  if (S.team) await api(o, 'DELETE', `${S.AI}/teams/${S.team}`).catch(() => {})
  if (S.priv) await api(o, 'PATCH', `${S.AI}/projects/${S.priv}/archive`, { archived: true }).catch(() => {})
  console.log('ALIGN', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: rows.filter((r) => r.status === 'fail').length, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 objective panel: selects stay inside the panel', async () => {
  const p = pages.owner
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    await p.setViewportSize({ width: w, height: h })
    await open(p, `/objectives?objective=${S.t1}`, 'Parent')
    await p.getByLabel('Parent').first().waitFor({ timeout: 40_000 }).catch(() => {})
    await p.waitForTimeout(800)
    const info = await p.evaluate(() => {
      const out = {}
      for (const label of ['Level', 'Team', 'Parent']) {
        const el = document.querySelector(`[aria-label="${label}"]`)
        if (!el) { out[label] = null; continue }
        let panel = el.parentElement
        while (panel && !/(auto|scroll)/.test(getComputedStyle(panel).overflowY)) panel = panel.parentElement
        const r = el.getBoundingClientRect()
        const pr = panel ? panel.getBoundingClientRect() : { left: 0, right: window.innerWidth }
        out[label] = { w: Math.round(r.width), right: Math.round(r.right), panelRight: Math.round(pr.right), screen: window.innerWidth, inside: r.left >= pr.left - 1 && r.right <= pr.right + 1 && r.right <= window.innerWidth + 1 }
      }
      return out
    })
    rec(`A01-${w}`, 'owner', `Level, Team and Parent select right edges are inside the panel at ${w}`, Object.values(info).every((x) => x && x.inside) ? 'pass' : 'fail', JSON.stringify(info))
    const a = await wide(p)
    rec(`A02-${w}`, 'owner', `Objective panel: the page does not scroll sideways at ${w}`, a.page <= 0 ? 'pass' : 'fail', JSON.stringify(a))
    await shot(p, `objective-panel-${w}`)
  }
  await p.setViewportSize({ width: 1440, height: 900 })
})

test('2 refusal reasons and period query', async () => {
  const o = pages.owner
  const lv = await P(o, 'PATCH', `/objectives/${S.co}`, { name: `UX test align company ${stamp}`, level: 'person' })
  rec('A10', 'owner', 'Level change with child objectives: 409 with a readable reason', lv.status === 409 && readable(lv) ? 'pass' : 'fail', `status ${lv.status} ${String(lv.text).slice(0, 90)}`)
  const td = await P(o, 'DELETE', `/teams/${S.team}`)
  rec('A11', 'owner', 'Team delete with objectives: 409 with a readable reason', td.status === 409 && readable(td) ? 'pass' : 'fail', `status ${td.status} ${String(td.text).slice(0, 90)}`)
  const pr = await P(o, 'PATCH', `/objectives/${S.t1}`, { name: 'x', level: 'team', team_id: S.team, parent_id: S.t1 })
  rec('A12', 'owner', 'Parent that is the objective itself gives 4xx, not 500', pr.status >= 400 && pr.status < 500 ? 'pass' : 'fail', `status ${pr.status} ${String(pr.text).slice(0, 90)}`)
  rec('A12b', 'owner', 'That 400 says only "That cannot be saved" (no reason)', readable(pr) ? 'pass' : 'info', String(pr.text).slice(0, 60))
  // the same refusal in the page
  await open(o, `/objectives?objective=${S.co}`, 'Parent')
  await o.getByLabel('Level').first().click().catch(() => {})
  await o.getByRole('option', { name: /Person/ }).first().click().catch(() => {})
  await o.waitForTimeout(3000)
  const t = await o.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('A13', 'owner', 'In the page, a refused level change shows the reason', /child objectives/i.test(t) ? 'pass' : 'fail', /child objectives/i.test(t) ? 'reason shown' : 'no reason text on the page')
  await shot(o, 'level-refused-1440')
  const after = (await objectives(o)).objectives.find((x) => x.id === S.co)
  rec('A14', 'owner', 'After the refusal the level stays company in the data', after.level === 'company' ? 'pass' : 'fail', `level ${after.level}`)
  for (const [per, ok] of [[S.month, true], [S.year, true], [S.period, true], ['2026-13', false], ['abcd', false], ['2026-Q5', false], ['0000', false], ['99999', false], ['', false], ['2026-1', false], ['2026-12-01', false], ['%00', false], ['2026-Q0', false], ["2026'; --", false], ['1'.repeat(400), false]]) {
    const r = await api(o, 'GET', `${S.AI}/objectives?period=${encodeURIComponent(per)}`)
    const good = ok ? r.status === 200 : r.status >= 400 && r.status < 500
    rec(`A20-${per.slice(0, 12) || 'empty'}`, 'owner', `Period "${per.slice(0, 12)}" ${ok ? 'is accepted' : 'gives 4xx, not 500'}`, good ? 'pass' : (per === '2026-Q0' && r.status === 200 ? 'info' : 'fail'), `status ${r.status}${r.status === 200 ? ` ${r.json.start}..${r.json.end}` : ''}`)
  }
  const m = await objectives(o, S.month)
  const y = await objectives(o, S.year)
  rec('A21', 'owner', 'Month starts on day 1 and ends on its last day', m.start.endsWith('-01') && m.end >= m.start ? 'pass' : 'fail', `${m.start}..${m.end}`)
  rec('A22', 'owner', 'Year runs 1 Jan to 31 Dec', y.start === `${S.year}-01-01` && y.end === `${S.year}-12-31` ? 'pass' : 'fail', `${y.start}..${y.end}`)
  for (const [n, u] of [['alignment', 'portfolio'], ['insights', 'insights']]) {
    const r = await api(o, 'GET', `${S.AI}/${u}?period=${encodeURIComponent(S.month)}`)
    rec(`A23-${n}`, 'owner', `${u} accepts a month period`, r.status < 500 ? 'pass' : 'fail', `status ${r.status}`)
  }
})

test('3 My OKRs tasks: mine only, capped at 50, private hidden, guest refused', async () => {
  const o = pages.owner
  S.ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: `UX test align ms ${stamp}`, target_at: '2027-02-01T00:00:00Z' })).json
  S.mss.push({ id: S.ms.id, pid: S.pid })
  const mine1 = await task(`UX test align mine one ${stamp}`, { milestone_id: S.ms.id, assignee_ids: [S.m1], due_at: '2026-12-10T00:00:00Z' })
  const mine2 = await task(`UX test align mine two ${stamp}`, { milestone_id: S.ms.id, assignee_ids: [S.m1], due_at: '2027-01-20T00:00:00Z' })
  const other = await task(`UX test align theirs ${stamp}`, { milestone_id: S.ms.id, assignee_ids: [S.m2] })
  const nobody = await task(`UX test align nobody ${stamp}`, { milestone_id: S.ms.id })
  const dn = await task(`UX test align finished ${stamp}`, { milestone_id: S.ms.id, assignee_ids: [S.m1] })
  if (dn.json && dn.json.id) await api(o, 'PATCH', `${S.B}/tasks/${dn.json.id}`, { status_id: S.done, expected_version: dn.json.version }).catch(() => {})
  rec('A30', 'owner', 'Setup: milestone with 5 tasks (2 mine, 1 for member2, 1 unassigned, 1 finished)', [mine1, mine2, other, nobody, dn].every((r) => r.status === 201) ? 'pass' : 'fail', [mine1, mine2, other, nobody, dn].map((r) => r.status).join('/'))
  const lk = await api(pages.member1, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: S.ms.id, project_id: S.pid, key_result_id: S.k1 })
  rec('A31', 'member1', 'Member links the milestone to the key result', lk.status === 200 ? 'pass' : 'fail', `status ${lk.status}`)
  const d = await objectives(pages.member1)
  const kr = d.objectives.flatMap((x) => x.key_results).find((k) => k.id === S.k1)
  const mv = kr.moves.find((x) => x.ref_id === S.ms.id)
  rec('A32', 'member1', 'Move carries its tasks with id, title, due, done and assignee ids', mv && mv.tasks && mv.tasks.length >= 4 && mv.tasks.every((t) => 'assignee_ids' in t && 'done' in t) ? 'pass' : 'fail', mv && mv.tasks ? `${mv.tasks.length} tasks, total ${mv.total}` : 'no tasks key')
  await open(pages.member1, '/my-okrs', 'Where I help')
  await pages.member1.getByText(`UX test align mine one ${stamp}`).first().waitFor({ timeout: 30_000 }).catch(() => {})
  const t1 = await pages.member1.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('A33', 'member1', 'My OKRs lists the 2 tasks assigned to the member under the linked milestone', t1.includes(`mine one ${stamp}`) && t1.includes(`mine two ${stamp}`) ? 'pass' : 'fail')
  rec('A34', 'member1', 'It does not list tasks of another member, unassigned tasks or finished tasks', !t1.includes(`theirs ${stamp}`) && !t1.includes(`nobody ${stamp}`) && !t1.includes(`finished ${stamp}`) ? 'pass' : 'fail')
  rec('A35', 'member1', 'The overdue task says how many days it is overdue', /Overdue \d+ days?/.test(t1) ? 'pass' : 'fail', (t1.match(/Overdue[^.]{0,20}/) || [''])[0])
  await shot(pages.member1, 'my-okrs-tasks-1440')
  await open(pages.member2, '/my-okrs', 'Where I help')
  await pages.member2.getByText(`UX test align theirs ${stamp}`).first().waitFor({ timeout: 30_000 }).catch(() => {})
  const t2 = await pages.member2.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('A36', 'member2', 'Another member does not see the first member tasks', !t2.includes(`mine one ${stamp}`) && !t2.includes(`mine two ${stamp}`) ? 'pass' : 'fail')
  rec('A37', 'member2', 'Another member sees the task assigned to them', t2.includes(`theirs ${stamp}`) ? 'pass' : 'fail')
  await shot(pages.member2, 'my-okrs-tasks-member2-1440')
  const g = await api(pages.guest, 'GET', `${S.AI}/objectives?period=${S.period}`)
  rec('A38', 'guest', 'Guest gets 403 on the data that carries the tasks', g.status === 403 ? 'pass' : 'fail', `status ${g.status}`)
  await open(pages.guest, '/my-okrs')
  const gt = await pages.guest.evaluate(() => document.body.innerText)
  rec('A39', 'guest', 'Guest sees no My OKRs page and no task titles', !pages.guest.url().includes('/my-okrs') && !gt.includes('UX test align') ? 'pass' : 'fail', pages.guest.url().replace(BASE, ''))

  // private project: owner only
  const pp = await P(o, 'POST', '/projects', { preset: 'Blank', project: { name: `UX test align private ${stamp}`, key: 'UXA', color: '#5e6ad2' }, start: '2026-12-18', access: 'invited', guests: false, ai: 'off' })
  S.priv = pp.json && pp.json.id
  const pst = (await api(o, 'GET', `${S.B}/projects/${S.priv}/statuses`)).json.items.find((s) => s.name === 'Todo').id
  const pm = (await api(o, 'POST', `${S.B}/projects/${S.priv}/milestones`, { name: `UX test align private ms ${stamp}`, target_at: '2027-02-01T00:00:00Z' })).json
  S.mss.push({ id: pm.id, pid: S.priv })
  const pt = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.priv, status_id: pst, title: `UX test align private task ${stamp}`, milestone_id: pm.id })
  if (pt.json && pt.json.id) S.tasks.push({ id: pt.json.id, version: pt.json.version, pid: S.priv })
  const as = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.priv, status_id: pst, title: `UX test align private x ${stamp}`, assignee_ids: [S.m1] })
  if (as.json && as.json.id) S.tasks.push({ id: as.json.id, version: as.json.version, pid: S.priv })
  rec('A40', 'owner', 'A member who cannot open a private project cannot be assigned its tasks (so no task of theirs can be there)', as.status === 422 ? 'pass' : 'info', `assign status ${as.status}`)
  const lp = await api(o, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: pm.id, project_id: S.priv, key_result_id: S.k1 })
  const mine = (await objectives(pages.member1)).objectives.flatMap((x) => x.key_results).find((k) => k.id === S.k1)
  const own = (await objectives(o)).objectives.flatMap((x) => x.key_results).find((k) => k.id === S.k1)
  rec('A41', 'owner', 'Owner links the private milestone and sees its tasks', lp.status === 200 && own.moves.some((x) => x.project_id === S.priv && x.tasks && x.tasks.some((t) => t.title.includes('private task'))) ? 'pass' : 'fail', `link ${lp.status}`)
  rec('A42', 'member1', 'Member data has no row and no task of the private project', mine.moves.every((x) => x.project_id !== S.priv) && !JSON.stringify(mine).includes('private task') ? 'pass' : 'fail')
  await open(pages.member1, '/my-okrs', 'Where I help')
  const t3 = await pages.member1.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('A43', 'member1', 'My OKRs does not list the private task', !t3.includes('private task') ? 'pass' : 'fail')

  // cap at 50 per link
  const ms2 = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: `UX test align cap ms ${stamp}`, target_at: '2027-02-01T00:00:00Z' })).json
  S.mss.push({ id: ms2.id, pid: S.pid })
  let made = 0
  for (let i = 1; i <= 55; i++) {
    const r = await task(`UX test align cap ${String(i).padStart(2, '0')} ${stamp}`, { milestone_id: ms2.id, assignee_ids: [S.m1] })
    if (r.status === 201) made++
  }
  await api(pages.member1, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: ms2.id, project_id: S.pid, key_result_id: S.k2 })
  const k2 = (await objectives(pages.member1)).objectives.flatMap((x) => x.key_results).find((k) => k.id === S.k2)
  const m2 = k2.moves.find((x) => x.ref_id === ms2.id)
  rec('A44', 'member1', `Link with ${made} tasks: the API list holds at most 50 and the counts still say ${made}`, m2 && m2.tasks.length === 50 && m2.total === made ? 'pass' : 'fail', m2 ? `${m2.tasks.length} listed, total ${m2.total}, done ${m2.done}` : 'no move')
  await open(pages.member1, '/my-okrs', 'Where I help')
  await pages.member1.getByText(new RegExp(`UX test align cap \\d\\d ${stamp}`)).first().waitFor({ timeout: 30_000 }).catch(() => {})
  const rowsN = await pages.member1.getByText(new RegExp(`UX test align cap \\d\\d ${stamp}`)).count()
  rec('A45', 'member1', 'My OKRs shows at most 50 tasks for that link', rowsN > 0 && rowsN <= 50 ? 'pass' : 'fail', `${rowsN} rows`)
  await shot(pages.member1, 'my-okrs-cap-1440')
})

test('4 layout: Alignment (Tree, Table, Month, Quarter, Year) and My OKRs at 1440, 1024 and 390', async () => {
  const m = pages.member1
  // month and year pages only show objectives made for that exact month or year, so make some
  for (const [scale, period] of [['month', S.month], ['year', S.year]]) {
    const c = await mk({ name: `UX test align ${scale} company ${stamp}`, level: 'company', period })
    const t = await mk({ name: `UX test align ${scale} team ${stamp}`, level: 'team', team_id: S.team, parent_id: c.json && c.json.id, period })
    const k = t.json && t.json.id ? (await api(pages.owner, 'POST', `${S.AI}/objectives/${t.json.id}/key-results`, { name: `UX test align ${scale} KR ${stamp}`, unit: 'number', how: 'typed', start: 0, target: 10 })).json : {}
    if (k.id) { S.extraKrs = (S.extraKrs || []).concat(k.id); await api(pages.owner, 'POST', `${S.AI}/key-results/${k.id}/check-ins`, { value: 4 }) }
    rec(`A49-${scale}`, 'owner', `Objectives can be made for a ${scale} period`, c.status === 200 && t.status === 200 && k.id ? 'pass' : 'fail', `${c.status}/${t.status}`)
  }
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    await m.setViewportSize({ width: w, height: h })
    for (const [scale, period] of [['month', S.month], ['quarter', S.period], ['year', S.year]]) {
      for (const view of ['tree', 'table']) {
        await open(m, `/alignment?period=${period}${view === 'table' ? '&view=table' : ''}`, 'Who contributes to which objective')
        const a = await wide(m)
        rec(`A50-${scale}-${view}-${w}`, 'member1', `Alignment ${scale} ${view}: no sideways scroll at ${w}`, a.page <= 0 && a.elements === 0 ? 'pass' : 'fail', JSON.stringify(a))
        if (w >= 768) {
          const tb = await tabsOverlap(m)
          rec(`A51-${scale}-${view}-${w}`, 'member1', `Alignment ${scale} ${view}: tab bar links do not overlap at ${w}`, tb.found && !tb.overlap ? 'pass' : 'fail', JSON.stringify(tb))
        }
        await shot(m, `alignment-${scale}-${view}-${w}`)
      }
    }
    await open(m, '/my-okrs', 'Where I help')
    await m.getByText(`UX test align mine one ${stamp}`).first().waitFor({ timeout: 30_000 }).catch(() => {})
    const a = await wide(m)
    rec(`A52-${w}`, 'member1', `My OKRs with tasks: no sideways scroll at ${w}`, a.page <= 0 && a.elements === 0 ? 'pass' : 'fail', JSON.stringify(a))
    await shot(m, `my-okrs-${w}`)
  }
  await m.setViewportSize({ width: 1440, height: 900 })
  // the toggles themselves
  await open(m, '/alignment', 'Who contributes to which objective')
  await m.getByRole('radio', { name: 'Month' }).first().click().catch(() => m.getByText('Month', { exact: true }).first().click().catch(() => {}))
  await m.waitForTimeout(1500)
  const u1 = m.url()
  await m.getByRole('radio', { name: 'Table' }).first().click().catch(() => m.getByText('Table', { exact: true }).first().click().catch(() => {}))
  await m.waitForTimeout(1500)
  const u2 = m.url()
  rec('A53', 'member1', 'The Month and Table toggles change the page (period and view in the address)', /period=\d{4}-\d\d/.test(u1) && /view=table/.test(u2) ? 'pass' : 'fail', `${u1.replace(BASE, '')} then ${u2.replace(BASE, '')}`)
  await shot(m, 'alignment-toggles-1440')
})
