// UX review of /workload at 1440, 1024 and 390, in English, Vietnamese and dark. Read only on app code.
// Run: sh e2e/playwright/run.sh zz-workload-ux
// Own data: project "UX test 2026-12-26 workload" with one task for member1, archived at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(3_600_000)

const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-wl-review')
fs.mkdirSync(shots, { recursive: true })
const out = { measures: {}, notes: [] }
const note = (s) => { out.notes.push(s); console.log('NOTE', s) }
const save = () => fs.writeFileSync(path.join(shots, 'wl-review.json'), JSON.stringify(out, null, 1))
const T = (ms) => new Promise((r) => setTimeout(r, ms))
const widths = [[1440, 900, false], [1024, 768, true], [390, 844, true]]

const measure = () => {
  const main = document.querySelector('main') || document.body
  const inc = (o, k) => { o[k] = (o[k] || 0) + 1 }
  const sizes = {}, weights = {}, radii = {}, shadows = {}, bw = {}, dur = {}, ease = {}
  for (const e of main.querySelectorAll('*')) {
    const cs = getComputedStyle(e)
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { inc(sizes, cs.fontSize); inc(weights, cs.fontWeight) }
    if (cs.borderRadius !== '0px') inc(radii, cs.borderRadius)
    if (cs.boxShadow !== 'none') inc(shadows, cs.boxShadow.slice(0, 70))
    for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none') inc(bw, cs['border' + s + 'Width'])
    if (cs.transitionDuration !== '0s') inc(dur, cs.transitionDuration)
    if (cs.transitionDuration !== '0s') inc(ease, cs.transitionTimingFunction.slice(0, 40))
    if (cs.animationName !== 'none') inc(dur, 'anim ' + cs.animationName + ' ' + cs.animationDuration)
  }
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const nm = (e) => (e.getAttribute('aria-label') || e.innerText || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 40)
  const rect = (e) => { const r = e.getBoundingClientRect(); return { n: nm(e), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height) } }
  const ctl = [...document.querySelectorAll('button,a[href],[role=tab],input,[role=combobox]')].filter(vis)
  const small = ctl.map(rect).filter((r) => r.w < 44 || r.h < 44)
  const unnamed = ctl.filter((e) => !nm(e)).map((e) => e.outerHTML.slice(0, 100))
  const tabs = [...document.querySelectorAll('[role=tab]')].filter(vis).map((e) => { const cs = getComputedStyle(e); return { n: nm(e), sel: e.getAttribute('aria-selected'), radius: cs.borderRadius, bg: cs.backgroundColor, bb: cs.borderBottomWidth + ' ' + cs.borderBottomColor, size: cs.fontSize, wt: cs.fontWeight, h: Math.round(e.getBoundingClientRect().height) } })
  const pressed = [...document.querySelectorAll('[aria-pressed]')].filter(vis).map((e) => { const cs = getComputedStyle(e); return { n: nm(e), on: e.getAttribute('aria-pressed'), radius: cs.borderRadius, bg: cs.backgroundColor, bd: cs.borderWidth, size: cs.fontSize, wt: cs.fontWeight, h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) } })
  const rows = [...document.querySelectorAll('ul[aria-label="Team load"] > li, ul[aria-label="Tải nhóm"] > li')].filter(vis).map((e) => Math.round(e.getBoundingClientRect().height))
  const h1 = document.querySelector('h1'); const hs = h1 && getComputedStyle(h1)
  const hdr = document.querySelector('header')
  const panel = [...document.querySelectorAll('[role=dialog],aside')].filter(vis).map((e) => ({ tag: e.tagName, w: Math.round(e.getBoundingClientRect().width), r: getComputedStyle(e).borderRadius, sh: getComputedStyle(e).boxShadow.slice(0, 50) }))
  return { sizes, weights, radii, shadows, bw, dur, ease, small: small.slice(0, 25), smallCount: small.length, unnamed: unnamed.slice(0, 8), tabs, pressed, rows, h1: hs && { size: hs.fontSize, wt: hs.fontWeight, text: h1.innerText.slice(0, 80) }, hdrH: hdr && Math.round(hdr.getBoundingClientRect().height), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, mainSW: main.scrollWidth, mainCW: main.clientWidth, panel }
}

const api = (page, method, url, body) => page.evaluate(async ([m, u, b]) => {
  const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
  const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
  return { status: r.status, json: j }
}, [method, url, body])

let ctxOwner
const ids = {}

for (const [W, H, touch] of widths.filter(([w]) => !process.env.WL_W || process.env.WL_W.split(',').includes(String(w)))) {
  test(`workload at ${W}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: touch, hasTouch: touch, storageState: { cookies: [], origins: [] } })
    const page = await ctx.newPage()
    page.setDefaultTimeout(25_000)
    const settle = async () => { await page.locator('[aria-label="Loading"],[aria-label="Đang tải"]').first().waitFor({ state: 'hidden', timeout: 70_000 }).catch(() => note(W + ' still loading')) }
    const shot = async (n, full = false) => { if (!/loading/.test(n)) await settle(); await T(700); await page.screenshot({ path: path.join(shots, `wl-${W}-${n}.png`), fullPage: full }).catch((e) => note('shot fail ' + n + ' ' + e.message.slice(0, 60))) }
    const mz = async (n) => { if (!/loading/.test(n)) await settle(); out.measures[`${W}-${n}`] = await page.evaluate(measure).catch((e) => ({ err: e.message.slice(0, 80) })); save() }
    const step = async (n, fn) => { try { await fn() } catch (e) { note(`${W} ${n}: ${e.message.slice(0, 120)}`) } }
    await signInAs(page, 'owner')
    await T(3000)
    await page.goto(BASE + '/workload', { waitUntil: 'commit' })
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 90_000 }).catch(() => {})
    await page.locator('ul[aria-label="Team load"] li').first().waitFor({ timeout: 90_000 }).catch(() => note(W + ' no team rows'))
    await shot('week', true); await mz('week')
    // ranges
    for (const r of ['Sprint', 'Month', 'Quarter', 'Year']) await step('range ' + r, async () => {
      await page.getByRole('button', { name: r, exact: true }).first().click(); await T(3500); await shot('range-' + r.toLowerCase()); if (r === 'Year') await mz('year')
    })
    await step('back to week', async () => { await page.getByRole('button', { name: 'Week', exact: true }).first().click(); await T(2500) })
    // objectives view
    await step('objectives', async () => { await page.getByRole('tab', { name: 'Objectives' }).click(); await T(3000); await shot('objectives', true); await mz('objectives') })
    await step('team load view', async () => { await page.getByRole('tab', { name: 'Team load' }).click(); await T(1500) })
    // filters and sort
    for (const lab of ['Team', 'Project', 'Sort']) await step('picker ' + lab, async () => {
      await page.getByRole('combobox', { name: new RegExp(lab) }).first().click().catch(async () => { await page.getByText(lab + ':').first().click() }); await T(700); await shot('picker-' + lab.toLowerCase()); await mz('picker-' + lab.toLowerCase()); await page.keyboard.press('Escape')
    })
    // row menu
    await step('row menu', async () => { await page.getByRole('button', { name: /^More/ }).first().click(); await T(700); await shot('row-menu'); await mz('row-menu'); await page.keyboard.press('Escape') })
    // keyboard focus walk
    await step('keyboard', async () => {
      await page.locator('h1').first().click({ position: { x: 2, y: 2 } }).catch(() => {})
      const seen = []
      for (let i = 0; i < 16; i++) {
        await page.keyboard.press('Tab')
        seen.push(await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { t: e.tagName, n: (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 30), ring: cs.boxShadow.slice(0, 60), outline: cs.outlineStyle + ' ' + cs.outlineWidth, w: Math.round(r.width), h: Math.round(r.height) } }))
        if (i === 6) await shot('focus')
      }
      out.measures[`${W}-focus`] = seen; save()
    })
    // member panel
    await step('member panel', async () => {
      await page.locator('ul[aria-label="Team load"] li button.font-medium, ul[aria-label="Team load"] li button').first().click(); await T(3500)
      await shot('member-panel', true); await mz('member-panel')
      const tabs = page.locator('[role=tablist]:not([aria-label="Workload views"]) [role=tab]')
      const n = await tabs.count()
      out.measures[`${W}-member-tabs`] = n
      for (let i = 1; i < n; i++) { await tabs.nth(i).click().catch(() => {}); await T(2000); await shot('member-panel-tab' + i, true); await mz('member-panel-tab' + i) }
    })
    await step('close panel', async () => { await page.keyboard.press('Escape'); await T(800); await page.getByRole('button', { name: /^Close/ }).first().click({ timeout: 3000 }).catch(() => {}) })
    // dialogs
    await step('capacity', async () => { await page.getByRole('button', { name: /Set capacity/ }).first().click(); await T(2000); await shot('capacity'); await mz('capacity'); await page.keyboard.press('Escape') })
    await step('rebalance', async () => { await page.getByRole('button', { name: /^Rebalance/ }).first().click(); await page.getByRole('dialog').locator('li, p.text-muted-foreground').first().waitFor({ timeout: 60_000 }).catch(() => {}); await settle(); await shot('rebalance'); await mz('rebalance'); await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Close' }).first().click({ timeout: 2000 }).catch(() => {}) })
    // dark
    await step('dark', async () => { await page.evaluate(() => document.documentElement.classList.add('dark')); await T(600); if (/unavailable/i.test(await page.locator('body').innerText())) note(W + ' app showed unavailable in dark step'); await shot('dark-week', true); await mz('dark'); await page.evaluate(() => document.documentElement.classList.remove('dark')) })
    // states: error, empty, loading
    const feed = (p) => p.route((u) => /\/workload(\?|$)/.test(u.pathname + u.search) && !/\/page$/.test(u.pathname), async (route) => {
      const t = route.request().resourceType(); if (t !== 'fetch' && t !== 'xhr') return route.continue()
      return feed.handler(route)
    })
    await step('error state', async () => {
      feed.handler = (route) => route.abort('failed'); await feed(page)
      await page.getByRole('button', { name: 'Month', exact: true }).first().click(); await T(4000); await shot('state-error'); await mz('state-error'); await page.unrouteAll({ behavior: 'ignoreErrors' })
    })
    await step('empty state', async () => {
      feed.handler = async (route) => { const r = await route.fetch(); const j = await r.json(); if (Array.isArray(j.members)) j.members = []; await route.fulfill({ response: r, json: j }) }; await feed(page)
      await page.getByRole('button', { name: 'Quarter', exact: true }).first().click(); await T(4000); await shot('state-empty'); await mz('state-empty'); await page.unrouteAll({ behavior: 'ignoreErrors' })
    })
    await step('loading state', async () => {
      feed.handler = async (route) => { await T(9000); await route.continue() }; await feed(page)
      await page.getByRole('button', { name: 'Sprint', exact: true }).first().click(); await T(1200); await shot('state-loading'); await mz('state-loading'); await T(9500); await page.unrouteAll({ behavior: 'ignoreErrors' })
    })
    // Vietnamese
    await step('vietnamese', async () => {
      await page.evaluate(() => localStorage.setItem('circleai.language', 'vi'))
      await page.goto(BASE + '/workload', { waitUntil: 'commit' })
      await page.locator('ul[aria-label] li').first().waitFor({ timeout: 90_000 }).catch(() => {})
      await T(3000); await shot('vi-week', true); await mz('vi-week')
      await page.getByRole('tab').nth(1).click().catch(() => {}); await T(3000); await shot('vi-objectives', true); await mz('vi-objectives')
      await page.getByRole('tab').nth(0).click().catch(() => {})
      await page.locator('ul[aria-label] li button').first().click().catch(() => {}); await T(3500); await shot('vi-member-panel', true); await mz('vi-member-panel')
      await page.evaluate(() => localStorage.setItem('circleai.language', 'en'))
    })
    await ctx.close()
  })
}

test('locked for a member, and ask for help', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const page = await ctx.newPage()
  await signInAs(page, 'member1'); await T(3000)
  await page.goto(BASE + '/workload', { waitUntil: 'commit' }); await T(8000)
  await page.screenshot({ path: path.join(shots, 'wl-1440-locked-member.png') })
  out.measures['locked'] = await page.evaluate(measure)
  await page.goto(BASE + '/tasks?view=mine', { waitUntil: 'commit' }); await T(10000)
  await page.screenshot({ path: path.join(shots, 'wl-1440-my-tasks.png'), fullPage: true })
  const btn = page.getByRole('button', { name: 'Ask for help' }).first()
  if (await btn.count()) { await btn.click(); await T(3000); await page.screenshot({ path: path.join(shots, 'wl-1440-ask-dialog.png') }); out.measures['ask'] = await page.evaluate(measure) } else note('Ask for help button not found for member1 (no tasks)')
  await ctx.close(); save()
})
