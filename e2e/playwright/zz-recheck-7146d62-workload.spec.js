// Run: sh e2e/playwright/run.sh zz-recheck-7146d62-workload
// Own tasks and tickets named PW test 2026-12-26 ..., removed at the end. No Move to item is clicked.
const { test, expect } = require('./helpers')
const { BASE, N, api, reddish, setup } = require('./zz-recheck-7146d62-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)

const { S, rec, shot, wait } = setup('wl')
const go = async (p, u) => { await p.goto(`${BASE}${u}`, { timeout: 120_000 }); await wait(p, 3500) }
const hscroll = (p) => p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))

test('1 Workload: member panel Overdue rows, Move to menu, red text, overdue filter', async () => {
  const o = S.o
  const m = S.mem.find((x) => x.user_id !== S.me.user_id && x.role !== 'guest')
  const ids = []
  for (let i = 0; i < 3; i++) {
    const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, title: N(`late ${i + 1}`), assignee_ids: [m.user_id], due_at: '2026-12-01T12:00:00Z' })
    if (r.json && r.json.id) { ids.push(r.json.id); S.tasks.push(r.json.id) }
  }
  rec('W00', 'Overdue tasks made', ids.length === 3 ? 'pass' : 'fail', ids.length)
  await go(o, '/workload')
  await o.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]').first().waitFor({ timeout: 40_000 }).catch(() => {})
  await shot(o, 'workload-team')
  const btn = o.getByRole('button', { name: new RegExp(`Overdue \\d+ for ${m.display_name || m.name || ''}`) }).first()
  const hasBtn = await btn.count()
  rec('W01', 'Overdue count button for the member', hasBtn ? 'pass' : 'info', hasBtn ? await btn.getAttribute('aria-label') : 'not found, trying the row')
  await o.locator('[aria-label="Team load"] li button, [aria-label="Team load"] [role=row] button').first().click().catch(() => {})
  await wait(o, 2000)
  const panel = o.locator('[class*=w-panel], [role=dialog]').first()
  await shot(o, 'workload-member-panel')
  const grp = o.getByRole('heading', { name: 'Overdue' }).first()
  const gColor = await grp.evaluate((e) => getComputedStyle(e).color).catch(() => '')
  rec('W02', 'Overdue group heading is red', gColor ? (reddish(gColor) ? 'pass' : 'fail') : 'info', gColor || 'no Overdue group (is the opened member the one with late tasks?)')
  const late = o.getByText(/Overdue \d+ days?/).first()
  const lColor = await late.evaluate((e) => getComputedStyle(e).color).catch(() => '')
  rec('W03', '"Overdue N days" text is red', lColor ? (reddish(lColor) ? 'pass' : 'fail') : 'info', `${await late.innerText().catch(() => '')} ${lColor}`)
  const act = o.getByRole('button', { name: /^Actions for / }).first()
  await act.click().catch(() => {}); await wait(o, 800)
  const mv = await o.getByRole('menuitem').allInnerTexts().catch(() => [])
  await shot(o, 'workload-move-to')
  rec('W04', 'Row menu lists Move to <member> (not clicked)', mv.some((x) => /^Move to /.test(x.trim())) ? 'pass' : 'fail', mv.map((x) => x.trim()).join(' | ').slice(0, 200))
  await o.keyboard.press('Escape'); await wait(o, 400)
  // title widths in both groups
  const widths = await o.evaluate(() => [...document.querySelectorAll('li')].map((li) => { const t = li.querySelector('span.line-clamp-2'); return t ? Math.round(t.getBoundingClientRect().width) : null }).filter(Boolean))
  rec('W05', 'Task titles keep a wide column in the panel', widths.length && Math.min(...widths) >= 150 ? 'pass' : 'fail', widths.join(','))
  await o.keyboard.press('Escape'); await wait(o, 600)
  // filter
  await go(o, '/workload')
  const ob = o.getByRole('button', { name: /^Overdue \d+ for / }).first()
  if (await ob.count()) {
    await ob.click().catch(() => {}); await wait(o, 1800)
    const chip = await o.getByText(/From the team table: Overdue/).count()
    await shot(o, 'workload-overdue-filter')
    rec('W06', 'Overdue count opens the member panel filtered to Overdue', chip ? 'pass' : 'fail', `url=${o.url()}`)
  } else rec('W06', 'Overdue filter', 'info', 'no Overdue count button on the team table')
})

test('2 Workload page has no sideways scroll at 1024 and 390', async () => {
  const o = S.o
  for (const [w, h] of [[1024, 800], [390, 844]]) {
    await o.setViewportSize({ width: w, height: h })
    await go(o, '/workload')
    await shot(o, `workload-${w}`)
    const sc = await hscroll(o)
    rec(`W07-${w}`, `No sideways scroll on Workload at ${w}`, sc.sw <= sc.cw ? 'pass' : 'fail', JSON.stringify(sc))
  }
  await o.setViewportSize({ width: 1440, height: 900 })
})

test('3 Inbox tickets: keys X and E (record only)', async () => {
  const o = S.o
  const chn = await api(o, 'POST', `${S.B}/chat/conversations`, { name: N('tk'), kind: 'public', member_ids: [] })
  const cid = chn.json && (chn.json.id || (chn.json.result && chn.json.result.id))
  if (cid) S.convs.push(cid)
  const f = await api(o, 'POST', `${S.AI}/projects/${S.pid}/intake`, { title: N('form'), kind: 'bug', access: 'members', fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'Medium', 'High', 'Blocker'], required: true }], post_to: cid })
  S.fid = f.json && f.json.id
  if (!S.fid) return rec('X00', 'Form made', 'fail', f.status)
  for (const i of [1, 2]) await api(S.mp || o, 'POST', `${S.AI}/intake/${S.fid}/tickets`, { title: N(`ticket ${i}`), description: 'PW test', answers: { severity: 'Low' } })
  await go(o, '/inbox?tab=tickets')
  await wait(o, 1500)
  await o.getByText(N('ticket 1')).first().click().catch(() => {}); await wait(o, 1500)
  const before = await o.locator('body').innerText()
  await o.keyboard.press('x'); await wait(o, 900)
  const afterX = await o.locator('body').innerText()
  await shot(o, 'tickets-key-x')
  rec('X01', 'Key X on an open ticket', 'info', `page text changed=${before !== afterX}; url=${o.url()}; toast=${(afterX.match(/Accepted[^\n]*|Rejected[^\n]*|Selected[^\n]*/) || [''])[0]}`)
  await o.keyboard.press('e'); await wait(o, 900)
  const afterE = await o.locator('body').innerText()
  await shot(o, 'tickets-key-e')
  rec('X02', 'Key E on an open ticket', 'info', `page text changed=${afterX !== afterE}; url=${o.url()}; archived=${/Archived|Done/.test(afterE)}`)
})
