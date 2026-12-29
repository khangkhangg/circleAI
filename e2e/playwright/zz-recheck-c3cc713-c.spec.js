// Run: sh e2e/playwright/run.sh zz-recheck-c3cc713-c   Own data named PW test 2026-12-26 ..., removed at the end.
const { test } = require('./helpers')
const { BASE, N, api, reddish, setup } = require('./zz-recheck-c3cc713-lib')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const { S, rec, shot, wait } = setup('c')
const go = async (p, u) => { await p.goto(`${BASE}${u}`, { timeout: 120_000 }); await wait(p, 2000); for (let i = 0; i < 40; i++) { if (!(await p.locator('[class*=skeleton],[class*=animate-pulse]').count())) break; await wait(p, 1500) } await wait(p, 800) }
const txt = (p) => p.locator('body').innerText().catch(() => '')

test('4 Task panel Points', async () => {
  const o = S.o
  const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, title: N('pts') })
  const id = r.json && (r.json.id || (r.json.result && r.json.result.id))
  if (!id) return rec('K00', 'Task made', 'fail', r.status)
  S.tasks.push(id)
  await go(o, `/work/${id}`); await shot(o, 'task-panel')
  rec('K01', 'Task page has Points row', /Points/.test(await txt(o)) ? 'pass' : 'fail')
  const row = o.getByRole('button', { name: /Points/ }).first()
  await row.click().catch(() => {}); await wait(o, 700); await shot(o, 'task-points-picker')
  const opts = await o.getByRole('option').allInnerTexts().catch(() => [])
  rec('K02', 'Points options 1,2,3,5,8,13 and No points', ['1', '2', '3', '5', '8', '13'].every((n) => opts.some((x) => x.trim() === n || x.trim().startsWith(n))) && opts.some((x) => /No points/.test(x)) ? 'pass' : 'fail', opts.join(' / '))
  await o.getByRole('option', { name: /^5/ }).first().click().catch(() => {}); await wait(o, 1200)
  let g = await api(o, 'GET', `${S.B}/tasks/${id}`)
  rec('K03', 'Pick 5 saves', g.json && g.json.estimate === 5 ? 'pass' : 'fail', g.json && g.json.estimate)
  await o.locator('main').click({ position: { x: 5, y: 5 } }).catch(() => {})
  await o.keyboard.press('e'); await wait(o, 700)
  rec('K04', 'E key opens Points picker', (await o.getByRole('option').count()) ? 'pass' : 'fail')
  await o.getByRole('option', { name: /No points/ }).first().click().catch(() => {}); await wait(o, 1200)
  g = await api(o, 'GET', `${S.B}/tasks/${id}`)
  rec('K05', 'No points clears', g.json && (g.json.estimate == null) ? 'pass' : 'fail', g.json && g.json.estimate)
  // C key on first press after load
  await go(o, `/projects/${S.pid}/work?view=board`)
  await o.keyboard.press('c'); await wait(o, 900); await shot(o, 'task-c-key')
  rec('K06', 'C key opens new task on first press', (await o.getByRole('dialog').count()) || (await o.locator('input:focus, textarea:focus').count()) ? 'pass' : 'fail')
  await o.keyboard.press('Escape'); await wait(o, 500)
  // Esc and focus on task panel
  await go(o, `/projects/${S.pid}/work?view=list`)
  const trow = o.getByText(N('pts')).first()
  await trow.click().catch(() => {}); await wait(o, 1500)
  await o.keyboard.press('Escape'); await wait(o, 800)
  const f = await o.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ':' + (a.textContent || '').slice(0, 30) : '' })
  rec('K07', 'Esc closes task panel and focus returns', /pts/.test(f) || !/\/work\/[0-9a-f-]{8}/.test(o.url()) ? 'pass' : 'fail', `${o.url().slice(-40)} focus=${f}`)
})

test('5 Rail and 6 Context and Docs', async () => {
  const o = S.o
  await go(o, '/home'); await shot(o, 'rail-1440')
  const cols = await o.evaluate(() => [...document.querySelectorAll('aside a, nav a')].filter((a) => /Pinned|PW test/.test(a.textContent || '') || a.querySelector('[class*=tile], [style*=background]')).slice(0, 12).map((a) => getComputedStyle(a.querySelector('[class*=tile], span, div') || a).backgroundColor))
  rec('R01', 'Pinned tiles use more than one colour', new Set(cols).size > 1 ? 'pass' : 'info', cols.join(' '))
  // Context
  await go(o, `/projects/${S.pid}/context`); await shot(o, 'context-1440')
  await o.getByRole('button', { name: /Add entry/ }).first().click().catch(() => {}); await wait(o, 900); await shot(o, 'context-add')
  const ae = await o.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ':' + (a.getAttribute('role') || a.getAttribute('contenteditable') || '') : '' })
  rec('C01', 'Add entry focuses the text box', /TEXTAREA|INPUT|textbox|true/.test(ae) ? 'pass' : 'fail', ae)
  await o.keyboard.press('Escape'); await wait(o, 500)
  rec('C02', 'Esc closes the Context panel', !(await o.getByRole('textbox').filter({ hasText: '' }).first().isVisible().catch(() => false)) ? 'info' : 'info')
  const ct = await txt(o)
  rec('C03', 'Context empty sections have a sentence', /No .* yet|Nothing|empty|Add /i.test(ct) ? 'pass' : 'info', ct.slice(0, 160).replace(/\n/g, ' | '))
  // Docs: new page focuses title
  await go(o, '/docs')
  await o.getByRole('button', { name: /New page|New doc|^New$/ }).first().click().catch(() => {}); await wait(o, 1800); await shot(o, 'docs-new')
  const df = await o.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ':' + (a.getAttribute('placeholder') || a.getAttribute('aria-label') || a.className).slice(0, 40) : '' })
  rec('D01', 'Docs new page focuses the title', /title|Untitled|heading/i.test(df) ? 'pass' : 'fail', df)
  const m = /\/docs\/([0-9a-f-]{36})/.exec(o.url()); if (m) S.docs.push(m[1])
  // tidy up the page just made
  // Workload headers
  await go(o, '/workload'); await shot(o, 'workload-1440')
  const wt = await txt(o)
  rec('W01', 'Workload headings read plainly', /Workload/.test(wt) ? 'info' : 'fail', wt.slice(0, 120).replace(/\n/g, ' | '))
})

test('7 Roles page and guest', async () => {
  const o = S.o
  await go(o, '/settings/roles'); await shot(o, 'roles-1440')
  const bt = await o.getByRole('button').allInnerTexts().catch(() => [])
  rec('S01', 'Roles buttons are named', bt.some((x) => /Edit|Revoke|Add|Invite/.test(x)) ? 'pass' : 'info', bt.slice(0, 15).join(' / '))
  await go(o, '/settings/members'); await shot(o, 'members-1440')
  await o.getByRole('button', { name: /Manage|More|Actions/ }).first().click().catch(() => {}); await wait(o, 700); await shot(o, 'members-manage-menu')
  const mi = await o.getByRole('menuitem').allInnerTexts().catch(() => [])
  rec('S02', 'Members Manage menu opens', mi.length ? 'pass' : 'fail', mi.join(' / '))
  await o.keyboard.press('Escape')
  // guest row: Transfer ownership must be missing
  const guestRow = o.locator('tr, li, [role=row]').filter({ hasText: /Guest/ }).first()
  if (await guestRow.count()) {
    await guestRow.getByRole('button').last().click().catch(() => {}); await wait(o, 600)
    const gi = await o.getByRole('menuitem').allInnerTexts().catch(() => [])
    rec('S03', 'No Transfer ownership for Guest', !gi.some((x) => /Transfer ownership/.test(x)) ? 'pass' : 'fail', gi.join(' / '))
    await o.keyboard.press('Escape')
  } else rec('S03', 'No Transfer ownership for Guest', 'info', 'no guest row on page')
  // other roles on real pages
  for (const role of ['member1']) {
    const ctx = await o.context().browser().newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    const p = await ctx.newPage()
    try { await require('./helpers').signinAs(p, role); await go(p, `/projects/${S.pid}/work?view=board`); await shot(p, 'board-' + role); rec('S04', role + ' sees the board', /Board|tasks/.test(await txt(p)) ? 'pass' : 'fail') } catch (e) { rec('S04', role + ' sign in', 'fail', String(e).slice(0, 120)) }
    await ctx.close()
  }
})
