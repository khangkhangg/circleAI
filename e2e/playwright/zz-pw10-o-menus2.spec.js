// UL11: icons and danger colour on three doc menus. Own page named PW test 2026-12-26, deleted at the end. No delete item is clicked.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('menus', async ({ browser }) => {
  test.setTimeout(500_000); test.slow = undefined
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
    const ed = p.locator('[contenteditable=true]').first()
    await ed.click(); await p.keyboard.type('Hello table '); await wait(500)
    await p.keyboard.type('/table'); await wait(1200); await p.keyboard.press('Enter'); await wait(1500)
    log('TABLE_count', await p.locator('table').count())
    await p.locator('table td').first().click(); await wait(600)
    for (const [n, x, y] of [['row', 607, 231], ['col', 670, 214]]) {
      await p.mouse.move(x, y); await wait(300); await p.mouse.click(x, y); await wait(1200)
      await p.screenshot({ path: path.join(OUT, `ul11-table-${n}-menu.png`) }); log('UL11_table_' + n, await menu()); await p.keyboard.press('Escape'); await wait(500)
    }
    await p.mouse.click(1292, 24); await wait(1500)
    await p.screenshot({ path: path.join(OUT, 'ul11-comments-panel.png') })
    const ta = p.getByPlaceholder(/comment/i).first(); log('COMMENT_input', await ta.count())
    if (await ta.count()) { await ta.click(); await p.keyboard.type('PW test 2026-12-26 comment'); await wait(500); const send = p.getByRole('button', { name: /^(Comment|Send|Post)$/ }).first(); log('COMMENT_send', await send.count()); if (await send.count()) { await send.click({ timeout: 15000 }); await wait(2500) }
      await p.screenshot({ path: path.join(OUT, 'ul11-comment-added.png') })
      const more = p.getByRole('button', { name: /^(More|Comment actions|Actions|Comment options)/ }); log('COMMENT_more', await more.count())
      if (await more.count()) { await more.last().click({ timeout: 15000 }); await wait(1000); await p.screenshot({ path: path.join(OUT, 'ul11-comment-menu.png') }); log('UL11_comment', await menu()) } }
  } finally {
    if (id) { const g = await api('GET', `${B}/pages/${id}`); const r = await api('DELETE', `${B}/pages/${id}?expected_version=${g.j && g.j.version}`); log('CLEANUP', r.s) }
  }
  await ctx.close()
})
