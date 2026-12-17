// Walks the Roles test project as each role (owner, admin, member1, member2, guest) and records pass, fail or not tested.
// Accounts come from ~/circleai-data/test-accounts.json on the Pi through run.sh. Run: sh e2e/playwright/run.sh roles
// Results go to %TEMP%\circleai-pw\roles-results.json, pictures to %TEMP%\circleai-pw\roles. Makes only data named "Roles <stamp> ...".
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const stamp = new Date().toISOString().slice(5, 16).replace(/[T:]/g, '-')
const shots = path.join(tmp, 'roles')
const resultsFile = path.join(tmp, 'roles-results.json')
fs.mkdirSync(shots, { recursive: true })
// ROLES_KEEP=1 keeps the rows of an earlier run, so one test can be rerun with -g
const rows = process.env.ROLES_KEEP && fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, 'utf8')) : []
const rec = (id, role, check, status, note = '') => {
  const old = rows.findIndex((r) => r.id === id && r.role === role && r.check === check)
  if (old >= 0) rows.splice(old, 1)
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1))
}
const BASE = 'http://localhost:5275'
const ROLES = ['owner', 'admin', 'member1', 'member2', 'guest']
const pages = {}
const S = {}

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text: text.slice(0, 300) }
    }, [method, url, body])
    if ([429, 502, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  throw new Error(`${method} ${url} kept failing`)
}
const open = async (page, url) => {
  await page.goto(BASE + url, { timeout: 120_000 })
  await page.locator('main, [role=main]').first().waitFor({ timeout: 60_000 }).catch(() => {})
  await page.waitForTimeout(3500)
}
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png'), fullPage: false }).catch(() => {})
const mainText = (page) => page.evaluate(() => (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' '))
const poll = async (fn, ms = 20_000) => {
  const end = Date.now() + ms
  for (;;) {
    const v = await fn()
    if (v || Date.now() > end) return v
    await new Promise((r) => setTimeout(r, 1500))
  }
}
const mine = (page, kind, pred) => api(page, 'GET', `${S.B}/notifications`).then((r) => ((r.json && r.json.items) || []).filter((n) => n.kind === kind && pred(n)))

test.beforeAll(async ({ browser }) => {
  for (const role of ROLES) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  const wsList = (await api(o, 'GET', '/api/v1/workspaces')).json
  S.ws = wsList[0].id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  S.m = {}
  for (const x of mem) S.m[x.email] = x
  const who = { owner: 'maya@example.test', admin: 'circleai.admin@example.test', member1: 'circleai.member1@example.test', member2: 'circleai.member2@example.test', guest: 'circleai.guest@example.test' }
  S.u = {}
  for (const [k, e] of Object.entries(who)) S.u[k] = { id: S.m[e].user_id, name: S.m[e].display_name, mid: S.m[e].id }
  const proj = []
  for (let cur = '', i = 0; i < 20; i++) {
    const r = (await api(o, 'GET', `${S.B}/projects?limit=100${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json
    proj.push(...r.items)
    if (!r.next_cursor) break
    cur = r.next_cursor
  }
  S.pid = proj.find((p) => p.name === 'Roles test 2026-12-17').id
  S.other = proj.find((p) => p.id !== S.pid && !p.private).id
  S.status = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json.items[0].id
  const cj = (await api(o, 'GET', `${S.B}/chat/conversations`)).json
  const ch = cj.result || cj.items || cj
  S.guestChannel = (ch.items || ch).find((c) => c.name === 'roles-test-guest').id
})

test('Home of the project, as each role', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    await open(p, `/projects/${S.pid}/home`)
    const url = new URL(p.url()).pathname
    const heads = await p.evaluate(() => [...document.querySelectorAll('h1, h2, h3')].map((h) => h.textContent.trim()).slice(0, 12))
    await shot(p, `home-${role}`)
    const opened = url.includes('/home')
    rec('R01', role, 'Opens project Home', role === 'guest' ? (opened ? 'fail' : 'pass') : opened ? 'pass' : 'fail', `landed on ${url.replace(/[0-9a-f-]{20,}/g, '<id>')}; sections: ${heads.join(', ') || 'none'}`)
  }
})

test('work: create, assign, subtask, comment with @mention', async () => {
  const admin = pages.admin
  const t = await api(admin, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.status, title: `Roles ${stamp} task A`, assignee_ids: [S.u.member1.id] })
  expect(t.status).toBe(201)
  S.task = t.json
  rec('R02', 'admin', 'Create a task and assign it to another role (API, same call the row makes)', 'pass', `task ${t.json.number}`)
  const n1 = await poll(async () => (await mine(pages.member1, 'task_assigned', (n) => n.task_id === S.task.id))[0])
  rec('R03', 'member1', 'Assignee gets a task_assigned notice', n1 ? 'pass' : 'fail', n1 ? `task_title=${n1.task_title || 'missing'}` : 'none arrived')
  const sub = await api(pages.member1, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.status, title: `Roles ${stamp} subtask A1`, parent_task_id: S.task.id, assignee_ids: [S.u.member2.id] })
  S.sub = sub.json
  rec('R04', 'member1', 'Create a sub-task and assign it to member2', sub.status === 201 ? 'pass' : 'fail', `status ${sub.status}`)
  const n2 = await poll(async () => (await mine(pages.member2, 'task_assigned', (n) => n.task_id === S.sub.id))[0])
  rec('R05', 'member2', 'Sub-task assignee gets a task_assigned notice', n2 ? 'pass' : 'fail', n2 ? `task_title=${n2.task_title || 'missing'}` : 'none arrived')

  // comment through the comment box with the @ picker, as admin, mentioning member2
  await open(admin, `/work/${S.pid}/${S.task.id}`)
  const box = admin.locator('#comment-box')
  await box.click()
  await box.pressSequentially(`ping @Role`, { delay: 40 })
  const pick = admin.getByRole('listbox', { name: 'Mention' })
  const shown = await pick.isVisible({ timeout: 8000 }).catch(() => false)
  if (shown) await pick.getByRole('option', { name: /Member Two/ }).click()
  await box.pressSequentially(` please check`, { delay: 20 })
  await shot(admin, 'comment-with-mention')
  const sent1 = admin.waitForResponse((r) => r.url().includes('/comments') && r.request().method() === 'POST', { timeout: 20000 }).catch(() => null)
  await admin.getByRole('button', { name: 'Comment', exact: true }).click()
  const resp1 = await sent1
  await admin.waitForTimeout(3000)
  const cs = (await api(admin, 'GET', `${S.B}/tasks/${S.task.id}/comments`)).json
  const mentioned = JSON.stringify(cs).includes(S.u.member2.id)
  const mentionNode = JSON.stringify(cs).includes('"mention"')
  rec('R06', 'admin', 'Comment box @ picker saves a real mention node, on a task owned by someone else', shown && mentionNode ? 'pass' : 'fail', `picker shown=${shown}, POST status=${resp1 ? resp1.status() : 'none'}, mention node=${mentionNode}, id in body=${mentioned}`)
  const c2 = await poll(async () => (await mine(pages.member2, 'comment_mentioned', (n) => n.task_id === S.task.id))[0])
  rec('R07', 'member2', 'Mentioned person gets comment_mentioned with task title and quote (finding 229, 235)', c2 ? (c2.task_title && c2.comment_excerpt ? 'pass' : 'fail') : 'fail', c2 ? `task_title=${c2.task_title || 'missing'}; excerpt=${c2.comment_excerpt ? 'yes' : 'missing'}` : 'none arrived')
  const c1 = await poll(async () => (await mine(pages.member1, 'task_commented', (n) => n.task_id === S.task.id))[0], 12_000)
  rec('R08', 'member1', 'Task assignee (not typed) gets a comment notice (finding 230)', c1 ? 'pass' : 'fail', c1 ? 'yes' : 'none arrived')
  const own = await mine(admin, 'comment_mentioned', (n) => n.task_id === S.task.id)
  const own2 = await mine(admin, 'task_commented', (n) => n.task_id === S.task.id)
  rec('R09', 'admin', 'Author gets nothing from own comment', own.length + own2.length === 0 ? 'pass' : 'fail', `${own.length + own2.length} rows`)

  // member1 comments on own task and mentions member2: no task_commented row is needed, so this path avoids the R06 fault
  await open(pages.member1, `/work/${S.pid}/${S.task.id}`)
  const bm = pages.member1.locator('#comment-box')
  await bm.click()
  await bm.pressSequentially('ping @Role', { delay: 40 })
  const pkm = pages.member1.getByRole('listbox', { name: 'Mention' })
  const shm = await pkm.isVisible({ timeout: 8000 }).catch(() => false)
  if (shm) await pkm.getByRole('option', { name: /Member Two/ }).click()
  await bm.pressSequentially(' please check', { delay: 20 })
  await pages.member1.getByRole('button', { name: 'Comment', exact: true }).click()
  await pages.member1.waitForTimeout(3000)
  const c2b = await poll(async () => (await mine(pages.member2, 'comment_mentioned', (n) => n.task_id === S.task.id))[0])
  rec('R06b', 'member1', 'Assignee comments @member2 on own task: member2 gets comment_mentioned with task title and quote', c2b ? (c2b.task_title && c2b.comment_excerpt ? 'pass' : 'fail') : 'fail', c2b ? `task_title=${c2b.task_title || 'missing'}; excerpt=${c2b.comment_excerpt ? 'yes' : 'missing'}` : 'none arrived')

  // member1 (lead) comments on the task and mentions the owner of nothing: mention admin by API-free UI path
  await open(pages.member1, `/work/${S.pid}/${S.task.id}`)
  const b1 = pages.member1.locator('#comment-box')
  await b1.click()
  await b1.pressSequentially('thanks @Role', { delay: 40 })
  const pk1 = pages.member1.getByRole('listbox', { name: 'Mention' })
  const sh1 = await pk1.isVisible({ timeout: 8000 }).catch(() => false)
  if (sh1) await pk1.getByRole('option', { name: /Admin/ }).click()
  await pages.member1.getByRole('button', { name: 'Comment', exact: true }).click()
  await pages.member1.waitForTimeout(3000)
  const a1 = await poll(async () => (await mine(pages.admin, 'comment_mentioned', (n) => n.task_id === S.task.id))[0])
  rec('R10', 'admin', 'Mention by a project lead reaches an admin', a1 ? 'pass' : 'fail', a1 ? `picker=${sh1}` : `picker=${sh1}, none arrived`)
})

test('docs: create a doc with @mention', async () => {
  const m1 = pages.member1
  const created = await api(m1, 'POST', `${S.B}/pages`, { kind: 'page', title: `Roles ${stamp} doc` })
  S.doc = created.json
  rec('R11', 'member1', 'Create a doc', created.status === 201 ? 'pass' : 'fail', `status ${created.status}`)
  await open(m1, `/docs/${S.doc.id}`)
  const ed = m1.locator('.bn-editor, [contenteditable=true]').last()
  await ed.click().catch(() => {})
  await m1.keyboard.type('Notes for ', { delay: 30 })
  await m1.keyboard.type('@Role', { delay: 60 })
  await m1.waitForTimeout(2000)
  await shot(m1, 'doc-mention-menu')
  const menu = m1.getByText('Role Member Two').last()
  const menuShown = await m1.locator('.bn-suggestion-menu, [role=listbox]').first().isVisible().catch(() => false)
  let ui = false
  if (menuShown) { await menu.click().catch(() => {}); ui = true }
  await m1.keyboard.type(' to review')
  await m1.waitForTimeout(4000)
  let page2 = (await api(m1, 'GET', `${S.B}/pages/${S.doc.id}`)).json
  let has = JSON.stringify(page2).includes(S.u.member2.id)
  if (!has) {
    // not driven by the picker: write the mention node with the API so delivery can still be judged
    const patch = await api(m1, 'PATCH', `${S.B}/pages/${S.doc.id}`, { expected_version: page2.version, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Notes for ', styles: {} }, { type: 'mention', props: { userId: S.u.member2.id, name: S.u.member2.name } }, { type: 'text', text: ' to review', styles: {} }] }] })
    S.docByApi = true
    rec('R12', 'member1', 'Doc editor @ picker saves a mention', 'fail', `picker shown=${menuShown}; fell back to API write (status ${patch.status})`)
  } else rec('R12', 'member1', 'Doc editor @ picker saves a mention', 'pass', `picker used=${ui}`)
  const pm = await poll(async () => (await mine(pages.member2, 'page_mentioned', (n) => n.page_id === S.doc.id))[0])
  rec('R13', 'member2', 'Doc mention reaches the mentioned person', pm ? 'pass' : 'fail', pm ? 'page_mentioned arrived' : 'none arrived')
  const ownerN = await mine(pages.member1, 'page_mentioned', (n) => n.page_id === S.doc.id)
  rec('R14', 'member1', 'Doc author gets nothing from own doc', ownerN.length === 0 ? 'pass' : 'fail', `${ownerN.length} rows`)
  const m3 = await mine(pages.admin, 'page_mentioned', (n) => n.page_id === S.doc.id)
  rec('R15', 'admin', 'Doc mention does not leak to a person not named', m3.length === 0 ? 'pass' : 'fail', `${m3.length} rows`)
  // finding 234: a second mention of another person on the same page inside 10 minutes
  const v2 = (await api(m1, 'GET', `${S.B}/pages/${S.doc.id}`)).json
  const edit = await api(m1, 'PATCH', `${S.B}/pages/${S.doc.id}`, { expected_version: v2.version, content: [{ type: 'paragraph', content: [{ type: 'mention', props: { userId: S.u.member2.id, name: S.u.member2.name } }, { type: 'text', text: ' and ', styles: {} }, { type: 'mention', props: { userId: S.u.admin.id, name: S.u.admin.name } }] }] })
  const second = await poll(async () => (await mine(pages.admin, 'page_mentioned', (n) => n.page_id === S.doc.id))[0], 15_000)
  rec('R16', 'admin', 'Second mention on the same doc inside 10 minutes is delivered (finding 234)', second ? 'pass' : 'fail', `edit status ${edit.status}; ${second ? 'arrived' : 'none arrived'}`)
})

test('chat: channel, DM and thread reply with @mention', async () => {
  const admin = pages.admin
  const chan = await api(admin, 'POST', `${S.B}/chat/conversations`, { name: `roles-team-${stamp}`, kind: 'public', member_ids: [S.u.member1.id, S.u.member2.id] })
  S.chan = chan.json.result
  rec('R17', 'admin', 'Create a public channel with 2 members', chan.status === 200 || chan.status === 201 ? 'pass' : 'fail', `status ${chan.status}`)
  await open(admin, `/chat/${S.chan.id}`)
  const comp = admin.locator('[contenteditable=true], textarea').last()
  await comp.click()
  await admin.waitForTimeout(3000)
  await admin.keyboard.type('hi @', { delay: 120 })
  await admin.waitForTimeout(1500)
  const pk = admin.getByText('@Role Member One').first()
  const shown = await pk.isVisible({ timeout: 8000 }).catch(() => false)
  if (shown) await pk.click()
  await admin.keyboard.type(' please read')
  await shot(admin, 'chat-channel-mention')
  await admin.keyboard.press('Enter')
  await admin.waitForTimeout(3000)
  const msgs = (await api(admin, 'GET', `${S.B}/chat/conversations/${S.chan.id}/messages`)).json
  const sent = JSON.stringify(msgs).includes(`<@${S.u.member1.id}>`)
  rec('R18', 'admin', 'Chat composer @ picker writes a real mention', shown && sent ? 'pass' : 'fail', `picker shown=${shown}, <@id> in body=${sent}`)
  const cm = await poll(async () => (await mine(pages.member1, 'chat_mentioned', (n) => n.chat_conversation_id === S.chan.id))[0])
  rec('R19', 'member1', 'Channel mention reaches the mentioned person', cm ? 'pass' : 'fail', cm ? 'chat_mentioned arrived' : 'none arrived')
  const selfN = await mine(admin, 'chat_mentioned', (n) => n.chat_conversation_id === S.chan.id)
  rec('R20', 'admin', 'Author gets nothing from own channel message', selfN.length === 0 ? 'pass' : 'fail', `${selfN.length} rows`)
  const other = await mine(pages.member2, 'chat_mentioned', (n) => n.chat_conversation_id === S.chan.id)
  rec('R21', 'member2', 'Channel mention does not reach a person not named', other.length === 0 ? 'pass' : 'fail', `${other.length} rows`)

  // DM from member1 to member2 with a mention, by API with the <@id> form the composer writes
  const dm = await api(pages.member1, 'POST', `${S.B}/chat/dms`, { user_ids: [S.u.member2.id] })
  S.dm = dm.json.result || dm.json
  const dmSend = await api(pages.member1, 'POST', `${S.B}/chat/conversations/${S.dm.id}/messages`, { body: `<@${S.u.member2.id}> dm check ${stamp}`, nonce: `dm-${stamp}-${Date.now()}`.slice(0, 60) })
  const dn = await poll(async () => (await mine(pages.member2, 'chat_mentioned', (n) => n.chat_conversation_id === S.dm.id))[0])
  rec('R22', 'member2', 'DM mention writes an inbox row (finding 232)', dn ? 'pass' : 'fail', `dm status ${dm.status}/${dmSend.status}; ${dn ? 'arrived' : 'none arrived'}`)

  // thread reply by member2 under the admin message, mentioning member1, who is in the channel
  const findRoot = async () => { const m = (await api(admin, 'GET', `${S.B}/chat/conversations/${S.chan.id}/messages`)).json; return ((m.result && (m.result.items || m.result)) || m.items || []).find((x) => String(x.body).includes(S.u.member1.id)) }
  const root = await poll(findRoot, 15_000)
  if (!root) { rec('R23', 'member2', 'Thread reply mention reaches a member', 'not tested', 'root message not found'); return }
  const rep = await api(pages.member2, 'POST', `${S.B}/chat/conversations/${S.chan.id}/messages`, { body: `<@${S.u.admin.id}> thread reply ${stamp}`, thread_root_id: root.id, nonce: `th-${stamp}-${Date.now()}`.slice(0, 60) })
  const tn = await poll(async () => (await mine(pages.admin, 'chat_mentioned', (n) => n.chat_conversation_id === S.chan.id))[0])
  rec('R23', 'admin', 'Thread reply mention reaches the person named (finding 232)', tn ? 'pass' : 'fail', `reply status ${rep.status}; ${tn ? 'arrived' : 'none arrived'}`)
})

test('inbox, My tasks and the Assigned tab', async () => {
  for (const [role, title] of [['member1', `Roles ${stamp} task A`], ['member2', `Roles ${stamp} subtask A1`]]) {
    const p = pages[role]
    await open(p, '/tasks?view=mine')
    const t = await mainText(p)
    await shot(p, `mytasks-${role}`)
    rec('R24', role, 'My tasks lists the assigned task', t.includes(title) ? 'pass' : 'fail', t.includes(title) ? 'listed' : 'title not in My tasks')
    await open(p, '/inbox?tab=assigned')
    const tabs = await p.getByRole('tab').allInnerTexts()
    const a = await mainText(p)
    await shot(p, `inbox-assigned-${role}`)
    rec('R25', role, 'Inbox has tabs To decide, Assigned, Mentions, Applied by AI', ['To decide', 'Assigned', 'Mentions', 'Applied by AI'].every((x) => tabs.some((y) => y.includes(x))) ? 'pass' : 'fail', `tabs: ${tabs.join(', ')}`)
    rec('R26', role, 'Assigned tab shows the task with its title', a.includes(title) ? 'pass' : 'fail', a.includes(title) ? 'listed' : `not listed; text: ${a.slice(0, 120)}`)
  }
  for (const [role, quote] of [['member2', 'please check'], ['admin', 'thanks']]) {
    const p = pages[role]
    await open(p, '/inbox?tab=mentions')
    const a = await mainText(p)
    await shot(p, `inbox-mentions-${role}`)
    rec('R27', role, 'Mentions tab shows task title and the quote (finding 235)', a.includes(`task A`) && a.includes(quote) ? 'pass' : 'fail', a.slice(0, 160))
  }
  const own = pages.admin
  await open(own, '/inbox?tab=assigned')
  rec('R28', 'admin', 'Assigned tab is empty for a person with nothing assigned', !(await mainText(own)).includes(`task A`) ? 'pass' : 'fail', 'checked')
})

test('project panel: Value, Why and who may change them', async () => {
  for (const role of ROLES) {
    const p = pages[role]
    const per = await api(p, 'GET', `${S.AI}/portfolio?period=2026-Q4`)
    const row = per.json && (per.json.projects || []).find((x) => x.id === S.pid)
    const can = row ? row.can_value : undefined
    const put = await api(p, 'PATCH', `${S.AI}/projects/${S.pid}/value`, { why: `Roles ${stamp} why from ${role}` })
    const expectOk = ['owner', 'admin', 'member1'].includes(role)
    rec('R29', role, `Value and Why: change is ${expectOk ? 'allowed' : 'refused'} (API ${expectOk ? '200' : '403/404'})`, expectOk ? (put.status === 200 ? 'pass' : 'fail') : [403, 404].includes(put.status) ? 'pass' : 'fail', `portfolio ${per.status}, can_value=${can}, PATCH ${put.status}`)
    if (role !== 'guest') {
      await open(p, '/projects')
      const link = p.getByText('Roles test 2026-12-17').first()
      if (await link.isVisible().catch(() => false)) {
        await link.click()
        await p.waitForTimeout(2500)
        const side = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
        await shot(p, `project-panel-${role}`)
        const hasValue = /Value|Why/.test(side.split('Roles test 2026-12-17').slice(1).join(' '))
        rec('R30', role, `Project panel shows Value and Why controls only to ${expectOk ? 'this role' : 'others'}`, expectOk === hasValue || (!expectOk && !hasValue) ? 'pass' : 'fail', `value text visible=${hasValue}`)
      } else rec('R30', role, 'Project panel opens', 'not tested', 'project row not found in list')
    } else rec('R30', role, 'Project panel opens', 'not tested', 'guest has no Projects page (see R01)')
  }
})

test('permissions that must be denied, UI hiding and API status', async () => {
  // UI: settings pages per role
  for (const role of ROLES) {
    const p = pages[role]
    await open(p, '/settings/general')
    const t = await mainText(p)
    const where = new URL(p.url()).pathname
    await shot(p, `settings-${role}`)
    const nav = await p.evaluate(() => [...document.querySelectorAll('a[href^="/settings"]')].map((a) => a.textContent.trim()).filter(Boolean).slice(0, 25))
    rec('R31', role, 'Settings: what the role sees', 'info', `at ${where}; links: ${nav.join(', ') || 'none'}; text: ${t.slice(0, 100)}`)
  }
  const ws = (await api(pages.owner, 'GET', `${S.B}`)).json
  const denied = async (id, role, label, method, url, body, okStatuses = [403, 404]) => {
    const r = await api(pages[role], method, url, body)
    rec(id, role, label, okStatuses.includes(r.status) ? 'pass' : 'fail', `${method} -> ${r.status} ${r.status < 300 ? r.text.slice(0, 100) : ''}`)
    return r
  }
  for (const role of ['member1', 'member2', 'guest']) {
    await denied('R32', role, 'Cannot rename the workspace', 'PATCH', S.B, { name: ws.name, expected_version: ws.version })
    const inv = await denied('R33', role, 'Cannot invite people', 'POST', `${S.B}/invitations`, { email: 'circleai.denied@example.test', role: 'member', delivery: 'manual' })
    if (inv.status < 300 && inv.json && inv.json.invitation) await api(pages.owner, 'DELETE', `${S.B}/invitations/${inv.json.invitation.id}`)
    await denied('R34', role, 'Cannot read the workspace audit log', 'GET', `${S.B}/audit`)
    await denied('R35', role, 'Cannot change a member role', 'PATCH', `${S.B}/members/${S.u.member2.mid}`, { role: 'member', expected_version: 0 })
  }
  for (const role of ['admin', 'member1', 'member2']) {
    const r = await api(pages[role], 'GET', `${S.B}/tasks?project_id=${S.other}&limit=1`)
    rec('R36', role, 'Can read another open project (workspace-wide)', r.status === 200 ? 'pass' : 'fail', `status ${r.status}`)
  }
  for (const [label, method, url, body] of [
    ['Guest cannot list projects', 'GET', `${S.B}/projects`],
    ['Guest cannot read the Roles test project Home', 'GET', `${S.AI}/projects/${S.pid}/home`],
    ['Guest cannot read another project Home', 'GET', `${S.AI}/projects/${S.other}/home`],
    ['Guest cannot read the task in the project', 'GET', `${S.B}/tasks/${S.task.id}`],
    ['Guest cannot comment on the task', 'POST', `${S.B}/tasks/${S.task.id}/comments`, { body: 'guest probe' }],
    ['Guest has no inbox', 'GET', `${S.AI}/inbox`],
    ['Guest cannot read the doc', 'GET', `${S.B}/pages/${S.doc.id}`],
  ]) await denied('R37', 'guest', label, method, url, body)
  const gm = await api(pages.guest, 'GET', `${S.B}/members`)
  const gmItems = (gm.json && gm.json.items) || []
  const leak = gmItems.filter((m) => m.email && m.user_id !== S.u.guest.id)
  rec('R37', 'guest', 'Guest sees only itself and people in shared chats, other emails blank (members list)', [403, 404].includes(gm.status) || (gm.status === 200 && leak.length === 0) ? 'pass' : 'fail', `status ${gm.status}; ${gmItems.length} rows; other people with email PRESENT: ${leak.length}`)
  const gc = await api(pages.guest, 'GET', `${S.B}/chat/conversations/${S.guestChannel}/messages`)
  rec('R38', 'guest', 'Guest can read only the private channel they joined', gc.status === 200 ? 'pass' : 'fail', `status ${gc.status}`)
  const pub = await api(pages.guest, 'GET', `${S.B}/chat/conversations/${S.chan.id}/messages`)
  rec('R39', 'guest', 'Guest cannot read a public channel they did not join', [403, 404].includes(pub.status) ? 'pass' : 'fail', `status ${pub.status}`)
  const mem = await api(pages.member2, 'PATCH', `${S.AI}/projects/${S.pid}/value`, { lead_id: S.u.member2.id })
  rec('R40', 'member2', 'A plain member cannot name the project lead', [403, 404].includes(mem.status) ? 'pass' : 'fail', `status ${mem.status}`)
  const lead = await api(pages.member1, 'PATCH', `${S.AI}/projects/${S.pid}/value`, { lead_id: S.u.member2.id })
  rec('R41', 'member1', 'The project lead cannot hand the lead to someone else (owners and admins only name the lead)', [403, 404].includes(lead.status) ? 'pass' : 'fail', `status ${lead.status}`)
  if (lead.status === 200) await api(pages.owner, 'PATCH', `${S.AI}/projects/${S.pid}/value`, { lead_id: S.u.member1.id })
})

test('guest: what the pages show', async () => {
  const g = pages.guest
  for (const url of ['/inbox', '/tasks?view=mine', '/docs', '/settings', `/projects/${S.pid}/work`]) {
    await open(g, url)
    const body = (await mainText(g)).replace(/^.*?Direct messages/, '').slice(0, 160)
    rec('R42', 'guest', `Guest opens ${url.replace(S.pid, '<id>')}`, new URL(g.url()).pathname.startsWith('/chat/') ? 'pass' : 'fail', `landed on ${new URL(g.url()).pathname.replace(/[0-9a-f-]{20,}/g, '<id>')}; text: ${body}`)
    await shot(g, 'guest-' + url.replace(/\W+/g, '_'))
  }
  await shot(g, 'guest-chat')
  const side = await g.evaluate(() => [...document.querySelectorAll('nav a, aside a')].map((a) => a.textContent.trim()).filter(Boolean).slice(0, 15))
  rec('R43', 'guest', 'Guest sidebar lists only chat items', side.every((x) => !/Projects|Objectives|Insights|Docs|Views/.test(x)) ? 'pass' : 'fail', `links: ${side.join(', ')}`)
})

test.afterAll(async () => {
  // delete only what this run made
  try {
    for (const t of [S.sub, S.task]) if (t) await api(pages.owner, 'DELETE', `${S.B}/tasks/${t.id}?expected_version=${t.version}`).catch(() => {})
  } catch {}
  const counts = rows.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {})
  console.log('ROLES', JSON.stringify(counts))
  expect.soft(rows.filter((r) => r.status === 'fail').length, rows.filter((r) => r.status === 'fail').map((r) => `${r.id} ${r.role} ${r.check}`).join('\n')).toBe(0)
})
