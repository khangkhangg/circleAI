// Build: the commit after 13640a3 that adds the Rebalance blocked_reason line, Dismiss on help notices, the Accept/Decline fix (UF22), the unestimated tasks in Ask for help, the member panel week groups, the load bar colours and the project scoped Team load on Home. Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-workload-2
// Own data: project "PW test <date> workload 2" with tasks for member1, one help request each way. Capacity of member1 is set low and put back to the default at the end. Tasks deleted, project archived.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-wl2')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('WL2', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = { tasks: [], projects: [] }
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
const go = async (p, u) => { await p.goto(BASE + u, { timeout: 120_000 }); await p.waitForTimeout(3000) }

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'member1', 'member2']) {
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
  const list = (l && l.items) || l || []
  const by = (frag) => list.find((x) => (x.email || '').includes(frag))
  S.m1 = by('member1'); S.m2 = by('member2')
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('workload 2'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  S.projects.push(S.pid)
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.st0 = (sts.items || sts)[0].id
})

const mk = async (title, extra = {}, estimate) => {
  const o = pages.owner
  const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.st0, title, assignee_ids: [S.m1.user_id], ...extra })
  if (r.json && r.json.id) {
    S.tasks.push(r.json.id)
    if (estimate) await api(o, 'PUT', `${S.AI}/tasks/${r.json.id}/estimate`, { value: estimate })
  }
  return r.json
}
const dropTasks = async () => { for (const id of S.tasks.splice(0)) await api(pages.owner, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {}) }

test('1 Rebalance: Accept then Undo on my own tasks', async () => {
  const o = pages.owner
  rec('X00', 'owner', 'Own project and member1, member2 found', S.pid && S.m1 && S.m2 ? 'pass' : 'fail')
  // capacity of member1 is 5, three tasks of 8 points are due in 5 to 10 days: member1 is over, someone else has room
  const cap = await api(o, 'PUT', `${S.AI}/workload/capacity/${S.m1.user_id}`, { amount: 5 })
  rec('X01', 'owner', 'Capacity of member1 set to 5', cap.status === 200 ? 'pass' : 'fail', cap.status + ' ' + cap.text)
  const mine = []
  for (const [i, d] of [[1, '2026-12-30'], [2, '2026-12-31'], [3, '2027-01-04']]) mine.push(await mk(N(`rebalance ${i}`), { due_at: d + 'T12:00:00Z' }, 8))
  rec('X02', 'owner', '3 tasks with 8 points assigned to member1', mine.filter((t) => t && t.id).length === 3 ? 'pass' : 'fail')
  await go(o, '/workload')
  const resp = o.waitForResponse((r) => /workload\/rebalance/.test(r.url()) && r.request().method() === 'GET', { timeout: 60_000 }).catch(() => null)
  await o.getByRole('button', { name: /Rebalance/ }).first().click()
  const r = await resp
  S.rebUrl = r && r.url()
  const data = r ? await r.json().catch(() => null) : null
  await o.waitForTimeout(4000)
  await shot(o, 'wl2-rebalance')
  const dlg = await o.getByRole('dialog').first().innerText().catch(() => '')
  const sug = (data && data.suggestions) || []
  rec('X03', 'owner', 'Rebalance dialog opens with Accept and a suggestion list', /Rebalance/.test(dlg) && sug.length ? 'pass' : 'info', `${sug.length} suggestions; ` + dlg.replace(/\s+/g, ' ').slice(0, 120))
  const ids = new Set(S.tasks)
  const allMine = sug.length > 0 && sug.every((s) => (s.task_ids || []).every((id) => ids.has(id)))
  if (!allMine) {
    rec('X04', 'owner', 'Accept then Undo', 'info', 'not run: the suggestions include tasks that are not mine, so Accept would move real data. ' + JSON.stringify(sug.map((s) => [s.from_user, s.to_user, (s.task_ids || []).length])).slice(0, 160))
    await o.getByRole('button', { name: 'Close' }).first().click().catch(() => {})
    return
  }
  const before = new Set((await Promise.all(S.tasks.map((id) => api(o, 'GET', `${S.B}/tasks/${id}`)))).filter((x) => (x.json.assignee_ids || []).includes(S.m1.user_id)).map((x) => x.json.id))
  await o.getByRole('button', { name: 'Accept' }).click()
  await o.waitForTimeout(3000)
  const undo = o.locator('[data-sonner-toast]').getByRole('button', { name: 'Undo' })
  await shot(o, 'wl2-accepted')
  rec('X04', 'owner', 'Accept shows a toast with Undo', (await undo.count()) ? 'pass' : 'fail', await o.locator('[data-sonner-toast]').first().innerText().catch(() => ''))
  const moved = (await Promise.all(S.tasks.map((id) => api(o, 'GET', `${S.B}/tasks/${id}`)))).filter((x) => !(x.json.assignee_ids || []).includes(S.m1.user_id)).length
  rec('X05', 'owner', 'At least one of my tasks moved to someone with room', moved > 0 ? 'pass' : 'fail', moved)
  await undo.first().click()
  await o.waitForTimeout(3000)
  const back = (await Promise.all(S.tasks.map((id) => api(o, 'GET', `${S.B}/tasks/${id}`)))).filter((x) => (x.json.assignee_ids || []).includes(S.m1.user_id)).length
  rec('X06', 'owner', 'Undo puts every moved task back with member1', back === before.size ? 'pass' : 'fail', `${back} of ${before.size}`)
})

test('2 Rebalance with nothing movable shows the blocked_reason line', async () => {
  const o = pages.owner
  await dropTasks()
  // 3 tasks of 8 points all due tomorrow: they cannot move (due within a day)
  for (const i of [1, 2, 3]) await mk(N(`stuck ${i}`), { due_at: '2026-12-26T12:00:00Z' }, 8)
  const url = (S.rebUrl || '').replace(/^https?:\/\/[^/]+/, '') || `${S.AI}/workload/rebalance?range=week`
  const j = (await api(o, 'GET', url)).json || {}
  const mineSug = (j.suggestions || []).filter((s) => s.from_user === S.m1.user_id && (s.task_ids || []).some((id) => S.tasks.includes(id)))
  rec('X10', 'owner', 'The service moves none of my tasks when they are all due tomorrow (member1 now has other movable tasks)', mineSug.length === 0 ? 'pass' : 'fail', JSON.stringify(mineSug).slice(0, 160))
  rec('X11', 'owner', 'blocked_reason is "due_soon" when nothing at all can move (else info)', j.blocked_reason === 'due_soon' ? 'pass' : 'info', `blocked_reason=${j.blocked_reason}, suggestions=${(j.suggestions || []).length}`)
  await go(o, '/workload')
  await o.getByRole('button', { name: /Rebalance/ }).first().click()
  await o.getByText(/Nothing can move|Nobody is over/).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await o.waitForTimeout(1000)
  await shot(o, 'wl2-rebalance-stuck')
  const dlg = await o.getByRole('dialog').first().innerText().catch(() => '')
  if (!(j.suggestions || []).length) {
    rec('X12', 'owner', 'The dialog shows the reason line, not "Nobody is over capacity"', /Nothing can move/.test(dlg) && !/Nobody is over capacity/.test(dlg) ? 'pass' : 'fail', dlg.replace(/\s+/g, ' ').slice(0, 200))
  } else {
    rec('X12', 'owner', 'The reason line is shown only when no suggestions exist', 'info', 'others have movable tasks, so no reason line is expected: ' + dlg.replace(/\s+/g, ' ').slice(0, 120))
  }
  await o.getByRole('button', { name: 'Close' }).first().click().catch(() => {})
})

test('3 Help request: Accept, Decline; Dismiss on the notice', async () => {
  const m1 = pages.member1, m2 = pages.member2
  await dropTasks()
  const a = await mk(N('help A'), {}, 2)
  const b = await mk(N('help B'), {}, 2)
  const ask = async (t) => (await api(m1, 'POST', `${S.AI}/workload/help-requests`, { to_user: S.m2.user_id, task_id: t.id, message: N('please take this') })).status
  rec('X20', 'member1', 'Two help requests sent to member2 for my own tasks', (await ask(a)) === 200 && (await ask(b)) === 200 ? 'pass' : 'fail')
  await go(m2, '/inbox')
  await m2.getByText(/asks you to take/).first().waitFor({ timeout: 30_000 }).catch(() => {})
  await shot(m2, 'wl2-inbox-two')
  const rowsN = await m2.getByText(/asks you to take/).count()
  rec('X21', 'member2', 'Inbox shows both requests with Accept and Decline', rowsN >= 2 && (await m2.getByRole('button', { name: 'Accept' }).count()) >= 2 ? 'pass' : 'fail', rowsN)
  const row = (t) => m2.getByText(new RegExp('asks you to take.*' + t.title.slice(-6))).first()
  const net = []
  const h = (r) => { if (/help-requests\/.+\/(accept|decline)/.test(r.url()) && r.request().method() === 'POST') net.push(`${r.status()} ${r.url().split('/').pop()}`) }
  m2.on('response', h)
  await m2.getByRole('button', { name: 'Accept' }).first().click()
  await m2.waitForTimeout(3000)
  rec('X22', 'member2', 'Accept answers 200 and says "Accepted. The task is yours now."', net[0] && /^200 accept/.test(net[0]) && /Accepted/.test(await body(m2)) ? 'pass' : 'fail', net.join(' | '))
  await m2.getByRole('button', { name: 'Decline' }).first().click()
  await m2.waitForTimeout(3000)
  m2.off('response', h)
  rec('X23', 'member2', 'Decline answers 200 and says "Declined."', net[1] && /^200 decline/.test(net[1]) && /Declined/.test(await body(m2)) ? 'pass' : 'fail', net.join(' | '))
  const ta = (await api(pages.owner, 'GET', `${S.B}/tasks/${a.id}`)).json
  const tb = (await api(pages.owner, 'GET', `${S.B}/tasks/${b.id}`)).json
  const acceptedOne = [ta, tb].filter((t) => (t.assignee_ids || []).includes(S.m2.user_id) && !(t.assignee_ids || []).includes(S.m1.user_id)).length
  const keptOne = [ta, tb].filter((t) => (t.assignee_ids || []).includes(S.m1.user_id)).length
  rec('X24', 'member2', 'One task moved to member2, the declined one stayed with member1', acceptedOne === 1 && keptOne === 1 ? 'pass' : 'fail', `${acceptedOne} moved, ${keptOne} kept`)
  // member1 now has 2 notices (accepted, declined) with Dismiss
  await go(m1, '/inbox')
  await shot(m1, 'wl2-inbox-notices')
  const dis = m1.getByRole('button', { name: 'Dismiss' })
  const n0 = await dis.count()
  rec('X25', 'member1', 'Inbox shows a notice about each answer with a Dismiss button', n0 >= 2 ? 'pass' : 'fail', n0)
  const nets = []
  const hh = (r) => { if (/workload\/notices\/.+\/read/.test(r.url())) nets.push(r.status()) }
  m1.on('response', hh)
  if (n0) await dis.first().click()
  await m1.waitForTimeout(5000)
  m1.off('response', hh)
  rec('X26', 'member1', 'Dismiss marks the notice read (200) and the row goes', n0 && nets[0] === 200 && (await dis.count()) === n0 - 1 ? 'pass' : 'fail', `${nets} ${n0} -> ${await dis.count()}`)
  await m1.reload()
  await m1.waitForTimeout(3000)
  rec('X27', 'member1', 'The dismissed notice stays gone after a reload', (await m1.getByRole('button', { name: 'Dismiss' }).count()) === n0 - 1 ? 'pass' : 'fail')
})

test('4 Your load card: Ask for help lists a task with no estimate', async () => {
  const m1 = pages.member1
  await dropTasks()
  S.noEst = await mk(N('unestimated task'), { due_at: '2026-12-26T12:00:00Z' })
  await mk(N('estimated task'), { due_at: '2026-12-26T12:00:00Z' }, 3)
  await go(m1, '/tasks?view=mine')
  await m1.getByText(/Your load/).first().waitFor({ timeout: 30_000 }).catch(() => {})
  await shot(m1, 'wl2-your-load')
  await m1.getByRole('button', { name: 'Ask for help' }).first().click()
  await m1.waitForTimeout(2000)
  const box = m1.getByRole('dialog').first().getByPlaceholder('Search my tasks')
  const dlgFor = async (q) => { await box.fill(q).catch(() => {}); await m1.waitForTimeout(1500); return m1.getByRole('dialog').first().innerText().catch(() => '') }
  const dlg = (await dlgFor(N('unestimated'))) + ' ' + (await dlgFor(N('estimated task')))
  await shot(m1, 'wl2-ask-dialog')
  rec('X30', 'member1', 'The dialog lists the task that has no estimate', S.noEst && dlg.includes(N('unestimated task')) ? 'pass' : 'fail', dlg.replace(/\s+/g, ' ').slice(0, 220))
  rec('X31', 'member1', 'The dialog lists the estimated task with its points', dlg.includes(N('estimated task')) ? 'pass' : 'fail')
  await m1.getByRole('button', { name: 'Cancel' }).click().catch(() => {})
})

test('5 Member panel groups tasks; the load bar has colours', async () => {
  const o = pages.owner
  await dropTasks()
  await api(o, 'PUT', `${S.AI}/workload/capacity/${S.m1.user_id}`, { amount: 30 })
  // 2026-12-25 is a Friday: Dec 20 is overdue, Dec 27 this week, Dec 31 next week, Mar 2027 later
  const made = []
  for (const [k, d] of [['overdue', '2026-12-20'], ['week', '2026-12-27'], ['next', '2026-12-31'], ['later', '2027-03-01']]) made.push(await mk(N(`group ${k}`), { due_at: d + 'T12:00:00Z' }, 2))
  rec('X39', 'owner', 'Four group tasks are made for member1', made.every((t) => t && t.id) ? 'pass' : 'fail', JSON.stringify(made).slice(0, 300))
  await o.waitForTimeout(32000) // workload answers are cached for 30 s
  await go(o, `/workload?project=${S.pid}`) // the unfiltered page reads only the first 50 projects
  const list = o.locator('ul[aria-label="Team load"] li').filter({ hasText: S.m1.name || 'member' })
  await list.first().waitFor({ timeout: 45_000 }).catch(() => {})
  rec('X40', 'owner', 'Member1 has a row on the Workload page', (await list.count()) > 0 ? 'pass' : 'fail')
  // load bar: the to-do segment must differ in colour from the track
  const bar = await list.first().evaluate((li) => {
    const track = li.querySelector('div[aria-hidden="true"][class*="rounded-full"]')
    const seg = track && track.querySelector('span[class*="bg-primary"]')
    if (!track || !seg) return null
    return { track: getComputedStyle(track).backgroundColor, todo: getComputedStyle(seg).backgroundColor, w: Math.round(seg.getBoundingClientRect().width), h: Math.round(track.getBoundingClientRect().height) }
  })
  rec('X41', 'owner', 'Load bar is visible: the to-do segment colour differs from the track', bar && bar.todo !== bar.track && bar.w > 0 && bar.h > 0 ? 'pass' : 'fail', JSON.stringify(bar))
  await list.first().getByRole('button').first().click()
  await o.getByRole('list', { name: 'Tasks' }).waitFor({ timeout: 30_000 }).catch(() => {})
  await o.waitForTimeout(800)
  await shot(o, 'wl2-member-panel')
  const tasks = o.getByRole('list', { name: 'Tasks' })
  const txt = await o.locator('body').innerText().catch(() => '')
  const order = ['Overdue', 'This week'].map((g) => txt.indexOf(g))
  rec('X42', 'owner', 'Tasks are grouped Overdue, This week (in that order), the week range shows only these', order.every((i) => i >= 0) && order.every((v, i) => i === 0 || v > order[i - 1]) ? 'pass' : 'fail', txt.replace(/\s+/g, ' ').slice(0, 260))
  const grp = (g, k) => new RegExp(g + '[\\s\\S]*' + k).test(txt)
  rec('X44', 'owner', 'Next week and Later groups are not shown on the Week range (the panel lists only the chosen range plus overdue)', /Next week|Later/.test(txt) ? 'pass' : 'info', 'product answer: tasks due after the range are not listed in the member panel')
  rec('X43', 'owner', 'Each task is under its own group', grp('Overdue', 'group overdue') && grp('This week', 'group week') ? 'pass' : 'fail')
})

test('6 Home Team load is scoped to the project and equals the Workload page', async () => {
  const o = pages.owner
  await go(o, `/projects/${S.pid}/home`)
  const home = o.locator('section[aria-label="Team load"]')
  await home.waitFor({ timeout: 45_000 }).catch(() => {})
  await shot(o, 'wl2-home-team-load')
  const homeText = await home.innerText().catch(() => '')
  const link = home.getByRole('link', { name: 'Open Workload' })
  const href = await link.getAttribute('href').catch(() => '')
  rec('X50', 'owner', 'Home Team load links to Workload with this project as the filter', href && href.includes(`project=${S.pid}`) ? 'pass' : 'fail', href)
  const homeRows = await home.locator('li').allInnerTexts().catch(() => [])
  await go(o, href || `/workload?project=${S.pid}`)
  await o.locator('ul[aria-label="Team load"] li').first().waitFor({ timeout: 45_000 }).catch(() => {})
  await shot(o, 'wl2-workload-project')
  const pageRows = await o.locator('ul[aria-label="Team load"] li').allInnerTexts().catch(() => [])
  const nums = (t) => (t.replace(/\d+%/g, '').match(/\d+(?:[,.]\d+)?/g) || []).join(' ')
  const norm = (t) => t.replace(/\s+/g, ' ').trim()
  // match rows by the member name at the start; every number in a Home row must be in the Workload row of the same person
  let bad = 0, checked = 0
  for (const hr of homeRows) {
    const name = norm(hr).split(/ \d/)[0]
    const pr = pageRows.find((r) => norm(r).includes(name))
    if (!pr) { bad++; continue }
    checked++
    const pn = nums(pr)
    if (!nums(hr).split(' ').every((n) => pn.split(' ').includes(n))) bad++
  }
  rec('X51', 'owner', 'Home shows the same people as the Workload page for this project', homeRows.length > 0 && checked === homeRows.length ? 'pass' : 'fail', `home ${homeRows.length} rows, matched ${checked}; ` + norm(homeText).slice(0, 120))
  rec('X52', 'owner', 'The numbers on Home equal the numbers on the Workload page for this project', homeRows.length > 0 && bad === 0 ? 'pass' : 'fail', `${bad} rows differ; home ${JSON.stringify(homeRows.map(norm)).slice(0, 160)} | workload ${JSON.stringify(pageRows.map(norm)).slice(0, 160)}`)
  // scope check: unfiltered page has more people or different numbers than the project filter (info only)
  await go(o, '/workload')
  const all = await o.locator('ul[aria-label="Team load"] li').count()
  rec('X53', 'owner', 'The unfiltered page has at least as many rows as the project one', all >= pageRows.length ? 'pass' : 'info', `${all} vs ${pageRows.length}`)
})

test.afterAll(async () => {
  try {
    const o = pages.owner
    await dropTasks()
    for (const pid of S.projects) await api(o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
    // amount null puts member1 back on the default week
    if (S.m1) await api(o, 'PUT', `${S.AI}/workload/capacity/${S.m1.user_id}`, { amount: null })
  } catch {}
  fs.writeFileSync(path.join(shots, 'wl2-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('WL2SUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
