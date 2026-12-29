// Run: sh e2e/playwright/run.sh zz-recheck-c3cc713-a   Own data named PW test 2026-12-26 ..., removed at the end.
const { test } = require('./helpers')
const { BASE, N, api, reddish, setup } = require('./zz-recheck-c3cc713-lib')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const { S, rec, shot, wait } = setup('a')
const go = async (p, u) => { await p.goto(`${BASE}${u}`, { timeout: 120_000 }); await wait(p, 2000); for (let i = 0; i < 40; i++) { if (!(await p.locator('[class*=skeleton],[class*=animate-pulse]').count())) break; await wait(p, 1500) } await wait(p, 800) }
const px = (loc, prop) => loc.evaluate((e, k) => getComputedStyle(e)[k], prop).catch(() => '')
const txt = (p) => p.locator('body').innerText().catch(() => '')

test('1 Project panel', async () => {
  const o = S.o
  await go(o, `/projects?project=${S.pid}`)
  await shot(o, 'panel-1440')
  const t = await txt(o)
  rec('P01', 'Panel header shows "Projects / name"', /Projects\s*\/\s*PW test/.test(t) ? 'pass' : 'fail', t.slice(0, 120).replace(/\n/g, ' | '))
  const title = o.getByRole('heading').filter({ hasText: /PW test/ }).first()
  const tb = await title.boundingBox().catch(() => null)
  rec('P02', 'Title clamps 2 lines at 24 px', tb ? 'info' : 'fail', `h=${tb && Math.round(tb.height)} fs=${await px(title, 'fontSize')} clamp=${await px(title, 'webkitLineClamp')}`)
  for (const [id, re] of [['P03', /Copy link/], ['P04', /Open project/], ['P05', /Project settings/], ['P06', /Archive/]]) {
    const m = o.getByRole('button', { name: /More|\.\.\.|Actions/ }).last()
    if (id === 'P03') { await m.click().catch(() => {}); await wait(o, 500); await shot(o, 'panel-menu') }
    rec(id, `Menu has ${re}`, (await o.getByRole('menuitem', { name: re }).count()) ? 'pass' : 'fail', (await o.getByRole('menuitem').allInnerTexts().catch(() => [])).join(' / '))
  }
  const del = o.getByRole('menuitem', { name: /Delete/ })
  rec('P07', 'Delete in the menu (owner, with confirm)', (await del.count()) ? 'pass' : 'info', 'count=' + (await del.count()))
  if (await del.count()) { await del.first().click().catch(() => {}); await wait(o, 600); await shot(o, 'panel-delete-confirm'); rec('P08', 'Delete asks to confirm', (await o.getByRole('dialog').count()) || (await o.getByText(/Delete .*\?/).count()) ? 'pass' : 'fail'); await o.keyboard.press('Escape'); await wait(o, 400) }
  await o.keyboard.press('Escape'); await wait(o, 400)
  // in-place rename
  const t2 = o.getByRole('heading').filter({ hasText: /PW test/ }).first()
  await t2.click().catch(() => {}); await wait(o, 500)
  const inp = o.locator('input:focus, textarea:focus')
  rec('P09', 'Click title starts rename', (await inp.count()) ? 'pass' : 'fail')
  if (await inp.count()) {
    await o.keyboard.type(' X'); await o.keyboard.press('Escape'); await wait(o, 600)
    rec('P10', 'Esc in rename cancels', !/ X\b/.test(await txt(o)) ? 'pass' : 'fail')
    await t2.click().catch(() => {}); await wait(o, 400); await o.keyboard.type(' ren'); await o.keyboard.press('Enter'); await wait(o, 1500)
    const pj = await api(o, 'GET', `${S.AI}/projects/${S.pid}`)
    rec('P11', 'Enter in rename saves (API)', /ren/.test(pj.text) ? 'pass' : 'fail', pj.text.slice(0, 100))
  }
  const t3 = await txt(o)
  for (const [id, re, n] of [['P12', /Lead/, 'Lead picker'], ['P13', /No lead/, 'No lead'], ['P14', /Dates|Start|Target/, 'Dates'], ['P15', /Milestones/, 'Milestones row']]) rec(id, n + ' present', re.test(t3) ? 'pass' : 'fail')
  const dateInputs = o.locator('input[type=date]:not([disabled])')
  rec('P16', 'Dates are read-only lock', (await dateInputs.count()) === 0 ? 'info' : 'fail', 'editable date inputs=' + (await dateInputs.count()))
  rec('P17', 'Done banner and still editable', 'info', 'checked next after Done status')
  // Done banner: set project status done if API allows
  const st = await api(o, 'PATCH', `${S.AI}/projects/${S.pid}`, { status: 'done' })
  rec('P18', 'Project set Done (API)', st.status < 300 ? 'info' : 'info', st.status)
  await go(o, `/projects?project=${S.pid}`); await shot(o, 'panel-done')
  rec('P19', 'Done banner shows', /Done|completed|finished/i.test(await txt(o)) ? 'pass' : 'fail')
  rec('P20', 'Title still editable after Done', await o.getByRole('heading').filter({ hasText: /PW test/ }).first().click().then(async () => (await o.locator('input:focus, textarea:focus').count()) > 0).catch(() => false) ? 'pass' : 'fail')
  await o.keyboard.press('Escape')
  await api(o, 'PATCH', `${S.AI}/projects/${S.pid}`, { status: 'active' })
  // pinned comment box
  await go(o, `/projects?project=${S.pid}`)
  const cb = o.getByPlaceholder(/comment|Write|Add/i).last()
  rec('P21', 'Comment box present', (await cb.count()) ? 'pass' : 'fail')
  const hint = /Ctrl\s*\+?\s*Enter|Ctrl Enter|⌘/i.test(await txt(o))
  rec('P22', 'Comment box has Ctrl Enter hint', hint ? 'pass' : 'fail')
  // missing project
  await go(o, `/projects?project=00000000-0000-0000-0000-000000000000`); await shot(o, 'panel-missing')
  rec('P23', 'Missing project shows a clear message, not a stuck skeleton', /not found|no longer|doesn.t exist|cannot|could not/i.test(await txt(o)) ? 'pass' : 'info', (await txt(o)).slice(0, 150).replace(/\n/g, ' | '))
  // Esc closes and returns focus to the row
  await go(o, '/projects')
  const row = o.getByText(/PW test/).first()
  await row.click().catch(() => {}); await wait(o, 1200)
  const opened = /project=/.test(o.url())
  await o.keyboard.press('Escape'); await wait(o, 700)
  const f = await o.evaluate(() => { const a = document.activeElement; return a ? (a.tagName + ':' + (a.textContent || '').slice(0, 40)) : '' })
  rec('P24', 'Esc closes the panel and focus goes back to the row', opened && !/project=/.test(o.url()) && /PW test/.test(f) ? 'pass' : 'fail', `opened=${opened} url=${o.url().slice(-40)} focus=${f}`)
  // phone sheet
  const m = S.mp
  await go(m, `/projects?project=${S.pid}`); await shot(m, 'panel-390')
  const sizes = await m.evaluate(() => [...document.querySelectorAll('button,[role=button],input,select,a')].filter((e) => e.offsetParent && e.getBoundingClientRect().width).map((e) => [e.getBoundingClientRect().height, (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20)]))
  const small = sizes.filter(([h]) => h < 44)
  rec('P25', 'Phone sheet controls 44 px', small.length === 0 ? 'pass' : 'info', `${small.length} of ${sizes.length} under 44: ` + small.slice(0, 8).map((s) => s.join('=')).join(', '))
})

test('2 Projects header', async () => {
  const o = S.o
  await go(o, '/projects'); await shot(o, 'projects-1440')
  const t = await txt(o)
  rec('H01', 'Header reads "n projects. n on track."', /\d+\s+projects?\.?\s+\d+\s+on track/i.test(t) ? 'pass' : 'fail', t.slice(0, 150).replace(/\n/g, ' | '))
  const api1 = await api(o, 'GET', `${S.AI}/projects`)
  const all = (api1.json && (api1.json.items || api1.json)) || []
  const live = Array.isArray(all) ? all.filter((p) => !p.archived_at && !p.archived).length : 0
  const m = /(\d+)\s+projects?/i.exec(t)
  rec('H02', 'Count equals API live projects', m && +m[1] === live ? 'pass' : 'info', `header=${m && m[1]} api=${live} total=${Array.isArray(all) && all.length}`)
  rec('H03', 'Quarter line present', /Q[1-4]\s*20\d\d|quarter/i.test(t) ? 'pass' : 'fail')
  rec('H04', 'Owner filter in toolbar', (await o.getByRole('button', { name: /Owner/ }).count()) ? 'pass' : 'fail')
  rec('H05', 'No "at-risk" sentence', !/at-risk|at risk/i.test(t.split('\n').slice(0, 8).join(' ')) ? 'pass' : 'info')
  const chip = o.getByText(/On track|At risk|Off track/).first()
  await chip.hover().catch(() => {}); await wait(o, 900); await shot(o, 'projects-chip-hover')
  rec('H06', 'Status chip hover gives a reason', (await o.getByRole('tooltip').count()) ? 'pass' : 'info', (await o.getByRole('tooltip').allInnerTexts().catch(() => [])).join('|'))
  await chip.focus().catch(() => {}); await wait(o, 700)
  rec('H07', 'Status chip keyboard focus gives a reason', (await o.getByRole('tooltip').count()) ? 'pass' : 'info')
  const badge = o.locator('[data-slot=badge], [class*=badge]').first()
  rec('H08', 'Status badge has focus reason', 'info', 'see H06/H07')
})
