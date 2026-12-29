// Build 1c8150a. 1024 width and touch: no sideways scroll, work list with panel, touch hit areas, Context entry textarea.
const fs = require('fs')
const path = require('path')
const { test, signInAs, tmp } = require('./helpers')
const BASE = 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw8')
fs.mkdirSync(OUT, { recursive: true })
const rows = []
const R = (role, check, status, note = '') => { rows.push({ role, check, status, note: String(note).slice(0, 400) }); console.log('RR', role, check, status, String(note).slice(0, 260)) }
test.setTimeout(900_000)
test('e-1024', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  const go = async (u, ms = 2500) => { await p.goto(BASE + u, { waitUntil: 'load', timeout: 120000 }).catch(() => {}); await p.locator('main, [role=main]').first().waitFor({ timeout: 30000 }).catch(() => {}); await p.waitForTimeout(ms) }
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {})
  await signInAs(p, 'admin')
  const pages = ['/', '/inbox', '/projects', '/workload', '/insights', '/notes', '/docs', '/chat', '/settings', '/my-okrs', '/alignment', '/my-tasks']
  const bad = []
  for (const u of pages) { await go(u, 1800); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) bad.push(`${u}+${o}`) }
  R('admin', 'N4-13 1024: no sideways scroll on 12 pages', bad.length ? 'fail' : 'pass', bad.join(' ') || 'none')
  await go('/projects', 2500)
  const coarse = await p.evaluate(() => matchMedia('(pointer: coarse)').matches)
  R('admin', 'touch: pointer coarse emulated', 'info', `coarse=${coarse}`)
  await shot('e-1024-projects')
  const sm = await p.evaluate(() => [...document.querySelectorAll('nav a, nav button, aside a, aside button, [role=tab]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 44 || r.width < 44) }).map((e) => `${(e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 16)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`))
  R('admin', 'WB03 rail, tiles, tabs at least 44 px (touch device)', coarse ? (sm.length ? 'fail' : 'pass') : 'not tested', `${sm.length} small: ${sm.slice(0, 10).join(' | ')}`)
  const pinned = await p.evaluate(() => [...document.querySelectorAll('aside a, nav a')].filter((a) => /Pinned/i.test(a.closest('section,div')?.textContent?.slice(0, 40) || '') && a.querySelector('[class*=tile],[style*=background]')).length)
  R('admin', 'WB03b pinned rail tiles', 'not tested', `no pinned items in test data (found ${pinned}); cannot compare two tiles`)
  await go('/projects', 2000); await p.locator('[data-project-row]').first().click(); await p.waitForTimeout(2500)
  const pid = new URL(p.url()).searchParams.get('project')
  await go('/projects/' + pid + '/work?view=list', 2500); await p.locator('main [role=row], main li, main a').filter({ hasText: /./ }).nth(8).click().catch(() => {}); await p.waitForTimeout(1500)
  await shot('e-1024-project-work')
  const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  R('admin', 'N4-02 1024 project work list readable, no overflow', w > 1 ? 'fail' : 'info', `overflowX=${w} url=${new URL(p.url()).pathname}; see e-1024-project-work.png`)
  await ctx.close()
  fs.writeFileSync(path.join(tmp, 'pw8-e.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('PW8SUM e-1024', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), notTested: c('not tested') }))
})
