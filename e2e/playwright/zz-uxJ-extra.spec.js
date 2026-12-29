// UX test 2026-12-25: panel details, ring update, layout shift sources
const fs = require('fs'), path = require('path')
const { test, shared, tmp } = require('./helpers')
const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
test.setTimeout(600000)
test('extra', async ({ browser }) => {
  const s = shared()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: path.join(tmp, 'state.json') }); const p = await ctx.newPage()
  await p.goto(`${BASE}/objectives?period=${s.period}&result=${s.k1}`, { waitUntil: 'load' }); await p.getByRole('button', { name: 'Close panel' }).waitFor(); await p.waitForTimeout(1500)
  const m = await p.evaluate(() => {
    const close = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Close panel'); let root = close; while (root && !(root.querySelector('h3') && root.getBoundingClientRect().height > 300)) root = root.parentElement
    const cs = getComputedStyle.bind(window); const r = e => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
    const ring = [...root.querySelectorAll('svg circle')].find(x => x.getAttribute('stroke-linecap') === 'round'); const sv = ring.closest('svg')
    const big = [...root.querySelectorAll('*')].filter(e => e.children.length === 0 && /^\d+(\.\d+)?$/.test(e.textContent.trim())).map(e => ({ t: e.textContent.trim(), fs: cs(e).fontSize, fw: cs(e).fontWeight, lh: cs(e).lineHeight })).slice(0, 4)
    const card = sv.parentElement.parentElement; 
    const li = [...root.querySelectorAll('ol > li')].map(e => ({ h: r(e)[3], text: e.innerText.replace(/\s+/g, ' ').slice(0, 110) }))
    const tabbable = [...root.querySelectorAll('li')].filter(e => e.tabIndex >= 0).length
    return { ringSvg: r(sv), dash: ring.getAttribute('stroke-dasharray'), pct: sv.parentElement.innerText.replace(/\s+/g, ' ').trim().slice(0, 20), big, card: { r: cs(card).borderRadius, bg: cs(card).backgroundColor, pad: cs(card).padding, h: r(card)[3] }, polylines: root.querySelectorAll('svg polyline').length, li, tabbable, crumb: root.querySelector('header').innerText.replace(/\s+/g, ' '), headerH: r(root.querySelector('header'))[3], sticky: cs(root.querySelector('header')).position,
      pillBottom: (() => { const b = [...root.querySelectorAll('button')].find(x => /Add a check-in/.test(x.textContent)); return b && r(b) })() }
  })
  console.log('EXTRA', JSON.stringify(m))
  // sticky header after scroll
  const y0 = await p.getByRole('button', { name: 'Close panel' }).boundingBox(); await p.getByText('Check-ins', { exact: false }).first().scrollIntoViewIfNeeded(); await p.mouse.wheel(0, 600); await p.waitForTimeout(300)
  const y1 = await p.getByRole('button', { name: 'Close panel' }).boundingBox(); console.log('EXTRA sticky', y0.y, y1.y)
  // hover a check-in row
  const row = p.locator('ol > li').first(); await row.hover(); await p.waitForTimeout(400); console.log('EXTRA rowhover', await row.evaluate(e => getComputedStyle(e).backgroundColor), await row.evaluate(e => getComputedStyle(e).cursor))
  await p.screenshot({ path: path.resolve(__dirname, '../../docs/build/shots-pi/' + DAY + '-uxl/kr-1440-scrolled.png') })
  // ring before and after a new check-in (value 38)
  await p.evaluate(() => document.querySelector('[class*=overflow-y]')?.scrollTo(0, 0)).catch(() => {})
  const dash = () => p.evaluate(() => { const c = [...document.querySelectorAll('svg circle')].find(x => x.getAttribute('stroke-linecap') === 'round' && x.closest('svg').getBoundingClientRect().width > 40); return c.getAttribute('stroke-dasharray') + ' ' + c.closest('svg').parentElement.innerText.replace(/\s+/g, ' ').trim().slice(0, 8) })
  const d0 = await dash(); await p.getByRole('button', { name: /Add a check-in/ }).click(); await p.locator('#check-in-form input[name=value]').fill('38'); await p.keyboard.press('Control+Enter'); await p.waitForTimeout(1500)
  console.log('EXTRA ring', d0, '->', await dash())
  // layout shift sources at 1024 on a fresh load
  const c2 = await browser.newContext({ viewport: { width: 1024, height: 768 }, storageState: path.join(tmp, 'state.json') }); const q = await c2.newPage()
  await q.addInitScript(() => { window.__sh = []; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__sh.push({ v: +e.value.toFixed(3), t: Math.round(e.startTime), src: (e.sources || []).slice(0, 2).map(x => (x.node && (x.node.className + '').slice(0, 50)) + ' ' + x.previousRect.width + 'x' + x.previousRect.height + '->' + x.currentRect.width + 'x' + x.currentRect.height) }) }).observe({ type: 'layout-shift', buffered: true }) })
  await q.goto(`${BASE}/objectives?period=${s.period}&result=${s.k1}`, { waitUntil: 'load' }); await q.waitForTimeout(4000)
  console.log('EXTRA cls1024', JSON.stringify(await q.evaluate(() => window.__sh)))
  // same page, panel closed (list only) at 1024
  await q.goto(`${BASE}/objectives?period=${s.period}`, { waitUntil: 'load' }); await q.waitForTimeout(3000)
  console.log('EXTRA cls1024-list-only', JSON.stringify(await q.evaluate(() => window.__sh)))
  await ctx.close(); await c2.close()
})
