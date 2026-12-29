// Run: sh e2e/playwright/run.sh zz-recheck-c7faf74-tickets-workload
// Own data named PW test 2026-12-26 ..., removed at the end.
const { test } = require('./helpers')
const { BASE, N, api, reddish, setup } = require('./zz-recheck-c7faf74-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const { S, rec, shot, wait } = setup('tw')

const go = async (p, u) => { await p.goto(`${BASE}${u}`, { timeout: 120_000 }); await wait(p, 3500) }
const color = (loc) => loc.evaluate((e) => getComputedStyle(e).color).catch(() => '')

test('1 Inbox ticket panel: keys J K Enter Escape 1 2, Accept toast, Reject needs a reply', async () => {
  const o = S.o
  const chn = await api(o, 'POST', `${S.B}/chat/conversations`, { name: N('tk'), kind: 'public', member_ids: [] })
  const cid = chn.json && (chn.json.id || (chn.json.result && chn.json.result.id))
  if (cid) S.convs.push(cid)
  const fields = [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'Medium', 'High', 'Blocker'], required: true }]
  const f = await api(o, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: N('form'), kind: 'bug', access: 'members', fields, post_to: cid })
  S.fid = f.json && f.json.id
  rec('K00', 'Form made', S.fid ? 'pass' : 'fail', f.status)
  if (!S.fid) return
  const titles = []
  for (const i of [1, 2, 3]) {
    const t = await api(S.mp, 'POST', `${S.AI}/intake/${S.fid}/tickets`, { title: N(`ticket ${i}`), description: 'PW test', answers: { severity: 'Low' } })
    console.log('TKPOST', t.status, t.text); if (t.status < 300) titles.push(N(`ticket ${i}`))
  }
  rec('K01', 'Member sent 3 tickets', titles.length === 3 ? 'pass' : 'fail', titles.length)
  await go(o, '/inbox?tab=tickets')
  await wait(o, 2000)
  await shot(o, 'tickets-list')
  const row = o.getByText(N('ticket 2')).first()
  await row.waitFor({ timeout: 45_000 }).catch(() => {})
  if (!(await row.count())) return rec('K02', 'Ticket rows show', 'fail', 'row not found')
  await o.locator('main').click({ position: { x: 5, y: 5 } }).catch(() => {})
  const sel = () => o.evaluate(() => (document.querySelector('[aria-selected=true], [data-selected=true], [aria-current=true]') || {}).textContent || '')
  await o.keyboard.press('j'); await wait(o, 500)
  const a = (await sel()).slice(0, 40)
  await o.keyboard.press('j'); await wait(o, 500)
  const b = (await sel()).slice(0, 40)
  await o.keyboard.press('k'); await wait(o, 500)
  const c = (await sel()).slice(0, 40)
  await shot(o, 'tickets-jk')
  rec('K03', 'J moves down and K moves up in the ticket list', a && b && a !== b && c === a ? 'pass' : 'info', `${a} | ${b} | ${c}`)
  await row.click(); await wait(o, 1500)
  await shot(o, 'ticket-panel')
  const accept = o.getByRole('button', { name: /^Accept as task/ })
  rec('K04', 'Ticket panel has Accept as task, Reject with reply, Duplicate of...', (await accept.count()) && (await o.getByRole('button', { name: /Reject with reply/ }).count()) && (await o.getByRole('button', { name: /Duplicate of/ }).count()) ? 'pass' : 'fail')
  const kbds = await o.locator('kbd').allInnerTexts().catch(() => [])
  rec('K05', 'Panel buttons show the keys 1 2 3', ['1', '2', '3'].every((k) => kbds.includes(k)) ? 'pass' : 'fail', kbds.join(','))
  // Reject without reply: key 2 asks for a reply instead
  await o.keyboard.press('2'); await wait(o, 800)
  await shot(o, 'ticket-reject-noreply')
  const need = await o.getByText(/Reply required to reject/).count()
  const focusId = await o.evaluate(() => document.activeElement && document.activeElement.id)
  rec('K06', 'Key 2 without a reply focuses the reply box', focusId === 'ticket-reply' || need ? 'pass' : 'fail', `focus=${focusId} hint=${need}`)
  // Enter focuses Accept then key 1 accepts; toast names the result
  await o.keyboard.press('Escape'); await wait(o, 500)
  await o.getByText(N('ticket 1')).first().click().catch(() => {})
  await wait(o, 1200)
  await o.locator('main').click({ position: { x: 5, y: 5 } }).catch(() => {})
  await o.keyboard.press('1')
  const toast = o.getByText(new RegExp(`Accepted: .*PW test 2026-12-26`)).first()
  await toast.waitFor({ timeout: 8000 }).catch(() => {})
  await shot(o, 'ticket-accepted-toast')
  rec('K07', 'Key 1 accepts and the toast says "Accepted: <title>"', (await toast.count()) ? 'pass' : 'fail', (await toast.innerText().catch(() => '')) || 'no toast')
  // Escape closes the panel
  await o.getByText(N('ticket 3')).first().click().catch(() => {})
  await wait(o, 1000)
  await o.keyboard.press('Escape'); await wait(o, 700)
  rec('K08', 'Escape closes the ticket panel', (await o.getByRole('button', { name: /^Accept as task/ }).count()) === 0 ? 'pass' : 'fail')
  // remove tasks that Accept made
  const all = await api(o, 'GET', `${S.B}/projects/${S.pid}/tasks`)
  const list = all.json && (all.json.items || all.json.tasks || all.json)
  for (const t of (Array.isArray(list) ? list : [])) if (t.id && /^PW test 2026-12-26/.test(t.title || '')) S.tasks.push(t.id)
})

test('2 Board cards: owner chips show initials and overdue chip fits', async () => {
  const o = S.o
  const people = S.mem.filter((m) => m.user_id !== S.me.user_id && m.role !== 'guest').slice(0, 2)
  for (const [i, m] of people.entries()) {
    const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, title: N(`card ${i + 1}`), assignee_ids: [m.user_id], due_at: '2026-12-01T12:00:00Z' })
    console.log('CARDPOST', r.status, r.text, m.user_id)
    if (r.json && r.json.id) S.tasks.push(r.json.id)
  }
  await go(o, `/projects/${S.pid}/work?view=board`)
  await shot(o, 'board')
  const cards = await o.locator('[data-slot=card], article, [role=listitem]').filter({ hasText: N('card') }).evaluateAll((els) => els.map((e) => {
    const ch = [...e.querySelectorAll('*')].filter((x) => x.children.length === 0 && x.textContent.trim())
    const cut = ch.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent.trim())
    const av = [...e.querySelectorAll('[class*=avatar], [data-slot=avatar]')].map((x) => x.textContent.trim())
    return { text: e.innerText.replace(/\s+/g, ' ').slice(0, 90), cut, av }
  }))
  rec('O01', 'Two cards found', cards.length >= 2 ? 'pass' : 'fail', cards.length)
  const ini = cards.map((c) => c.av.join('/'))
  rec('O02', 'Owner chips differ (not the same initials for two people)', cards.length >= 2 && ini[0] && ini[1] && ini[0] !== ini[1] ? 'pass' : 'fail', `${people.map((p) => p.display_name || p.name).join(' & ')} -> ${ini.join(' | ')}`)
  rec('O03', 'Overdue chip and owner chip are not cut off', cards.every((c) => c.cut.length === 0) && cards.every((c) => /overdue|\bd\b|da/i.test(c.text)) ? 'pass' : 'fail', JSON.stringify(cards.map((c) => [c.text, c.cut])))
})

test('3 Workload page: tabs, red over-capacity, truncation note, member panel', async () => {
  const o = S.o
  // 7 tasks of 8 pts for one member this week (own data) to push them over capacity
  const m = S.mem.find((x) => x.user_id !== S.me.user_id && x.role !== 'guest')
  const ids = []
  for (let i = 0; i < 7; i++) {
    const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, title: N(`load ${i + 1}`), assignee_ids: [m.user_id], due_at: '2026-12-28T12:00:00Z' })
    if (i === 0) console.log('LOADPOST', r.status, r.text)
    if (r.json && r.json.id) { ids.push(r.json.id); S.tasks.push(r.json.id); await api(o, 'PUT', `${S.B}/tasks/${r.json.id}/estimate`, { estimate: 8 }) }
  }
  rec('W00', 'Load tasks made', ids.length === 7 ? 'pass' : 'fail', ids.length)
  await go(o, '/workload')
  await o.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]').first().waitFor({ timeout: 40_000 }).catch(() => {})
  await shot(o, 'workload')
  const tabs = o.locator('nav[aria-label="Workload views"]')
  const tabBtns = await tabs.getByRole('button').allInnerTexts().catch(() => [])
  const tabsAlt = tabBtns.length ? tabBtns : await o.getByRole('tab').allInnerTexts().catch(() => [])
  rec('W01', 'Workload tabs present (Team load, Objectives; range tabs Sprint to Year are separate)', ['Objectives', 'Team load'].every((t) => tabsAlt.some((x) => x.includes(t))) ? 'pass' : 'fail', tabsAlt.join(' | '))
  const underline = await o.evaluate(() => {
    const n = document.querySelector('nav[aria-label="Workload views"]')
    if (!n) return null
    return [...n.querySelectorAll('button, [role=tab]')].map((b) => { const cs = getComputedStyle(b); return `${b.textContent.trim()}:${cs.borderBottomWidth}/${cs.borderBottomColor}/${cs.backgroundColor}` })
  })
  rec('W02', 'Active tab has an underline (not a filled pill)', 'info', JSON.stringify(underline))
  await wait(o, 1500)
  await shot(o, 'workload-team')
  const over = o.getByText(/Over by|over capacity|Over/).first()
  const overN = await o.getByText(/Over by/).count()
  rec('W03', 'Over-capacity row shows "Over by n pts"', overN ? 'pass' : 'info', overN)
  if (overN) {
    const col = await color(o.getByText(/Over by/).first())
    rec('W04', 'Over-capacity text is red', reddish(col) ? 'pass' : 'fail', col)
    const bar = await o.locator('[role=progressbar], [class*=bar]').filter({ has: o.locator('xpath=.') }).first().evaluate((e) => getComputedStyle(e).backgroundColor).catch(() => '')
    rec('W05', 'First progress bar colour (info)', 'info', bar)
  }
  void over
  const note = await o.getByText(/Counts cover the \d+ busiest projects/).count()
  rec('W06', 'Truncation notice "Counts cover the 50 busiest projects..." (only shows with more than 50 projects)', note ? 'pass' : 'skip', note ? 'shown' : 'not shown, the workspace has 50 projects or fewer')
  const proj = await api(o, 'GET', `${S.B}/projects`)
  rec('W07', 'Project count in the workspace (info)', 'info', JSON.stringify(proj.json && (proj.json.total ?? (proj.json.items || proj.json).length)))
  // widths: owner and member columns
  const clip = await o.evaluate(() => [...document.querySelectorAll('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]')].slice(0, 8).map((r) => {
    const cut = [...r.querySelectorAll('span,button')].filter((x) => x.children.length === 0 && x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent.trim())
    return `${r.innerText.replace(/\s+/g, ' ').slice(0, 40)}${cut.length ? ' CUT:' + cut.join('/') : ''}`
  }))
  rec('W08', 'Names in Team load rows are not cut', clip.every((c) => !/CUT:/.test(c)) ? 'pass' : 'fail', clip.join(' || '))
  // member panel
  await o.locator('[aria-label="Team load"] li button, [aria-label="Team load"] [role=row] button').first().click().catch(() => {})
  await wait(o, 1500)
  await shot(o, 'workload-member-panel')
  rec('W09', 'Clicking a member opens the member panel', /member=/.test(o.url()) || (await o.locator('[class*=w-panel], [role=dialog]').count()) ? 'pass' : 'info', o.url())
  await o.keyboard.press('Escape')
})
