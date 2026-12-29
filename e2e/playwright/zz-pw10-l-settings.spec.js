// Read-only. UM11 palette, UM14 Settings at 390.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('palette-settings', async ({ browser }) => {
  test.setTimeout(500_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const wait = (n) => p.waitForTimeout(n)
  const idle = async () => { await p.waitForFunction(() => !document.querySelector('[class*=animate-pulse], [aria-busy=true]') && !/Loading/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {}); await wait(1500) }
  const pal = () => p.evaluate(() => { const d = document.querySelector('[role=dialog]'); if (!d) return { none: true }; const i = d.querySelector('input'); const ib = i && i.getBoundingClientRect(); return { input: ib && { w: Math.round(ib.width), h: Math.round(ib.height), ph: i.placeholder }, items: [...d.querySelectorAll('[role=option], [cmdk-item], li, button')].map(e => e.innerText.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean).slice(0, 30), heads: [...d.querySelectorAll('[cmdk-group-heading], [role=group] > :first-child, h2, h3')].map(e => e.textContent.trim().slice(0, 20)).slice(0, 8) } })
  const focus = () => p.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30) })
  await p.goto(BASE + '/objectives'); await idle()
  // UM14
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto(BASE + '/settings'); await idle()
  await p.screenshot({ path: path.join(OUT, 'um14-settings-390.png') })
  const names = await p.evaluate(() => [...document.querySelectorAll('a, button, [role=tab]')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.getAttribute('aria-label') || e.innerText).trim().replace(/\s+/g, ' ').slice(0, 24)).filter(Boolean).slice(0, 60))
  log('SETTINGS_NAMES', names)
  const small = () => p.evaluate(() => [...document.querySelectorAll('button, a, input, select, textarea, [role=tab], [role=switch], [role=checkbox]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && (b.height < 44 || b.width < 44) && getComputedStyle(e).visibility !== 'hidden' }).map(e => (e.getAttribute('aria-label') || e.innerText || e.name || e.type || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 20) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)))
  for (const n of ['features', 'task-fields', 'import', 'members', 'roles']) {
    await p.goto(`${BASE}/settings/${n}`); await idle()
    await p.screenshot({ path: path.join(OUT, `um14-${n}-390.png`) })
    const s = await small(); const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    log('UM14_' + n, { nSmall: s.length, small: s.slice(0, 14), sw })
  }
  await ctx.close()
})
