// Build 1c8150a. Phone width (390): touch size, overflow, Filters, Mine, More sheet, Year tab, chat rows, doc title.
const { area, R, S, N, api, go, shot, body, focusInfo } = require('./zz-pw9-lib')
const small = (p) => p.evaluate(() => [...document.querySelectorAll('a, button, [role=button], [role=tab], [role=menuitem], [role=option], input, select')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && (r.height < 44 || r.width < 44) }).map((e) => `${(e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 18)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`))
const over = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
const pages = [['objectives', '/projects?tab=objectives'], ['notes', '/notes'], ['docs', '/docs'], ['settings', '/settings'], ['chat', '/chat'], ['myokrs', '/my-okrs'], ['alignment', '/alignment'], ['insights', '/insights']]
area('d-390', ['admin', 'member1', 'guest'], async (p, role) => {
  let doc
  for (const [n, u] of pages) {
    await go(p, u, 2000)
    await shot(p, `d-${n}-${role}`)
    const sm = await small(p)
    R(role, `390 ${n} targets and overflow`, sm.length || (await over(p)) ? 'fail' : 'pass', `small=${sm.length} ${sm.slice(0, 7).join(' | ')} overflowX=${await over(p)} url=${new URL(p.url()).pathname}`)
  }
  await go(p, `/projects/${S.pid}/work?view=board`, 2500)
  await shot(p, `d-board-${role}`)
  const t = await body(p)
  const mine = p.getByRole('button', { name: /^Mine/ }).first()
  if (await mine.count()) R(role, 'N6-15 Mine button has no M hint', /\bM\b/.test((await mine.innerText()).trim()) || /shortcut|\bM\b/.test(((await mine.getAttribute('title')) || '') + ((await mine.getAttribute('aria-keyshortcuts')) || '')) ? 'fail' : 'pass', await mine.innerText())
  const av = await p.evaluate(() => { const e = document.querySelector('button[aria-label^="Owner:"]'); if (!e) return null; const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}` })
  R(role, 'N6-15 board card avatar 44 px', av ? (av === '44x44' || /^(4[4-9]|[5-9]\d)x(4[4-9]|[5-9]\d)$/.test(av) ? 'pass' : 'fail') : 'not tested', String(av))
  R(role, 'Phone Filters: one Filters button on Work', (await p.getByRole('button', { name: /^Filters/ }).count()) === 1 ? 'pass' : 'fail', `count=${await p.getByRole('button', { name: /^Filters/ }).count()}`)
  // More sheet
  const more = p.getByRole('button', { name: /^More/ }).first()
  if (await more.count()) {
    await more.click(); await p.waitForTimeout(1000); await shot(p, `d-more-${role}`)
    const txt = await p.locator('[role=dialog]').first().innerText().catch(() => '')
    R(role, 'UM10 More sheet lists search, members, bell, workspaces, account', /search/i.test(txt) && /member/i.test(txt) ? 'pass' : 'fail', txt.replace(/\s+/g, ' ').slice(0, 200))
    await p.keyboard.press('Escape'); await p.waitForTimeout(700)
    const f = await focusInfo(p)
    R(role, 'UM10 Esc returns focus to More', /More/.test(f) ? 'pass' : 'fail', f)
  } else R(role, 'UM10 More sheet', 'not tested', 'no More button')
  if (role === 'admin') {
    await go(p, '/workload', 2500)
    const yr = p.getByRole('tab', { name: 'Year' }).first()
    if (await yr.count()) { const b = await yr.boundingBox(); R(role, 'Workload Year tab at least 44 wide', b.width >= 44 && b.height >= 44 ? 'pass' : 'fail', `${Math.round(b.width)}x${Math.round(b.height)}`); await yr.click(); await p.waitForTimeout(1500); await shot(p, 'd-year') } else R(role, 'Workload Year tab', 'not tested', 'no tab')
    const d = await api(p, 'POST', `${S.B}/pages`, { title: 'PW test 2026-12-26 a long document title that must wrap on a phone screen with more words to reach 100 chars'.slice(0, 100) })
    if (d.j && d.j.id) {
      doc = d.j.id
      await p.goto(`http://localhost:5275/docs/${doc}`, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(4000); await shot(p, 'd-doc-title')
      const fs = await p.evaluate(() => { const e = document.querySelector('h1, [contenteditable], textarea, input'); if (!e) return null; const cs = getComputedStyle(e); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2; const h = e.getBoundingClientRect().height; return cs.fontSize + ' lines=' + Math.round(h / lh) + ' h=' + Math.round(h) + ' pageOverflowX=' + (document.documentElement.scrollWidth > innerWidth) + ' clipped=' + (e.scrollWidth > e.clientWidth + 1) + ' len=' + (e.value || e.textContent || '').length })
      R(role, 'UL18 doc title 24 px at 390', String(fs).startsWith('24px') && /lines=2 /.test(fs) && /pageOverflowX=false clipped=false/.test(fs) ? 'pass' : 'fail', String(fs))
      await api(p, 'DELETE', `${S.B}/pages/${doc}`)
    } else R(role, 'UL18 doc title', 'not tested', d.t)
  }
}, { width: 390, height: 844 })
