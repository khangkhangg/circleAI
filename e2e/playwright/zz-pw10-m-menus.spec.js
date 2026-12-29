// UL11: icons and danger colour on three doc menus. Own page named PW test 2026-12-26, deleted at the end. No delete item is clicked.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('menus', async ({ browser }) => {
  test.setTimeout(500_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (m, u, b) => p.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, j } }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).j.find(w => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`
  const wait = (n) => p.waitForTimeout(n)
  const d = await api('POST', `${B}/pages`, { title: 'PW test 2026-12-26 menus' })
  const id = d.j && d.j.id
  const menu = () => p.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map(e => { const svg = e.querySelector('svg'); return { t: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 24), icon: !!svg, cls: svg ? (svg.getAttribute('class') || '').replace(/\s+/g, ' ').slice(0, 40) : '', color: getComputedStyle(e).color, w: svg ? Math.round(svg.getBoundingClientRect().width) : 0 } }))
  try {
    await p.goto(`${BASE}/docs/${id}`); await p.waitForFunction(() => document.querySelector('[contenteditable=true]'), null, { timeout: 60000 }).catch(() => {}); await wait(3000)
    // 1 page options menu
    const opt = p.locator('header button, [class*=header] button').last()
    log('PAGE_menu_btn', await opt.count())
    { await p.mouse.click(1411, 24); await wait(1500); await p.screenshot({ path: path.join(OUT, 'ul11-page-menu.png') }); log('UL11_page_items', await p.getByRole('menuitem').allInnerTexts()); log('UL11_page', await menu()); await p.keyboard.press('Escape'); await wait(500) }
    // type text + table
    const ed = p.locator('[contenteditable=true]').first()
    await ed.click(); await p.keyboard.type('Hello table '); await wait(500)
    await p.keyboard.type('/table'); await wait(1200); await p.keyboard.press('Enter'); await wait(1500)
    log('TABLE_count', await p.locator('table').count())
    // 2 table cell menu
    const cell = p.locator('table td, table th').first()
    if (await cell.count()) { await cell.click(); await wait(800); await p.screenshot({ path: path.join(OUT, 'ul11-table-focus.png') }) 
      const tb = p.getByRole('button', { name: /Row|Column|Table options|Cell/i }).first(); log('TABLE_btn', await tb.count()); if (await tb.count()) { await tb.click(); await wait(800); await p.screenshot({ path: path.join(OUT, 'ul11-table-menu.png') }); log('UL11_table', await menu()); await p.keyboard.press('Escape'); await wait(500) } }
    // 3 comment menu
    await ed.click(); await p.keyboard.press('Control+Home'); await p.keyboard.down('Shift'); for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.up('Shift'); await wait(900)
    await p.screenshot({ path: path.join(OUT, 'ul11-selection.png') })
    const cb = p.getByRole('button', { name: /^Comment/ }).first(); log('COMMENT_btn', await cb.count())
    if (await cb.count()) { await cb.click(); await wait(800); await p.keyboard.type('PW test 2026-12-26 comment'); await p.keyboard.press('Enter'); await wait(2000); await p.screenshot({ path: path.join(OUT, 'ul11-comment-added.png') })
      const mb = p.getByRole('button', { name: /^(More|Comment actions|Actions)/ }); log('COMMENT_more', await mb.count()) }
  } finally {
    if (id) { const g = await api('GET', `${B}/pages/${id}`); const r = await api('DELETE', `${B}/pages/${id}?expected_version=${g.j && g.j.version}`); log('CLEANUP', r.s) }
  }
  await ctx.close()
})
