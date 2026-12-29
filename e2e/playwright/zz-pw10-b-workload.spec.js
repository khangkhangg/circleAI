// Read-only. UF12, UF13, UF14, UF15 on /workload at 1024 and 390.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
const geo = (p) => p.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
  const ul = document.querySelector('ul[aria-label="Team load"]')
  const lis = ul ? [...ul.children].map(r) : []
  const c = document.querySelector('[class*="@container"]')
  const ctrl = [...document.querySelectorAll('main button, main input, main select, main [role=tab]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.top < 400 })
  const tops = [...new Set(ctrl.map(e => Math.round(e.getBoundingClientRect().top / 8)))].length
  const small = [...document.querySelectorAll('button, a, input, select, [role=tab]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.top >= 0 && b.top < innerHeight && (b.height < 44) }).length
  return { rows: lis.length, row0: lis[0], rowH: lis.map(l => l.h).slice(0, 12), container: c ? r(c) : null, ul: ul ? r(ul) : null, ctrlRows: tops, small, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }
})
test('workload', async ({ browser }) => {
  test.setTimeout(500_000)
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 800 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const wait = (n) => p.waitForTimeout(n)
  const load = async () => { await p.goto(BASE + '/workload'); await p.waitForFunction(() => !/Loading/.test(document.body.innerText) && document.querySelector('ul[aria-label="Team load"]'), null, { timeout: 60000 }).catch(() => {}); await wait(2500) }
  // UF12
  await load()
  await p.screenshot({ path: path.join(OUT, 'uf12-1024-nopanel.png') })
  log('UF12_1024_nopanel', await geo(p))
  const first = p.locator('button[data-member]').first()
  log('UF12_members', await p.locator('button[data-member]').count())
  await first.click(); await wait(2500)
  await p.screenshot({ path: path.join(OUT, 'uf12-1024-panel.png') })
  log('UF12_1024_panel', await geo(p))
  // UF14/UF15 panel content
  const panel = await p.evaluate(() => {
    const d = document.querySelector('[role=dialog], [class*="w-panel"], aside')
    if (!d) return { none: true }
    const b = d.getBoundingClientRect()
    const titles = [...d.querySelectorAll('.line-clamp-2')].map(e => ({ t: e.textContent.trim().slice(0, 40), h: Math.round(e.getBoundingClientRect().height), lines: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)), clamp2: true }))
    const allLi = [...d.querySelectorAll('li')].slice(0, 6).map(li => ({ txt: li.innerText.replace(/\s+/g, ' ').slice(0, 90), h: Math.round(li.getBoundingClientRect().height) }))
    const nums = [...d.querySelectorAll('input')].map(i => ({ type: i.type, bw: getComputedStyle(i).borderTopWidth, bc: getComputedStyle(i).borderTopColor }))
    const moves = [...d.querySelectorAll('button')].filter(x => /^Move to/.test(x.innerText.trim())).map(x => { const s = x.getBoundingClientRect(); return { t: x.innerText.trim().slice(0, 20), vis: s.width > 0 && getComputedStyle(x).opacity } })
    const heads = [...d.querySelectorAll('h2,h3')].map(h => h.textContent.trim().slice(0, 40))
    const dates = (d.innerText.match(/\b20\d\d-\d\d-\d\d\b|\b\d{1,2} [A-Z][a-z]{2}\b/g) || []).slice(0, 12)
    return { w: Math.round(b.width), titles: titles.slice(0, 8), nTitles: titles.length, allLi, nInputs: nums.length, inputs: nums.slice(0, 5), moves: moves.slice(0, 6), nMoves: moves.length, heads, dates, actions: [...d.querySelectorAll('button[aria-label^="Actions"]')].length }
  })
  log('UF14_UF15_panel', panel)
  const act = p.getByRole('button', { name: /^Actions for / }).first()
  if (await act.count()) { await act.click().catch(() => {}); await wait(900); await p.screenshot({ path: path.join(OUT, 'uf15-row-menu.png') }); log('UF15_menu', await p.getByRole('menuitem').allInnerTexts().catch(() => [])); await p.keyboard.press('Escape') }
  // UF13 at 390
  await p.keyboard.press('Escape'); await wait(500)
  await p.setViewportSize({ width: 390, height: 844 })
  await load()
  await p.screenshot({ path: path.join(OUT, 'uf13-390.png') })
  log('UF13_390', await geo(p))
  log('UF13_buttons', await p.evaluate(() => [...document.querySelectorAll('main button, main [role=tab], main select, main input')].filter(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top < 700).map(e => (e.getAttribute('aria-label') || e.innerText || e.name || e.type).trim().replace(/\s+/g, ' ').slice(0, 20) + '@' + Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)).slice(0, 25)))
  log('UF13_filtersBtn', await p.getByRole('button', { name: /^Filters/ }).count())
  const fb = p.getByRole('button', { name: /^Filters/ }).first()
  if (await fb.count()) { await fb.click(); await wait(1000); await p.screenshot({ path: path.join(OUT, 'uf13-390-sheet.png') }); log('UF13_sheet', (await p.locator('[role=dialog]').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200)) }
  await ctx.close()
})
