// Roles recheck on 2c4b02a, run on the Pi. Own data named PW test 2026-12-26, archived or deleted at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs, tmp } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)
const BASE = 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw5')
fs.mkdirSync(OUT, { recursive: true })
const rows = []
const R = (role, check, status, note = '') => {
  rows.push({ role, check, status, note: String(note).slice(0, 400) })
  console.log('RR', role, check, status, String(note).slice(0, 260))
}
const N = (s) => `PW test 2026-12-26 ${s}`
const ROLES = ['owner', 'admin', 'member1', 'member2', 'guest']
const S = { tasks: [], projects: [], objs: [] }
let pages = {}
let o

async function api(page, method, url, body) {
  return page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text()
    let j = null
    try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j, text: t.slice(0, 300) }
  }, [method, url, body])
}
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {})
const go = async (p, u, ms = 3500) => { await p.goto(BASE + u, { waitUntil: 'load', timeout: 120_000 }).catch(() => {}); await p.locator('main, [role=main]').first().waitFor({ timeout: 30_000 }).catch(() => {}); await p.waitForTimeout(ms) }
const focusInfo = (p) => p.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40) })
const body = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
const names = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').trim().slice(0, 28)).filter(Boolean), sel)

test.beforeAll(async ({ browser }) => {
  for (const role of ROLES) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json[0].id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  S.m = {}
  for (const x of (await api(o, 'GET', `${S.B}/members`)).json.items) S.m[x.email] = x.user_id
  const mem = (n) => S.m[`circleai.${n}@example.test`]
  S.u = { member1: mem('member1'), member2: mem('member2') }
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('project'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-26', access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  if (S.pid) S.projects.push(S.pid)
  const stR = await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`); const sts = stR.json
  const t = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: sts.items[0].id, title: N('task one'), assignee_ids: [S.u.member1].filter(Boolean), estimate: 3 })
  S.tid = t.json && t.json.id
  if (S.tid) S.tasks.push(S.tid)
  const ob = await api(o, 'POST', `${S.AI}/objectives`, { period: '2026-Q4', name: N('objective'), visible: 'everyone' })
  S.obj = ob.json && ob.json.id
  if (S.obj) { S.objs.push(S.obj); await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: N('kr'), how: 'typed', start: 0, target: 10 }).catch(() => {}) }
  R('setup', 'Own data made', S.pid && S.tid && S.obj ? 'pass' : 'fail', JSON.stringify({ p: !!S.pid, t: !!S.tid, o: !!S.obj, pst: pr.status, tst: t.status, ost: ob.status }))
})

test.afterAll(async ({ browser }) => {
  const c2 = await browser.newContext(); o = await c2.newPage(); await signInAs(o, 'owner')
  for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {})
  for (const id of S.objs) await api(o, 'DELETE', `${S.AI}/objectives/${id}`).catch(() => {})
  for (const id of S.projects) await api(o, 'PATCH', `${S.AI}/projects/${id}/archive`).catch(() => {})
  fs.writeFileSync(path.join(tmp, 'roles-pw5.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('PW5SUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), nt: c('not tested') }))
})

test('sidebar, rail and badges per role', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    try {
    await go(p, '/inbox')
    await shot(p, `side-${role}`)
    const links = await names(p, 'aside a, nav a')
    const btns = await names(p, 'aside button, nav button')
    const t = await p.evaluate(() => [...document.querySelectorAll('aside a[href="/inbox"], aside a[href="/my-tasks"], nav a[href="/inbox"], nav a[href="/my-tasks"]')].map((a) => a.getAttribute('href') + '=' + a.textContent.trim()))
    R(role, 'Sidebar links', 'info', links.join(' | '))
    R(role, 'Sidebar buttons', 'info', btns.join(' | '))
    R(role, 'Badges', 'info', t.join(' | '))
    const all = (links.concat(btns)).join(' | ')
    const has = (re) => re.test(all)
    const guest = role === 'guest'
    R(role, 'Switch workspace, Invite, Settings hidden for guest', guest ? (!has(/Switch workspace/i) && !has(/Invite/i) && !has(/^Settings|\| Settings/i) ? 'pass' : 'fail') : 'info', `switch=${has(/Switch workspace/i)} invite=${has(/Invite/i)} settings=${has(/Settings/i)}`)
    const rail = await p.getByRole('button', { name: 'Collapse sidebar' }).count()
    R(role, 'Collapse sidebar button', 'info', rail)
    } catch (e) { R(role, 'Run stopped', 'fail', e.message.split('\n')[0]) }
  }
})

test('projects list and panel', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    try {
    await go(p, '/projects', 5000)
    await shot(p, `projects-${role}`)
    const txt = await body(p)
    const row = p.getByText(N('project')).first()
    const vis = await row.isVisible().catch(() => false)
    R(role, 'Projects list shows own test project', 'info', `visible=${vis}; head=${txt.slice(0, 120)}`)
    await go(p, `/projects?project=${S.pid}`, 4000)
    await shot(p, `project-panel-${role}`)
    const edit = await p.evaluate(() => {
      const d = document.querySelector('[role=dialog], aside[aria-label], [data-panel]') || document.querySelector('main')
      return {
        inputs: d.querySelectorAll('input:not([type=search]), textarea, [contenteditable=true]').length,
        del: [...document.querySelectorAll('button')].filter((b) => /^delete/i.test(b.textContent.trim()) || /delete/i.test(b.getAttribute('aria-label') || '')).length,
        editBtns: [...document.querySelectorAll('button')].filter((b) => b.offsetParent && /^(edit|rename|archive|change)/i.test((b.getAttribute('aria-label') || b.textContent).trim())).map((b) => b.textContent.trim().slice(0, 20)),
      }
    })
    R(role, 'Project panel by URL', 'info', `${JSON.stringify(edit)}; ${(await body(p)).slice(0, 140)}`)
    if (role === 'guest') R(role, 'Guest panel has no edit controls or Delete', edit.inputs === 0 && edit.del === 0 && !edit.editBtns.length ? 'pass' : 'fail', JSON.stringify(edit))
    await p.keyboard.press('Escape')
    await p.waitForTimeout(700)
    R(role, 'Esc on project panel', 'info', `url=${new URL(p.url()).search}; focus=${await focusInfo(p)}`)
    await shot(p, `project-panel-esc-${role}`)
    } catch (e) { R(role, 'Run stopped', 'fail', e.message.split('\n')[0]) }
  }
})

test('work board and list', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    try {
    await go(p, `/projects/${S.pid}/work`, 5000)
    await shot(p, `work-${role}`)
    const txt = await body(p)
    const here = txt.includes(N('task one'))
    R(role, 'Work page shows test task', 'info', `visible=${here}; url=${new URL(p.url()).pathname}; head=${txt.slice(0, 100)}`)
    if (!here) continue
    const strip = await p.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.children.length === 0 && /^(Load|Workload|Capacity)\b/i.test(e.textContent.trim())).map((e) => e.parentElement.innerText.replace(/\s+/g, ' ').slice(0, 100)))
    R(role, 'Load strip', 'info', strip.slice(0, 3).join(' || ') || 'none')
    const assign = await p.evaluate(() => [...document.querySelectorAll('main button, main [role=button]')].filter((b) => b.offsetParent && /assign|owner|assignee/i.test(b.getAttribute('aria-label') || '')).map((b) => b.getAttribute('aria-label').slice(0, 40)))
    R(role, 'Assign avatar controls', 'info', assign.slice(0, 4).join(' | ') || 'none')
    const card = p.getByText(N('task one')).first()
    await card.hover().catch(() => {})
    await p.keyboard.press('m')
    await p.waitForTimeout(1200)
    await shot(p, `work-m-${role}`)
    const as = (await api(o, 'GET', `${S.B}/tasks/${S.tid}`)).json
    R(role, 'M key on task card', 'info', `assignees=${JSON.stringify((as && (as.assignee_ids || (as.assignees || []).map((a) => a.user_id))) || null)}; ${(await body(p)).slice(0, 100)}`)
    // list view
    await go(p, `/projects/${S.pid}/work?view=list`, 3000)
    await shot(p, `work-list-${role}`)
    await p.getByRole('tab', { name: /list/i }).first().click().catch(() => {})
    await p.waitForTimeout(1500)
    await shot(p, `work-list2-${role}`)
    // open the task and press Esc
    await p.getByText(N('task one')).first().click().catch(() => {})
    await p.waitForTimeout(2000)
    await shot(p, `task-panel-${role}`)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(700)
    R(role, 'Esc on task panel', 'info', `url=${new URL(p.url()).pathname}; focus=${await focusInfo(p)}`)
    } catch (e) { R(role, 'Run stopped', 'fail', e.message.split('\n')[0]) }
  }
  // restore: owner puts only member1 back
  await api(o, 'PATCH', `${S.B}/tasks/${S.tid}`, { assignee_ids: [S.u.member1] }).catch(() => {})
})

test('objectives panel and context page', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    try {
    await go(p, '/objectives', 4000)
    await shot(p, `objectives-${role}`)
    R(role, 'Objectives page', 'info', (await body(p)).slice(0, 140))
    await p.getByText(N('objective')).first().click().catch(() => {})
    await p.waitForTimeout(1500)
    await shot(p, `objective-panel-${role}`)
    const ed = await p.evaluate(() => document.querySelectorAll('[role=dialog] input, [role=dialog] textarea, [role=dialog] [contenteditable=true]').length)
    R(role, 'Objective panel opens', 'info', `inputs=${ed}; ${new URL(p.url()).search}`)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(700)
    R(role, 'Esc on objective panel', 'info', `url=${new URL(p.url()).search}; focus=${await focusInfo(p)}`)
    await go(p, `/projects/${S.pid}/context`, 4000)
    await shot(p, `context-${role}`)
    const cb = await body(p)
    const addBtn = await p.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => b.offsetParent && /^(add|new|create|upload)/i.test(b.textContent.trim())).map((b) => b.textContent.trim().slice(0, 20)))
    R(role, 'Context page', 'info', `add=${addBtn.join(',') || 'none'}; ${cb.slice(0, 120)}`)
    } catch (e) { R(role, 'Run stopped', 'fail', e.message.split('\n')[0]) }
  }
})

test('workload page', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    try {
    await go(p, '/workload', 6000)
    await shot(p, `workload-${role}`)
    const t = await body(p)
    R(role, 'Workload page', 'info', `url=${new URL(p.url()).pathname}; ${t.slice(0, 220)}`)
    const names = await p.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => /Role (Member|Admin|Guest|Owner)|Maya/.test(b.textContent)).map((b) => b.textContent.trim().slice(0, 25)))
    R(role, 'Workload member rows', 'info', names.slice(0, 8).join(' | ') || 'none')
    if (names.length) {
      await p.getByRole('button', { name: names[0].split('  ')[0].slice(0, 12), exact: false }).first().click().catch(() => {})
      await p.waitForTimeout(900)
      await shot(p, `workload-panel-${role}`)
      await p.keyboard.press('Escape')
      await p.waitForTimeout(700)
      R(role, 'Esc on workload panel', 'info', `focus=${await focusInfo(p)}`)
    }
    } catch (e) { R(role, 'Run stopped', 'fail', e.message.split('\n')[0]) }
  }
})

test('44 px targets at 390 wide', async ({ browser }) => {
  for (const r of ROLES) await pages[r].context().close().catch(() => {})
  for (const role of ROLES) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } })
    const p = await ctx.newPage()
    try {
    await signInAs(p, role)
    for (const [n, u] of [['inbox', '/inbox'], ['projects', '/projects'], ['work', `/projects/${S.pid}/work`], ['workload', '/workload']]) {
      await go(p, u, 3500)
      await shot(p, `m390-${n}-${role}`)
      const small = await p.evaluate(() => [...document.querySelectorAll('a, button, [role=button], [role=tab], [role=menuitem], input, select')].filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && (r.height < 44 || r.width < 44)
      }).map((e) => `${(e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 18)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`))
      const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
      R(role, `390 ${n}`, small.length ? 'fail' : 'pass', `small=${small.length} overflowX=${over}; ${small.slice(0, 6).join(' | ')}`)
    }
    } catch (e) { R(role, 'Run stopped', 'fail', e.message.split('\n')[0]) }
    await ctx.close().catch(() => {})
  }
})
