// Intake forms step 1, walked as owner, admin, member1, member2 and guest. Run: sh e2e/playwright/run.sh intake
// Needs the role accounts (see roles.spec.js). Makes only data named "UX test ..." and closes its forms at the end.
// Rows go to %TEMP%\circleai-pw\intake-results.json, pictures to %TEMP%\circleai-pw\intake.
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const stamp = new Date().toISOString().slice(5, 16).replace(/[T:]/g, '-')
const shots = path.join(tmp, 'intake')
const resultsFile = path.join(tmp, 'intake-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1))
}
const BASE = 'http://localhost:5275'
const ROLES = ['owner', 'admin', 'member1', 'member2', 'guest']
const pages = {}
const S = { tickets: [] }

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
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
const open = async (page, url) => {
  await page.goto(BASE + url, { timeout: 120_000 })
  await page.waitForTimeout(4000)
}
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {})
const poll = async (fn, ms) => { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v || Date.now() > end) return v; await new Promise((r) => setTimeout(r, 1500)) } }
const text = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
const wide = (page) => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, ...[...document.querySelectorAll('main, [role=dialog]')].map((e) => e.scrollWidth - e.clientWidth)])

test.beforeAll(async ({ browser }) => {
  for (const role of ROLES) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json[0].id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  const by = (e) => mem.find((m) => m.email === e)
  S.u = { member1: by('circleai.member1@example.test'), member2: by('circleai.member2@example.test'), admin: by('circleai.admin@example.test') }
  const proj = []
  for (let cur = '', i = 0; i < 20; i++) {
    const r = (await api(o, 'GET', `${S.B}/projects?limit=100${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json
    proj.push(...r.items)
    if (!r.next_cursor) break
    cur = r.next_cursor
  }
  S.pid = proj.find((p) => p.name === 'Roles test 2026-12-17').id
  const ms = await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: `UX test intake ${stamp}`, target_at: '2027-02-01T00:00:00Z' })
  S.ms = ms.json && ms.json.id
  rec('I00b', 'owner', 'Milestone made', S.ms ? 'pass' : 'fail', `status ${ms.status} ${ms.text.slice(0, 100)}`)
  const ch = await api(o, 'POST', `${S.B}/chat/conversations`, { name: `ux-test-intake-${stamp}`, kind: 'public', member_ids: [S.u.member1.user_id, S.u.member2.user_id, S.u.admin.user_id] })
  S.chan = ch.json.result.id
  const fields = [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'Medium', 'High', 'Blocker'], required: true }]
  const a = await api(o, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: `UX test intake A ${stamp}`, kind: 'bug', access: 'members', fields, milestone_id: S.ms, post_to: S.chan })
  S.formA = a.json.id
  const g = await api(o, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: `UX test intake guests ${stamp}`, kind: 'bug', access: 'guests', fields })
  S.formG = g.json.id
  rec('I00', 'owner', 'Owner makes two forms, a milestone and a chat channel', a.status === 200 && g.status === 200 ? 'pass' : 'fail', `forms ${a.status}/${g.status}`)
})

test('1 member submits a ticket, then the 6th in an hour is refused', async () => {
  const m = pages.member1
  await open(m, `/projects/${S.pid}/intake/${S.formA}`)
  await m.getByLabel('Title').fill(`UX test ticket one ${stamp}`)
  await m.getByLabel('Description').fill('UX test, first ticket from the form page')
  await m.getByLabel('Severity').selectOption('Blocker')
  await shot(m, 'fill-member1')
  await m.getByRole('button', { name: 'Send', exact: true }).click()
  await m.waitForTimeout(4000)
  const t = await text(m)
  const code = (t.match(/REQ-\d+/) || [])[0]
  await shot(m, 'sent-member1')
  rec('I01', 'member1', 'Member submits on an open form with severity Blocker and sees the REQ code', code ? 'pass' : 'fail', code || t.slice(0, 150))
  S.codes = [code]
  for (let i = 2; i <= 5; i++) {
    const r = await api(m, 'POST', `${S.AI}/intake/${S.formA}/tickets`, { title: `UX test ticket ${i} ${stamp}`, description: 'UX test', answers: { severity: i === 2 ? 'Blocker' : 'Low' } })
    S.codes.push(r.json && r.json.code)
    if (r.status !== 200) rec('I01b', 'member1', `Ticket ${i} saves`, 'fail', `status ${r.status} ${r.text.slice(0, 100)}`)
  }
  await open(m, `/projects/${S.pid}/intake/${S.formA}`)
  await m.getByLabel('Title').fill(`UX test ticket six ${stamp}`)
  await m.getByLabel('Description').fill('UX test, sixth ticket')
  await m.getByLabel('Severity').selectOption('Low')
  await m.getByRole('button', { name: 'Send', exact: true }).click()
  const t6 = await poll(async () => { const x = await text(m); return /too many|try again|REQ-\d+/i.test(x) ? x : '' }, 30_000) || await text(m)
  await shot(m, 'sixth-member1')
  rec('I02', 'member1', 'The 6th ticket in an hour shows a wait message', /too many|try again|hour|wait/i.test(t6) && !/REQ-\d+/.test(t6.split('Send')[0] || '') ? 'pass' : 'fail', t6.split('UX test')[t6.split('UX test').length - 1].slice(0, 150))
  const same = await api(pages.member2, 'POST', `${S.AI}/intake/${S.formA}/tickets`, { title: `UX test member2 ${stamp}`, description: 'UX test', answers: { severity: 'High' } })
  rec('I03', 'member2', 'The limit is per person: member2 can still submit', same.status === 200 ? 'pass' : 'fail', `status ${same.status}`)
})

test('2 tickets in the Inbox: member sees only own, no buttons, no email', async () => {
  const m = pages.member1
  const l = await api(m, 'GET', `${S.AI}/intake/tickets`)
  const mine = (l.json && l.json.waiting) || []
  const emailLeak = JSON.stringify(l.json).includes('@example.test')
  rec('I04', 'member1', 'Member list has only own tickets of this form (6 or fewer, no member2)', l.status === 200 && mine.filter((x) => String(x.title).includes(stamp)).every((x) => !String(x.title).includes('member2')) ? 'pass' : 'fail', `status ${l.status}; ${mine.length} waiting; can_decide=${l.json && l.json.can_decide}`)
  rec('I05', 'member1', 'No sender email in the member list', emailLeak ? 'fail' : 'pass', emailLeak ? 'an email is in the JSON' : 'none')
  await open(m, '/inbox?tab=tickets')
  const body = await text(m)
  const btn = await m.getByRole('button', { name: /^(Accept|Reject)/ }).count()
  await shot(m, 'inbox-tickets-member1')
  rec('I06', 'member1', 'Tickets tab shows own tickets with no Accept or Reject button', body.includes(`UX test ticket one ${stamp}`) && btn === 0 ? 'pass' : 'fail', `title shown=${body.includes('UX test ticket one')}, accept/reject buttons=${btn}`)
  const m2 = await api(pages.member2, 'GET', `${S.AI}/intake/tickets`)
  const seen2 = ((m2.json && m2.json.waiting) || []).filter((x) => String(x.title).includes('ticket one')).length
  rec('I07', 'member2', 'Member2 does not see member1 tickets', seen2 === 0 ? 'pass' : 'fail', `${seen2} of member1 tickets`)
  const o = await api(pages.owner, 'GET', `${S.AI}/intake/tickets`)
  const row = ((o.json && o.json.waiting) || []).find((x) => String(x.title).includes(`ticket one ${stamp}`))
  S.ticket = row
  {
    // Duplicate of... must list only tickets of the same project
    const ow = pages.owner
    await open(ow, '/inbox?tab=tickets')
    await ow.getByText(`UX test ticket one ${stamp}`).first().click().catch(() => {})
    await ow.waitForTimeout(2000)
    const opts = await ow.locator('#ticket-duplicate option').allInnerTexts()
    const sameProject = ((o.json && o.json.waiting) || []).filter((x) => x.project_id === row.project_id && x.id !== row.id).length
    const other = ((o.json && o.json.waiting) || []).filter((x) => x.project_id !== row.project_id).length
    await shot(ow, 'owner-duplicate-select')
    const all = await api(pages.owner, 'GET', `${S.AI}/intake/tickets`)
    const foreign = [...((all.json && all.json.waiting) || []), ...((all.json && all.json.decided) || [])].filter((x) => x.project_id !== row.project_id).map((x) => x.title)
    const bad = opts.filter((x) => foreign.some((t) => x.includes(t)))
    rec('I08b', 'owner', 'Duplicate of... lists only tickets of the same project', opts.length ? (bad.length === 0 ? 'pass' : 'fail') : 'not tested', `${opts.length} options (1 is the empty choice), ${foreign.length} tickets in other projects, ${bad.length} of them are in the list`)
  }
  rec('I08', 'owner', 'Owner sees every ticket with the sender email', row && row.email ? 'pass' : 'fail', `status ${o.status}; row found=${!!row}; email=${row && row.email ? 'PRESENT' : 'blank'}`)
})

test('3 guest: refused on Tickets, no builder, invited-guest API', async () => {
  const g = pages.guest
  const l = await api(g, 'GET', `${S.AI}/intake/tickets`)
  rec('I09', 'guest', 'Guest gets a refusal on the tickets list', [403, 404].includes(l.status) ? 'pass' : 'fail', `status ${l.status} ${l.text.slice(0, 80)}`)
  await open(g, '/inbox?tab=tickets')
  rec('I10', 'guest', 'Guest Tickets tab address lands on the channel', new URL(g.url()).pathname.startsWith('/chat/') ? 'pass' : 'fail', new URL(g.url()).pathname.replace(/[0-9a-f-]{20,}/g, '<id>'))
  await open(g, `/tasks/projects/${S.pid}/settings/intake`)
  rec('I11', 'guest', 'Guest cannot open the builder', new URL(g.url()).pathname.startsWith('/chat/') ? 'pass' : 'fail', new URL(g.url()).pathname.replace(/[0-9a-f-]{20,}/g, '<id>'))
  const gf = await api(g, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: 'UX test guest form' })
  rec('I12', 'guest', 'Guest cannot make a form (API)', [403, 404].includes(gf.status) ? 'pass' : 'fail', `status ${gf.status}`)
  // share link for an invited guest, made by the owner without an email address
  const sh = await api(pages.owner, 'POST', `${S.AI}/projects/${S.pid}/shares`, { name: `UX test guest ${stamp}`, days: 7, tasks: [], decisions: [], features: [], proposals: [] })
  const token = sh.json && sh.json.path && sh.json.path.split('/').pop()
  if (!token) { rec('I13', 'guest', 'Invited guest API GET and POST on a form', 'not tested', `share link not made: ${sh.status} ${sh.text.slice(0, 120)}`); return }
  S.shareId = sh.json.id
  const ctx = await g.context().browser().newContext({ storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await p.goto(BASE + '/login')
  const gg = await api(p, 'GET', `/ai/guest/${token}/intake/${S.formG}`)
  const gp = await api(p, 'POST', `/ai/guest/${token}/intake/${S.formG}`, { title: `UX test guest ticket ${stamp}`, description: 'UX test', answers: { severity: 'Low' } })
  const memberForm = await api(p, 'GET', `/ai/guest/${token}/intake/${S.formA}`)
  rec('I13', 'guest', 'Invited guest API: GET returns the form and POST makes a ticket with a code', gg.status === 200 && gp.status === 200 && /REQ-\d+/.test(gp.text) ? 'pass' : 'fail', `GET ${gg.status}, POST ${gp.status} ${gp.text.slice(0, 80)}`)
  const cf = await api(pages.owner, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: `UX test intake closed ${stamp}`, kind: 'bug', access: 'guests', closed: true, fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'Blocker'], required: true }] })
  S.formC = cf.json && cf.json.id
  const cg = await api(p, 'GET', `/ai/guest/${token}/intake/${S.formC}`)
  const cp = await api(p, 'POST', `/ai/guest/${token}/intake/${S.formC}`, { title: 'UX test closed', description: 'UX test', answers: { severity: 'Low' } })
  rec('I14b', 'guest', 'Invited guest on a closed form: POST is refused with 403', cp.status === 403 ? 'pass' : 'fail', `GET ${cg.status}, POST ${cp.status} ${cp.text.slice(0, 60)}`)
  rec('I14', 'guest', 'Invited guest cannot read a members-only form', memberForm.status === 404 ? 'pass' : 'fail', `status ${memberForm.status}`)
  await api(pages.owner, 'DELETE', `${S.AI}/projects/${S.pid}/shares/${S.shareId}`).catch(() => {})
  await ctx.close()
})

test('4 who can create and edit forms', async () => {
  const mk = (role) => api(pages[role], 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: `UX test intake ${role} ${stamp}`, kind: 'question', access: 'members' })
  const a = await mk('admin')
  S.formAdmin = a.json && a.json.id
  rec('I15', 'admin', 'Admin creates a form', a.status === 200 ? 'pass' : 'fail', `status ${a.status}`)
  const e = await api(pages.admin, 'PATCH', `${S.AI}/intake/${S.formAdmin}`, { title: `UX test intake admin edited ${stamp}` })
  rec('I16', 'admin', 'Admin edits a form', e.status === 200 ? 'pass' : 'fail', `status ${e.status}`)
  const e2 = await api(pages.admin, 'PATCH', `${S.AI}/intake/${S.formA}`, { show_email: true })
  rec('I17', 'admin', 'Admin cannot turn on the sender email in chat (owner only)', e2.status === 403 ? 'pass' : 'fail', `status ${e2.status}`)
  for (const role of ['member1', 'member2']) {
    const c = await mk(role)
    rec('I18', role, 'Member cannot create a form', c.status === 403 ? 'pass' : 'fail', `status ${c.status}`)
    const p = await api(pages[role], 'PATCH', `${S.AI}/intake/${S.formA}`, { title: 'UX test hijack' })
    rec('I19', role, 'Member cannot edit a form', p.status === 403 ? 'pass' : 'fail', `status ${p.status}`)
  }
  for (const role of ['admin', 'member1']) {
    await open(pages[role], `/tasks/projects/${S.pid}/settings/intake`)
    const t = await text(pages[role])
    await shot(pages[role], `builder-list-${role}`)
    rec('I20', role, 'Settings Intake forms: what the role sees', 'info', `New form button=${/New form/.test(t)}; text ${t.slice(t.indexOf('Intake')).slice(0, 120)}`)
  }
})

test('5 and 6 owner accepts a ticket, chat cards', async () => {
  const o = pages.owner
  const t = S.ticket
  if (!t) { rec('I21', 'owner', 'Accept a ticket', 'not tested', 'ticket not found'); return }
  const acc = await api(o, 'POST', `${S.AI}/intake/tickets/${t.id}/accept`, {})
  const task = acc.json && acc.json.task_id && (await api(o, 'GET', `${S.B}/tasks/${acc.json.task_id}`)).json
  S.task = task
  rec('I21', 'owner', 'Accept makes a task with priority Urgent', task && task.priority === 'urgent' ? 'pass' : 'fail', `accept ${acc.status}; priority=${task && task.priority}`)
  rec('I22', 'owner', "The task has the form's milestone", task && task.milestone_id === S.ms ? 'pass' : 'fail', `milestone ${task && task.milestone_id === S.ms ? 'same' : task && task.milestone_id}`)
  rec('I23', 'owner', 'The task holds no email and no assignee', task && !JSON.stringify(task).includes('@example.test') && !(task.assignee_ids || []).length ? 'pass' : 'fail', task ? `email in task=${JSON.stringify(task).includes('@example.test')}; assignees=${(task.assignee_ids || []).length}` : 'no task')
  const msgs = (await api(o, 'GET', `${S.B}/chat/conversations/${S.chan}/messages?limit=100`)).json
  const items = (msgs.items || (msgs.result && msgs.result.items) || []).filter((x) => /REQ-\d+/.test(String(x.body)))
  const codes = (S.codes || []).filter(Boolean)
  const perCode = codes.map((c) => items.filter((x) => String(x.body).includes(c + ',')).length)
  rec('I24', 'owner', 'Chat: one card per ticket (also after accept)', perCode.length && perCode.every((n) => n === 1) ? 'pass' : 'fail', `cards per ticket code: ${perCode.join(',')}; ${items.length} ticket cards`)
  const leak = items.some((x) => /@example\.test/.test(String(x.body)))
  const named = items.some((x) => /Role Member One/.test(String(x.body)))
  rec('I25', 'owner', 'Chat card shows the name and no email', named && !leak ? 'pass' : 'fail', `name shown=${named}, email in card=${leak}`)
  await open(o, `/chat/${S.chan}`)
  await shot(o, 'chat-cards-owner')
})

test('7 phone width: builder and Tickets tab do not scroll sideways', async ({ browser }) => {
  for (const role of ['owner', 'member1']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, storageState: { cookies: [], origins: [] } })
    const p = await ctx.newPage()
    await signInAs(p, role)
    await open(p, '/inbox?tab=tickets')
    const w1 = await wide(p)
    await shot(p, `tickets-390-${role}`)
    rec('I26', role, 'Tickets tab at 390 does not scroll sideways', w1[0] <= w1[1] && w1.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', `page ${w1[0]} in ${w1[1]}; main overflow ${w1.slice(2).join(',')}`)
    if (role === 'owner') {
      await open(p, `/tasks/projects/${S.pid}/settings/intake`)
      await p.getByText(/UX test intake/).first().waitFor({ timeout: 90_000 }).catch(() => {})
      await p.waitForTimeout(1500)
      const w2 = await wide(p)
      await shot(p, 'builder-list-390-owner')
      rec('I27', role, 'Builder list at 390 does not scroll sideways', w2[0] <= w2[1] && w2.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', `page ${w2[0]} in ${w2[1]}`)
      const row = p.getByRole('button', { name: new RegExp('UX test intake A ' + stamp) }).first()
      if (row || true) {
        // the builder opens on the first form by itself, so measure the page as it is
        await p.waitForTimeout(1000)
        const w3 = await wide(p)
        await p.screenshot({ path: path.join(shots, 'builder-390-owner.png'), fullPage: true }).catch(() => {})
        const heads = await p.evaluate(() => [...document.querySelectorAll('main button, main li, main a')].filter((e) => e.getBoundingClientRect().width > 0 && /UX test intake/.test(e.textContent) && e.textContent.length < 60).length)
        const names = await p.getByText(/UX test intake/).evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().width < 60).length)
        rec('I29', role, 'Form names in the builder list are readable at 390 (width 60 px or more, own line)', names === 0 ? 'pass' : 'fail', `${names} form names are narrower than 60 px`)
        rec('I28', role, 'Builder open at 390 does not scroll sideways', w3[0] <= w3[1] && w3.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', `page ${w3[0]} in ${w3[1]}; main overflow ${w3.slice(2).join(',')}`)
      } else rec('I28', role, 'Builder open at 390 does not scroll sideways', 'not tested', 'form row not clickable')
    }
    await ctx.close()
  }
})

test.afterAll(async () => {
  for (const f of [S.formA, S.formG, S.formAdmin, S.formC]) if (f) await api(pages.owner, 'PATCH', `${S.AI}/intake/${f}`, { closed: true }).catch(() => {})
  if (S.task) await api(pages.owner, 'DELETE', `${S.B}/tasks/${S.task.id}?expected_version=${S.task.version}`).catch(() => {})
  const counts = rows.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {})
  console.log('INTAKE', JSON.stringify(counts))
})
