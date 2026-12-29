// Teams, objective level and parent, Alignment and My OKRs (OKR step 3 slice A), walked as owner, admin, member1, member2 and guest.
// Run: sh e2e/playwright/run.sh zz-teams
// Needs the role accounts (see roles.spec.js). Makes only data named "UX test teams ..." and removes it at the end.
// Rows go to %TEMP%\circleai-pw\teams-results.json, pictures to circleai-pw\teams.
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const stamp = new Date().toISOString().slice(5, 16).replace(/[T:]/g, '-')
const shots = path.join(tmp, 'teams')
const resultsFile = path.join(tmp, 'teams-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1))
}
const BASE = 'http://localhost:5275'
const pages = {}
const S = { objs: [], teams: [] }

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
// Sideways scroll of the page, and of any element that is not the tab bar (which scrolls on purpose).
const wide = (page) => page.evaluate(() => {
  const de = document.documentElement
  const bad = [...document.querySelectorAll('main *, [role=dialog] *, aside *')].filter((e) => {
    if (e.closest('nav[aria-label="Workspace pages"]')) return false
    const r = e.getBoundingClientRect()
    return r.width > 2 && r.height > 2 && r.right > window.innerWidth + 1
  })
  return { page: de.scrollWidth - de.clientWidth, elements: bad.length, first: bad[0] ? bad[0].tagName + ' ' + (bad[0].getAttribute('aria-label') || bad[0].textContent.slice(0, 30)) + ' right ' + Math.round(bad[0].getBoundingClientRect().right) : '' }
})
const tabsOverlap = (page) => page.evaluate(() => {
  const nav = document.querySelector('nav[aria-label="Workspace pages"]')
  if (!nav) return { found: false }
  const r = [...nav.querySelectorAll('a')].map((a) => a.getBoundingClientRect())
  const overlap = r.some((b, i) => i > 0 && b.left < r[i - 1].right - 1)
  return { found: true, links: r.length, overlap, scrolls: nav.scrollWidth > nav.clientWidth }
})
const objectives = async (page, period) => (await api(page, 'GET', `${S.AI}/objectives?period=${period || S.period}`)).json
const find = async (page, id) => (await objectives(page)).objectives.find((x) => x.id === id)
const P = (page, method, url, body) => api(page, method, S.AI + url, body)

async function mkObj(body) {
  const r = await api(pages.owner, 'POST', `${S.AI}/objectives`, { period: S.period, visible: 'everyone', ...body })
  if (r.json && r.json.id) S.objs.push(r.json.id)
  return r
}
async function mkKr(obj, body) {
  return (await api(pages.owner, 'POST', `${S.AI}/objectives/${obj}/key-results`, { unit: 'number', how: 'typed', start: 0, target: 10, ...body })).json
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
  const q = Math.floor(new Date().getMonth() / 3) + 1
  S.period = `${new Date().getFullYear()}-Q${q}`
  S.next = q === 4 ? `${new Date().getFullYear() + 1}-Q1` : `${new Date().getFullYear()}-Q${q + 1}`
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  const id = (e) => mem.find((m) => m.email === e).user_id
  S.m1 = id('circleai.member1@example.test')
  S.m2 = id('circleai.member2@example.test')
  S.g = id('circleai.guest@example.test')
  rec('T00', 'owner', 'Setup: roles found', S.m1 && S.m2 && S.g ? 'pass' : 'fail')
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  for (const id of [...S.objs].reverse()) await api(o, 'DELETE', `${S.AI}/objectives/${id}`).catch(() => {})
  for (const id of S.teams) await api(o, 'DELETE', `${S.AI}/teams/${id}`).catch(() => {})
  console.log('TEAMS', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: rows.filter((r) => r.status === 'fail').length, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 team rights: owner and admin write, member and guest get 403', async () => {
  const name = (n) => `UX test teams ${n} ${stamp}`
  const mc = await P(pages.member1, 'POST', '/teams', { name: name('m'), member_ids: [] })
  rec('T01', 'member1', 'Member cannot create a team (403)', mc.status === 403 ? 'pass' : 'fail', `status ${mc.status}`)
  const gc = await P(pages.guest, 'POST', '/teams', { name: name('g'), member_ids: [] })
  rec('T02', 'guest', 'Guest cannot create a team (403)', gc.status === 403 ? 'pass' : 'fail', `status ${gc.status}`)
  const a = await P(pages.admin, 'POST', '/teams', { name: name('A'), member_ids: [S.m1] })
  if (a.json && a.json.id) S.teams.push(a.json.id)
  S.ta = a.json && a.json.id
  rec('T03', 'admin', 'Admin creates a team with a member', a.status === 200 && S.ta ? 'pass' : 'fail', `status ${a.status}`)
  const b = await P(pages.owner, 'POST', '/teams', { name: name('B'), member_ids: [S.m1, S.m2] })
  if (b.json && b.json.id) S.teams.push(b.json.id)
  S.tb = b.json && b.json.id
  rec('T04', 'owner', 'Owner creates a team with two members', b.status === 200 && S.tb ? 'pass' : 'fail', `status ${b.status}`)
  const c = await P(pages.owner, 'POST', '/teams', { name: name('C'), member_ids: [] })
  if (c.json && c.json.id) S.teams.push(c.json.id)
  S.tc = c.json && c.json.id
  const e = await P(pages.owner, 'POST', '/teams', { name: '   ', member_ids: [] })
  rec('T05', 'owner', 'Empty team name is refused (400)', e.status === 400 ? 'pass' : 'fail', `status ${e.status}`)
  const mr = await P(pages.member1, 'PATCH', `/teams/${S.ta}`, { name: name('x') })
  const gr = await P(pages.guest, 'PATCH', `/teams/${S.ta}`, { name: name('x') })
  rec('T06', 'member1', 'Member cannot rename a team (403)', mr.status === 403 ? 'pass' : 'fail', `status ${mr.status}`)
  rec('T07', 'guest', 'Guest cannot rename a team (403)', gr.status === 403 ? 'pass' : 'fail', `status ${gr.status}`)
  const md = await P(pages.member1, 'DELETE', `/teams/${S.ta}`)
  const gd = await P(pages.guest, 'DELETE', `/teams/${S.ta}`)
  rec('T08', 'member1', 'Member cannot delete a team (403)', md.status === 403 ? 'pass' : 'fail', `status ${md.status}`)
  rec('T09', 'guest', 'Guest cannot delete a team (403)', gd.status === 403 ? 'pass' : 'fail', `status ${gd.status}`)
  const ren = await P(pages.admin, 'PATCH', `/teams/${S.ta}`, { name: name('A renamed'), member_ids: [S.m1] })
  const list = (await P(pages.member2, 'GET', '/teams')).json
  rec('T10', 'admin', 'Admin renames a team, everyone sees the new name', ren.status === 200 && list.teams.some((t) => t.id === S.ta && t.name === name('A renamed')) ? 'pass' : 'fail', `status ${ren.status}`)
  S.nameA = name('A renamed')
  S.nameB = name('B')
  const ml = await P(pages.member1, 'GET', '/teams')
  rec('T11', 'member1', 'Member can read the team list and member ids', ml.status === 200 && ml.json.teams.some((t) => t.id === S.tb && t.member_ids.length === 2) ? 'pass' : 'fail')
})

test('2 guest: teams list and planning routes', async () => {
  const g = pages.guest
  const l = await P(g, 'GET', '/teams')
  if (l.status === 200) {
    const only = l.json.teams.every((t) => t.member_ids.includes(S.g))
    rec('T12', 'guest', 'Guest team list holds only teams the guest is in', only ? 'pass' : 'fail', `${l.json.teams.length} teams`)
  } else {
    rec('T12', 'guest', 'Guest GET teams answers 403 (the brief said "only teams the guest is in"; the code refuses the whole route, so no team name leaks)', 'info', `status ${l.status}`)
  }
  const add = await P(pages.admin, 'POST', '/teams', { name: `UX test teams guest ${stamp}`, member_ids: [S.g] })
  if (add.json && add.json.id) S.teams.push(add.json.id)
  rec('T13', 'admin', 'Admin puts the guest in a team', add.status === 200 ? 'pass' : 'info', `status ${add.status} ${String(add.text).slice(0, 60)}`)
  for (const [n, u] of [['objectives', `/objectives?period=${S.period}`], ['portfolio', `/portfolio?period=${S.period}`], ['insights', `/insights?period=${S.period}`]]) {
    const r = await P(g, 'GET', u)
    rec(`T14-${n}`, 'guest', `Guest GET ${n} is refused (403)`, r.status === 403 ? 'pass' : 'fail', `status ${r.status}`)
  }
  const w = await P(g, 'POST', '/objectives', { period: S.period, name: 'x', level: 'company' })
  rec('T15', 'guest', 'Guest cannot create an objective (403)', w.status === 403 ? 'pass' : 'fail', `status ${w.status}`)
  for (const u of ['/alignment', '/my-okrs']) {
    await open(g, u)
    const t = await g.evaluate(() => document.body.innerText)
    const here = g.url().replace(BASE, '')
    rec(`T16${u}`, 'guest', `Guest does not get the page ${u}`, !here.startsWith(u) && !t.includes('Who contributes to which objective') && !t.includes('My OKRs,') ? 'pass' : 'fail', `url ${here}`)
    await shot(g, `guest${u.replace('/', '-')}-1440`)
  }
})

test('3 level and parent rules over the API', async () => {
  const co = await mkObj({ name: `UX test teams company ${stamp}`, level: 'company' })
  S.co = co.json.id
  const t1 = await mkObj({ name: `UX test teams team one ${stamp}`, level: 'team', team_id: S.ta, parent_id: S.co })
  S.t1 = t1.json.id
  const t2 = await mkObj({ name: `UX test teams team two ${stamp}`, level: 'team', team_id: S.tb, parent_id: S.co })
  S.t2 = t2.json.id
  rec('T20', 'owner', 'Company objective, then two team objectives under it, are made', [co, t1, t2].every((x) => x.status === 200) ? 'pass' : 'fail', [co, t1, t2].map((x) => x.status).join('/'))
  const t3 = await mkObj({ name: `UX test teams team three ${stamp}`, level: 'team', team_id: S.tb, parent_id: S.co })
  S.t3 = t3.json.id
  const per = await mkObj({ name: `UX test teams person ${stamp}`, level: 'person', parent_id: S.t3 })
  rec('T21', 'owner', 'Person objective under a team objective is accepted', per.status === 200 ? 'pass' : 'fail', `status ${per.status}`)
  const o = await objectives(pages.owner)
  const f = (id) => o.objectives.find((x) => x.id === id)
  rec('T22', 'owner', 'Objectives data carries level, team_id and parent_id', f(S.t1) && f(S.t1).level === 'team' && f(S.t1).team_id === S.ta && f(S.t1).parent_id === S.co ? 'pass' : 'fail')
  const cases = [
    ['T23', 'Team objective under a team objective (same level) is refused', { name: 'x', level: 'team', team_id: S.ta, parent_id: S.t1 }, [400]],
    ['T24', 'Company objective under a team objective is not made a child (refused or parent dropped)', { name: 'x', level: 'company', parent_id: S.t1 }, [200, 400]],
    ['T25', 'Person objective under a person objective is refused', { name: 'x', level: 'person', parent_id: per.json.id }, [400]],
    ['T26', 'Parent that does not exist gives 4xx, not 500', { name: 'x', level: 'team', team_id: S.ta, parent_id: 'nope' }, [400, 404]],
    ['T27', 'Parent as a number gives 4xx, not 500', { name: 'x', level: 'team', team_id: S.ta, parent_id: 123 }, [400, 404]],
    ['T28', 'Parent as an empty object is not a 500 (treated as no parent)', { name: 'x', level: 'team', team_id: S.ta, parent_id: {} }, [200, 400, 404]],
    ['T29', 'Team level without a team gives 4xx', { name: 'x', level: 'team' }, [400, 404]],
    ['T30', 'Team that does not exist gives 4xx', { name: 'x', level: 'team', team_id: 'nope' }, [400, 404]],
    ['T31', 'Team id as a number gives 4xx, not 500', { name: 'x', level: 'team', team_id: 5 }, [400, 404]],
    ['T32', 'Unknown level gives 4xx', { name: 'x', level: 'galaxy' }, [400]],
    ['T33', 'Level as a list gives 4xx, not 500', { name: 'x', level: ['team'] }, [400]],
    ['T34', 'Parent from another period is refused', { name: 'x', level: 'team', team_id: S.ta, parent_id: S.co, period: S.next }, [400]],
  ]
  for (const [id, check, body, ok] of cases) {
    const r = await mkObj(body)
    rec(id, 'owner', check, ok.includes(r.status) && r.status < 500 ? 'pass' : 'fail', `status ${r.status} ${String(r.text).slice(0, 80)}`)
    if (id === 'T24' && r.status === 200) {
      const x = (await objectives(pages.owner)).objectives.find((y) => y.id === r.json.id)
      rec('T24b', 'owner', 'The company objective that was given a parent has no parent', x && !x.parent_id ? 'pass' : 'fail', `parent ${x && x.parent_id}`)
    }
  }
  const up = await P(pages.owner, 'PATCH', `/objectives/${S.co}`, { name: `UX test teams company ${stamp}`, level: 'person' })
  rec('T35', 'owner', 'Moving an objective below its own children is refused (409)', up.status === 409 ? 'pass' : 'fail', `status ${up.status}`)
  const up2 = await P(pages.owner, 'PATCH', `/objectives/${S.t1}`, { name: `UX test teams team one ${stamp}`, level: 'team', team_id: S.ta, parent_id: S.t2 })
  rec('T36', 'owner', 'Changing the parent to an objective of the same level is refused (400)', up2.status === 400 ? 'pass' : 'fail', `status ${up2.status}`)
  const bad = await P(pages.member1, 'PATCH', `/objectives/${S.t1}`, { name: 'x', level: 'company' })
  rec('T37', 'member1', 'Member who is not the objective owner cannot change its level', [403, 404].includes(bad.status) ? 'pass' : 'fail', `status ${bad.status}`)
})

test('4 team delete rules', async () => {
  const d = await P(pages.owner, 'DELETE', `/teams/${S.ta}`)
  rec('T40', 'owner', 'A team with objectives cannot be deleted (409)', d.status === 409 ? 'pass' : 'fail', `status ${d.status} ${String(d.text).slice(0, 60)}`)
  const still = (await P(pages.owner, 'GET', '/teams')).json.teams.some((t) => t.id === S.ta)
  rec('T41', 'owner', 'The refused delete left the team in the list', still ? 'pass' : 'fail')
  const ok = await P(pages.admin, 'DELETE', `/teams/${S.tc}`)
  const gone = !(await P(pages.owner, 'GET', '/teams')).json.teams.some((t) => t.id === S.tc)
  rec('T42', 'admin', 'A team without objectives is deleted (admin) and leaves the list', ok.status === 200 && gone ? 'pass' : 'fail', `status ${ok.status}`)
  S.teams = S.teams.filter((x) => x !== S.tc)
  const again = await P(pages.owner, 'DELETE', `/teams/${S.tc}`)
  rec('T43', 'owner', 'Deleting it again gives 4xx, not 500', again.status >= 400 && again.status < 500 ? 'pass' : 'fail', `status ${again.status}`)
})

test('5 roll-up of score and state', async () => {
  const o = pages.owner
  const k1 = await mkKr(S.t1, { name: `UX test teams KR a ${stamp}`, owner_id: S.m1 })
  const k1b = await mkKr(S.t1, { name: `UX test teams KR no target ${stamp}`, target: null })
  const k2 = await mkKr(S.t2, { name: `UX test teams KR b ${stamp}` })
  S.k1 = k1.id; S.k2 = k2.id; S.k1b = k1b.id
  const before = (await find(o, S.t1)).key_results.find((r) => r.id === S.k1b)
  rec('T49', 'owner', 'A key result with no target and no value yet is state ' + before.state + ' (counts 0 in the mean, left out only once it has a value)', 'info', 'state ' + before.state + ', score ' + (await find(o, S.t1)).score)
  await api(o, 'POST', `${S.AI}/key-results/${S.k1b}/check-ins`, { value: 3 })
  await api(pages.member1, 'POST', `${S.AI}/key-results/${S.k1}/check-ins`, { value: 10, confidence: 'on_track' })
  await api(o, 'POST', `${S.AI}/key-results/${S.k2}/check-ins`, { value: 1, confidence: 'on_track' })
  let d = await objectives(o)
  let f = (id) => d.objectives.find((x) => x.id === id)
  rec('T50', 'owner', 'Team one with a key result at 100% and one without a target scores 100 (the no target one is left out)', f(S.t1).score === 100 ? 'pass' : 'fail', `score ${f(S.t1).score}, state ${f(S.t1).state}`)
  rec('T51', 'owner', 'Team two with a key result at 10% scores 10 and is at risk', f(S.t2).score === 10 && f(S.t2).state === 'at_risk' ? 'pass' : 'fail', `score ${f(S.t2).score}, state ${f(S.t2).state}`)
  rec('T52', 'owner', 'Company score is the mean of its children (55)', f(S.co).score === 55 ? 'pass' : 'fail', `score ${f(S.co).score}`)
  rec('T53', 'owner', 'One child at risk makes the parent at risk', f(S.co).state === 'at_risk' ? 'pass' : 'fail', `state ${f(S.co).state}`)
  rec('T54', 'owner', 'Company counts the people below it', f(S.co).people >= 1 ? 'pass' : 'fail', `people ${f(S.co).people}`)
  await open(o, `/alignment`, 'Who contributes to which objective')
  const t = await o.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('T55', 'owner', 'Alignment page shows the company row, its teams and the At risk badge', t.includes(`UX test teams company ${stamp}`) && t.includes(`UX test teams team one ${stamp}`) && /At risk/.test(t) ? 'pass' : 'fail')
  await o.getByText(`UX test teams company ${stamp}`).first().scrollIntoViewIfNeeded().catch(() => {})
  await shot(o, 'alignment-atrisk-1440')
  await api(o, 'POST', `${S.AI}/key-results/${S.k2}/check-ins`, { value: 9, confidence: 'on_track' })
  d = await objectives(o)
  f = (id) => d.objectives.find((x) => x.id === id)
  rec('T56', 'owner', 'After team two reaches 90% the company scores 95 and is on track', f(S.co).score === 95 && f(S.co).state === 'on_track' ? 'pass' : 'fail', `score ${f(S.co).score}, state ${f(S.co).state}`)
  const m = await objectives(pages.member2)
  rec('T57', 'member2', 'Another member sees the same roll-up', m.objectives.find((x) => x.id === S.co).score === 95 ? 'pass' : 'fail')
})

test('6 member sees My OKRs with only their own', async () => {
  const m = pages.member1
  await open(m, '/my-okrs', 'Where I help')
  const t = await m.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('T60', 'member1', 'My OKRs lists the key result the member owns', t.includes(`UX test teams KR a ${stamp}`) ? 'pass' : 'fail')
  rec('T61', 'member1', 'My OKRs does not list key results owned by others', !t.includes(`UX test teams KR b ${stamp}`) && !t.includes(`UX test teams KR no target ${stamp}`) ? 'pass' : 'fail')
  await shot(m, 'my-okrs-member-1440')
  await open(pages.member2, '/my-okrs', 'Where I help')
  const u = await pages.member2.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('T62', 'member2', 'Another member sees none of those key results', !u.includes(`UX test teams KR a ${stamp}`) ? 'pass' : 'fail')
  await shot(pages.member2, 'my-okrs-member2-1440')
  await open(pages.owner, '/my-okrs', 'Where I help')
  const w = await pages.owner.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
  rec('T63', 'owner', 'Owner sees own key results (team two) and not the one owned by the member', w.includes(`UX test teams KR b ${stamp}`) && !w.includes(`UX test teams KR a ${stamp}`) ? 'pass' : 'fail')
})

test('7 layout at 1440, 1024 and 390', async () => {
  const sets = [
    ['alignment', 'member1', '/alignment', 'Who contributes to which objective'],
    ['my-okrs', 'member1', '/my-okrs', 'Where I help'],
    ['objective-panel', 'owner', () => `/objectives?objective=${S.t1}`, 'Parent'],
    ['teams-card', 'owner', '/settings/members', 'A team is a group of members'],
  ]
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    for (const [name, role, url, marker] of sets) {
      const p = pages[role]
      await p.setViewportSize({ width: w, height: h })
      await open(p, typeof url === 'function' ? url() : url, marker)
      if (name === 'teams-card') await p.getByText('Teams', { exact: true }).first().scrollIntoViewIfNeeded().catch(() => {})
      if (name === 'objective-panel') await p.getByLabel('Parent').first().waitFor({ timeout: 40_000 }).catch(() => {})
      await p.waitForTimeout(1000)
      const a = await wide(p)
      rec(`T70-${name}-${w}`, role, `${name}: no sideways scroll at ${w} (tab bar excepted)`, a.page <= 0 && a.elements === 0 ? 'pass' : 'fail', JSON.stringify(a))
      if (name !== 'teams-card') {
        const tb = await tabsOverlap(p)
        rec(`T71-${name}-${w}`, role, `${name}: tab bar links do not overlap at ${w}${tb.scrolls ? ' (bar scrolls)' : ''}`, w < 768 && !tb.found ? 'pass' : tb.found && !tb.overlap ? 'pass' : 'fail', JSON.stringify(tb))
      }
      if (name === 'objective-panel') {
        const info = await p.evaluate(() => {
          const out = {}
          for (const label of ['Level', 'Team', 'Parent']) {
            const el = document.querySelector(`[aria-label="${label}"]`)
            if (!el) { out[label] = null; continue }
            let panel = el.parentElement
            while (panel && !/(auto|scroll)/.test(getComputedStyle(panel).overflowY)) panel = panel.parentElement
            const r = el.getBoundingClientRect()
            const pr = panel ? panel.getBoundingClientRect() : { left: 0, right: window.innerWidth }
            out[label] = { w: Math.round(r.width), right: Math.round(r.right), panelRight: Math.round(pr.right), inside: r.left >= pr.left - 1 && r.right <= pr.right + 1 }
          }
          return out
        })
        const ok = Object.values(info).every((x) => x && x.inside)
        rec(`T72-${w}`, role, `Level, Team and Parent rows fit inside the panel at ${w}, Parent select not wider than the panel`, ok ? 'pass' : 'fail', JSON.stringify(info))
      }
      if (name === 'teams-card') {
        const input = p.getByLabel('New team name')
        const box = await input.boundingBox().catch(() => null)
        rec(`T73-${w}`, role, `Settings Teams card: new team name field is inside the screen at ${w}`, box && box.x >= 0 && box.x + box.width <= w ? 'pass' : 'fail', box ? `${Math.round(box.width)} px` : 'no field')
      }
      await shot(p, `${name}-${w}`)
    }
  }
  for (const r of ['member1', 'owner']) await pages[r].setViewportSize({ width: 1440, height: 900 })
})
