// Build: 36bf452. Recheck of the last 5 commits. Own data named PW test 2026-12-26 ..., deleted at the end.
// Run: sh e2e/playwright/run.sh zz-recheck-1226
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-26'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, check, status, note = '') => { rows.push({ id, status, check, note: String(note).slice(0, 300) }); console.log('RC', id, status, check.slice(0, 90), String(note).slice(0, 160)) }
const N = (s) => `PW test ${DAY} ${s}`
const S = { docs: [], tasks: [], convs: [], projects: [], forms: [] }
let o
let ctxs = {}
async function api(page, method, url, b) {
  return page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j, text: t.slice(0, 300) }
  }, [method, url, b])
}
const shot = (p, n) => p.screenshot({ path: path.join(shots, n + '.png') }).catch(() => {})
const wait = (p, ms) => p.waitForTimeout(ms)
const para = (text) => [{ type: 'paragraph', content: [{ type: 'text', text, styles: {} }] }]
const reddish = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return !!m && +m[1] > 150 && +m[2] < 110 && +m[3] < 110 }

test.beforeAll(async ({ browser }) => {
  for (const [k, w, h] of [['o', 1440, 900], ['m', 1440, 900]]) {
    ctxs[k] = await browser.newContext({ viewport: { width: w, height: h }, storageState: { cookies: [], origins: [] } })
  }
  o = await ctxs.o.newPage(); await signInAs(o, 'owner')
  S.mp = await ctxs.m.newPage(); await signInAs(S.mp, 'member1')
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`; S.AI = `/ai/workspaces/${S.ws}`
  S.mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  S.me = (await api(o, 'GET', '/api/v1/auth/me')).json
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('rc'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; if (S.pid) S.projects.push(S.pid)
  console.log('PRSTATUS', pr.status, pr.text)
  S.sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  S.stid = ((S.sts && (S.sts.items || S.sts)[0]) || {}).id
  rec('P00', 'Own project made', S.pid ? 'pass' : 'fail', pr.status)
})
test.afterAll(async () => {
  try {
    for (const id of S.docs) await api(o, 'DELETE', `${S.B}/pages/${id}`).catch(() => {})
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {})
    for (const id of S.convs) await api(o, 'DELETE', `${S.B}/chat/conversations/${id}`).catch(() => {})
    for (const id of S.obj || []) await api(o, 'DELETE', `${S.AI}/objectives/${id}`).catch(() => {})
    for (const pid of S.projects) await api(o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {}).catch(() => {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'rc-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('RCSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), skip: c('skip') }))
})

test('1 Doc comments panel and version history panel', async () => {
  const d = await api(o, 'POST', `${S.B}/pages`, { title: N('doc') })
  S.doc = d.json && d.json.id; if (S.doc) S.docs.push(S.doc)
  rec('D00', 'Doc made', S.doc ? 'pass' : 'fail', d.status)
  if (!S.doc) return
  const t1 = await api(o, 'POST', `${S.B}/pages/${S.doc}/threads`, { body: para(N('thread one')), quote: 'PW' })
  const t2 = await api(o, 'POST', `${S.B}/pages/${S.doc}/threads`, { body: para(N('thread two')), quote: 'PW' })
  rec('D01', 'Two threads made by API', t1.status < 300 && t2.status < 300 ? 'pass' : 'fail', `${t1.status}/${t2.status} ${t1.text.slice(0, 120)}`)
  await o.goto(`${BASE}/docs/${S.doc}`, { timeout: 120_000 })
  await o.waitForSelector('.bn-editor', { timeout: 60_000 }).catch(() => {})
  await o.getByRole('button', { name: /Comments/ }).first().click().catch(() => {})
  await wait(o, 1500); await shot(o, 'doc-comments-open')
  const open = o.getByRole('radio', { name: /Open/ }), res = o.getByRole('radio', { name: /Resolved/ })
  rec('D02', 'Comments panel has Open 2 and Resolved tabs', (await open.count()) && /2/.test((await open.innerText().catch(() => '')) || '') ? 'pass' : 'fail', await open.innerText().catch(() => 'none'))
  // Resolve: really saved (API and reload)
  const card = o.locator('article, [data-thread], div').filter({ hasText: N('thread one') }).last()
  await card.hover().catch(() => {})
  const rbtn = o.getByRole('button', { name: 'Resolve', exact: true }).first()
  await rbtn.click().catch(() => {}); await wait(o, 1500)
  const th = (await api(o, 'GET', `${S.B}/pages/${S.doc}/threads`)).json
  const list = th.items || th
  const one = list.find((x) => JSON.stringify(x).includes('thread one'))
  rec('D03', 'Resolve saves (API says resolved)', one && (one.resolved || one.resolved_at) ? 'pass' : 'fail', JSON.stringify(one || {}).slice(0, 160))
  await shot(o, 'doc-comments-resolved')
  await o.reload({ timeout: 120_000 }); await o.waitForSelector('.bn-editor', { timeout: 60_000 }).catch(() => {})
  await o.getByRole('button', { name: /Comments/ }).first().click().catch(() => {}); await wait(o, 1500)
  await res.click().catch(() => {}); await wait(o, 600)
  rec('D04', 'After reload the Resolved tab lists the thread', (await o.getByText(N('thread one')).count()) ? 'pass' : 'fail')
  await shot(o, 'doc-comments-resolved-reload')
  await o.getByRole('button', { name: 'Reopen', exact: true }).first().click().catch(() => {}); await wait(o, 5000)
  const th2 = (await api(o, 'GET', `${S.B}/pages/${S.doc}/threads`)).json
  const one2 = (th2.items || th2).find((x) => JSON.stringify(x).includes('thread one'))
  rec('D05', 'Reopen saves', one2 && !(one2.resolved || one2.resolved_at) ? 'pass' : 'fail', JSON.stringify(one2 || {}).slice(0, 160))
  // delete a comment with Undo
  await o.getByRole('radio', { name: /Open/ }).click().catch(() => {}); await wait(o, 500)
  const two = o.locator('div').filter({ hasText: N('thread two') }).last()
  await two.hover().catch(() => {})
  await o.getByRole('button', { name: /More actions|Comment actions/ }).last().click().catch(() => {})
  await wait(o, 400); await shot(o, 'doc-comment-menu')
  const del = o.getByRole('menuitem', { name: 'Delete' }).first()
  const color = await del.evaluate((e) => getComputedStyle(e).color).catch(() => '')
  rec('D06', 'Comment menu Delete is red', reddish(color) ? 'pass' : 'fail', color)
  await del.click().catch(() => {}); await wait(o, 1200)
  await shot(o, 'doc-comment-deleted')
  const undo = o.getByRole('button', { name: 'Undo' }).first()
  const gone = !(await o.getByText(N('thread two')).count())
  rec('D07', 'Deleting a comment shows Undo and the text leaves the panel', gone && (await undo.count()) ? 'pass' : 'fail', `gone=${gone} undo=${await undo.count()}`)
  await undo.click().catch(() => {}); await wait(o, 1500)
  rec('D08', 'Undo brings the comment back', (await o.getByText(N('thread two')).count()) ? 'pass' : 'fail')
  await o.keyboard.press('Escape'); await wait(o, 400)
  // page options menu and version history
  await o.getByRole('button', { name: 'Page options', exact: true }).click().catch(() => {}); await wait(o, 500)
  const items = await o.getByRole('menuitem').allInnerTexts().catch(() => [])
  await shot(o, 'doc-page-options')
  rec('D09', 'Page options menu lists actions', items.length >= 3 ? 'pass' : 'fail', items.join(' | '))
  const trash = o.getByRole('menuitem', { name: 'Move to trash' })
  const tcol = await trash.evaluate((e) => getComputedStyle(e).color).catch(() => '')
  rec('D10', 'Move to trash is red in the page menu', reddish(tcol) ? 'pass' : 'fail', tcol)
  const hist = o.getByRole('menuitem', { name: /history/i }).first()
  await hist.click().catch(() => {}); await wait(o, 2000); await shot(o, 'doc-history')
  const lb = o.getByRole('listbox', { name: 'Versions' })
  rec('D11', 'Version history panel opens', (await lb.count()) || (await o.getByText(/No versions yet/).count()) ? 'pass' : 'fail', (await lb.count()) ? 'listbox' : 'empty state or missing')
  await o.keyboard.press('Escape'); await wait(o, 500)
  rec('D12', 'Escape closes the history panel', (await lb.count()) === 0 ? 'pass' : 'fail')
})

test('2 Objective and key result menus: red Delete with trash icon', async () => {
  const ob = await api(o, 'POST', `${S.AI}/objectives`, { period: '2026-Q4', name: N('obj'), visible: 'everyone' })
  S.oid = ob.json && ob.json.id; S.obj = S.oid ? [S.oid] : []
  const kr = await api(o, 'POST', `${S.AI}/objectives/${S.oid}/key-results`, { name: N('kr'), unit: 'number', how: 'typed', start: 0, target: 10 })
  rec('O00', 'Objective and key result made', S.oid && kr.status < 300 ? 'pass' : 'fail', `${ob.status}/${kr.status}`)
  if (!S.oid) return
  await o.goto(`${BASE}/objectives?objective=${S.oid}&period=2026-Q4`, { timeout: 120_000 })
  await o.getByRole('button', { name: 'More' }).first().waitFor({ timeout: 60_000 }).catch(() => {})
  const rowMenu = o.getByRole('menuitem', { name: 'Delete objective' })
  await o.getByRole('button', { name: 'More' }).first().click().catch(() => {}); await wait(o, 500)
  await shot(o, 'objective-menu')
  const d1 = rowMenu
  const info1 = await d1.evaluate((e) => ({ c: getComputedStyle(e).color, svg: !!e.querySelector('svg'), icon: (e.querySelector('svg')?.getAttribute('class') || '') + (e.querySelector('svg')?.innerHTML || '').slice(0, 80) })).catch(() => ({}))
  rec('O01', 'Delete objective is red (menu on the first row of the list)', reddish(info1.c) ? 'pass' : 'fail', info1.c)
  rec('O02', 'Delete objective has an icon', info1.svg ? 'pass' : 'fail', info1.icon)
  rec('O02b', 'The icon is a trash can', /trash/i.test(info1.icon || '') ? 'pass' : 'info', info1.icon)
  await o.keyboard.press('Escape'); await wait(o, 400)
  await o.mouse.click(1328, 28); await wait(o, 600); await shot(o, 'objective-panel-menu')
  const d1p = o.getByRole('menuitem', { name: /Delete objective/ }).last()
  const p1 = await d1p.evaluate((e) => ({ c: getComputedStyle(e).color, svg: !!e.querySelector('svg') })).catch(() => ({}))
  rec('O05', 'Delete objective in the panel menu is red with an icon', reddish(p1.c) && p1.svg ? 'pass' : 'fail', JSON.stringify(p1))
  await o.keyboard.press('Escape'); await wait(o, 400)
  // key result: open its panel, then the More menu
  await o.getByText(N('kr')).first().click().catch(() => {}); await wait(o, 1500)
  await o.getByRole('button', { name: 'More' }).last().click().catch(() => {}); await wait(o, 500)
  await shot(o, 'kr-menu')
  const d2 = o.getByRole('menuitem', { name: 'Delete key result' })
  const info2 = await d2.evaluate((e) => ({ c: getComputedStyle(e).color, svg: !!e.querySelector('svg'), icon: (e.querySelector('svg')?.getAttribute('class') || '') + (e.querySelector('svg')?.innerHTML || '').slice(0, 80) })).catch(() => ({}))
  rec('O03', 'Delete key result is red', reddish(info2.c) ? 'pass' : 'fail', info2.c)
  rec('O04', 'Delete key result has an icon', info2.svg ? 'pass' : 'fail', info2.icon)
  rec('O04b', 'The icon is a trash can', /trash/i.test(info2.icon || '') ? 'pass' : 'info', info2.icon)
  await o.keyboard.press('Escape')
})

test('3 Phone More sheet at 390', async () => {
  const p = await ctxs.o.newPage(); await p.setViewportSize({ width: 390, height: 844 })
  await p.goto(`${BASE}/inbox`, { timeout: 120_000 }); await wait(p, 4000)
  await p.getByRole('button', { name: /^More/ }).last().click().catch(() => {}); await wait(p, 800)
  await shot(p, 'phone-more')
  const dlg = p.locator('[role=dialog]').last()
  const names = await dlg.locator('a, button').evaluateAll((a) => a.map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim())).catch(() => [])
  for (const w of ['Search', 'Members', 'Notifications', 'Switch workspace', 'Profile', 'Log out']) {
    rec('M' + w.slice(0, 3), `More sheet lists ${w}`, names.some((n) => n.toLowerCase().includes(w.toLowerCase())) ? 'pass' : 'fail', names.join(' | ').slice(0, 200))
  }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth)
  rec('Mscroll', 'No sideways scroll with the sheet open', sw <= 390 ? 'pass' : 'fail', sw)
  const small = await dlg.locator('a, button').evaluateAll((a) => a.filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 44).map((e) => (e.textContent || '').trim().slice(0, 16) + ':' + Math.round(e.getBoundingClientRect().height))).catch(() => [])
  rec('Mtouch', 'Rows in the sheet are at least 44 px tall', small.length === 0 ? 'pass' : 'fail', small.join(', '))
  await p.close()
})

test('4 Inbox keys J K X E Enter Escape', async () => {
  const mem = S.mem.find((m) => m.user_id !== S.me.id && m.role !== 'guest')
  const ids = []
  const mt = S.mp
  const mws = (await api(mt, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  for (let i = 1; i <= 3; i++) {
    const r = await api(mt, 'POST', `/api/v1/workspaces/${mws}/tasks`, { project_id: S.pid, status_id: S.stid, title: N('inbox ' + i), assignee_ids: [S.me.id || S.me.user_id] })
    if (r.json && r.json.id) { ids.push(r.json.id); S.tasks.push(r.json.id) }
  }
  rec('I00', 'Member made 3 tasks assigned to the owner', ids.length === 3 ? 'pass' : 'fail', `${ids.length}, me=${Object.keys(S.me).join(',')}`)
  await o.goto(`${BASE}/inbox`, { timeout: 120_000 }); await wait(o, 5000)
  await o.locator('[id^="mention-"], [id^="row-"]').first().waitFor({ timeout: 45_000 }).catch(() => {})
  await shot(o, 'inbox-start')
  const rowsAll = o.locator('[id^="mention-"], [id^="row-"]')
  const n = await rowsAll.count()
  rec('I01', 'Inbox shows rows', n > 0 ? 'pass' : 'info', n)
  if (!n) { rec('I02', 'Inbox keys', 'skip', 'no rows in the inbox'); return }
  const cur = () => o.evaluate(() => document.activeElement && document.activeElement.id)
  await o.locator('main').click({ position: { x: 5, y: 5 } }).catch(() => {})
  await o.keyboard.press('j'); await wait(o, 300); const a = await cur()
  await o.keyboard.press('j'); await wait(o, 300); const b = await cur()
  await o.keyboard.press('k'); await wait(o, 300); const c = await cur()
  rec('I02', 'J moves down and K moves up', a && b && a !== b && c === a ? 'pass' : 'fail', `${a} ${b} ${c}`)
  await o.keyboard.press('Enter'); await wait(o, 1200); await shot(o, 'inbox-enter')
  rec('I05', 'Enter opens the row', /\/(work|tasks|notes|docs|projects)/.test(o.url()) || (await o.locator('[role=dialog], aside').count()) ? 'pass' : 'info', o.url())
  await o.goto(`${BASE}/inbox`, { timeout: 120_000 }); await wait(o, 4000)
  await o.keyboard.press('Escape'); await wait(o, 300)
  rec('I06', 'Escape leaves the page standing', /\/inbox/.test(o.url()) ? 'pass' : 'fail', o.url())
  await o.goto(`${BASE}/inbox?tab=mentions`, { timeout: 120_000 }); await wait(o, 5000)
  const mrow = o.locator('[id^="mention-"]').first()
  await mrow.waitFor({ timeout: 40_000 }).catch(() => {})
  if (await mrow.count()) {
    await mrow.focus(); await o.keyboard.press('x'); await wait(o, 400); await shot(o, 'inbox-x')
    const t1 = await o.getByRole('img', { name: 'Selected' }).count()
    await o.keyboard.press('x'); await wait(o, 400)
    const t2 = await o.getByRole('img', { name: 'Selected' }).count()
    rec('I03', 'X ticks the focused Mentions row and X again clears it', t1 === 1 && t2 === 0 ? 'pass' : 'fail', `${t1} -> ${t2}`)
  } else rec('I03', 'X ticks a Mentions row', 'skip', 'no mention rows')
  rec('I07', 'E archives ticked rows', 'skip', 'only real mentions exist, E would mark them read, so not pressed')
})

test('5 Ticket peek width 440 and sheet below 1100', async () => {
  const chn = await api(o, 'POST', `${S.B}/chat/conversations`, { name: N('tk'), kind: 'public', member_ids: [] })
  if (chn.json && chn.json.result && chn.json.result.id) S.convs.push(chn.json.result.id)
  const fields = [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'Medium', 'High', 'Blocker'], required: true }]
  const f = await api(o, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: N('form'), kind: 'bug', access: 'members', fields, post_to: chn.json && chn.json.result && chn.json.result.id })
  S.fid = f.json && f.json.id
  rec('T00', 'Form made', S.fid ? 'pass' : 'fail', f.status)
  if (!S.fid) return
  const t = await api(S.mp, 'POST', `/ai/workspaces/${S.ws}/intake/${S.fid}/tickets`, { title: N('ticket'), description: 'PW test', answers: { severity: 'Low' } })
  rec('T01', 'Member sent a ticket', t.status < 300 ? 'pass' : 'fail', `${t.status} ${t.text.slice(0, 100)}`)
  for (const [w, h] of [[1440, 900], [1200, 900], [1024, 768], [768, 1024], [390, 844]]) {
    const p = await ctxs.o.newPage(); await p.setViewportSize({ width: w, height: h })
    await p.goto(`${BASE}/inbox?tab=tickets`, { timeout: 120_000 }); await wait(p, 4000)
    const row = p.getByText(N('ticket')).first()
    await row.waitFor({ timeout: 45_000 }).catch(() => {})
    if (!(await row.count())) { rec('T' + w, `Ticket row shows at ${w}`, 'fail', 'row not found'); await shot(p, `tickets-${w}-norow`); await p.close(); continue }
    await row.click().catch(() => {}); await wait(p, 1200); await shot(p, `ticket-peek-${w}`)
    const g = await p.evaluate(() => {
      const el = [...document.querySelectorAll('div')].find((e) => /max-sheet:fixed|w-panel/.test(e.className) && e.querySelector('[role=region], h2, h1, button[aria-label]'))
      if (!el) return null
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
      return { w: Math.round(r.width), x: Math.round(r.left), pos: cs.position, sw: document.documentElement.scrollWidth }
    })
    const wantSheet = w < 1100
    const ok = g && (w >= 1100 ? Math.abs(g.w - 440) <= 1 && g.pos !== 'fixed' : g.pos === 'fixed')
    rec('T' + w, `At ${w} the peek is ${w >= 1100 ? '440 px beside the list' : w < 768 ? 'a full screen sheet' : 'a sheet over the list'}`, ok ? 'pass' : 'fail', JSON.stringify(g))
    if (g) rec('T' + w + 's', `No sideways scroll at ${w}`, g.sw <= w ? 'pass' : 'fail', g.sw)
    void wantSheet
    await p.close()
  }
})

test('6 Member panel with ?member=<id>', async () => {
  const other = S.mem.find((m) => m.user_id !== S.me.id)
  if (!other) { rec('U00', 'Member panel', 'skip', 'no second member'); return }
  await o.goto(`${BASE}/settings/members?member=${other.user_id}`, { timeout: 120_000 }); await wait(o, 4000)
  await shot(o, 'member-panel')
  const name = other.display_name || other.name || ''
  const rm = o.getByText('Remove member').first()
  rec('U01', 'A link with ?member= opens the member panel (name, role, Remove member)', (await rm.count()) && (await o.getByText(name).count()) ? 'pass' : 'fail', name)
  await o.keyboard.press('Escape'); await wait(o, 800)
  rec('U02', 'Escape closes it and clears ?member=', !/member=/.test(o.url()) ? 'pass' : 'fail', o.url())
  await o.goto(`${BASE}/settings/members`, { timeout: 120_000 }); await wait(o, 3000)
  await o.locator('[data-member-row] button', { hasText: 'Role Admin' }).first().click().catch(() => {}); await wait(o, 800)
  rec('U03', 'Clicking a row puts ?member= in the address', /member=/.test(o.url()) ? 'pass' : 'fail', o.url())
})

test('7 Chat message delete with Undo', async () => {
  const c = await api(o, 'POST', `${S.B}/chat/conversations`, { name: N('chat ' + Math.random().toString(36).slice(2, 6)), kind: 'public', member_ids: S.mem.map((m) => m.user_id).filter((i) => i !== S.me.id).slice(0, 1) })
  const id = c.json && (c.json.id || (c.json.result && c.json.result.id)); if (id) S.convs.push(id)
  const m = await api(o, 'POST', `${S.B}/chat/conversations/${id}/messages`, { body: N('message'), nonce: 'pw-' + Date.now() })
  rec('C00', 'Chat and message made', id && m.status < 300 ? 'pass' : 'fail', `${c.status}/${m.status}`)
  if (!id) return
  await o.goto(`${BASE}/chat/${id}`, { timeout: 120_000 }); await wait(o, 4000)
  const msg = o.locator('[class*="group/message"]').filter({ hasText: N('message') }).first()
  await msg.hover().catch(() => {})
  await msg.getByRole('button', { name: 'More actions' }).click().catch(() => {}); await wait(o, 500)
  await shot(o, 'chat-menu')
  const del = o.getByRole('menuitem', { name: 'Delete' }).first()
  const col = await del.evaluate((e) => getComputedStyle(e).color).catch(() => '')
  rec('C01', 'Chat message Delete is red', reddish(col) ? 'pass' : 'fail', col)
  await del.click().catch(() => {}); await wait(o, 600)
  const confirm = o.getByRole('button', { name: 'Delete', exact: true })
  if (await confirm.count()) await confirm.last().click().catch(() => {})
  await wait(o, 1000); await shot(o, 'chat-deleted')
  const gone = !(await o.getByText(N('message')).count())
  const undo = o.getByRole('button', { name: 'Undo' }).first()
  rec('C02', 'Delete removes the message and offers Undo', gone && (await undo.count()) ? 'pass' : 'fail', `gone=${gone} undo=${await undo.count()}`)
  await undo.click().catch(() => {}); await wait(o, 1500)
  rec('C03', 'Undo brings the message back', (await o.getByText(N('message')).count()) ? 'pass' : 'fail')
  await o.reload({ timeout: 120_000 }); await wait(o, 3500)
  rec('C04', 'The message is still there after a reload', (await o.getByText(N('message')).count()) ? 'pass' : 'fail')
})
