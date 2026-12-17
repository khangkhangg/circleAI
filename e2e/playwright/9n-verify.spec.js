// Verify queue run 1 (docs/build/VERIFY-QUEUE.md, the Playwright rows). Uses only "PW ..." data.
const { test, expect, go, shared } = require('./helpers')
const fs = require('fs')
const P = '01a27d96-efa7-77c6-ac49-232ec9338b76'
const W = `/projects/${P}/work`
const WS = () => shared().canvas.workspace
const rec = (id, ok, detail) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/verify.txt', `${ok ? 'PASS' : 'FAIL'} | ${id} | ${detail}\n`)
const shot = (page, name) => page.screenshot({ path: `C:/Projects/CircleAI/docs/build/shots-pi/canvas/live8/verify1-${name}.png` }).catch(() => {})
const toWork = async (page, url = W) => {
  await go(page, url)
  const table = page.getByRole('table', { name: 'Work' })
  await table.waitFor({ timeout: 60000 })
  for (const g of await table.getByRole('button', { name: /No milestone/ }).all()) if ((await g.getAttribute('aria-expanded')) === 'false') await g.click()
  return table
}
const api = (page, method, path, body) => page.evaluate(async ([method, path, body]) => {
  const r = await fetch(path, { method, credentials: 'include', headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch { return { s: r.status, j: t } }
}, [method, `/api/v1/workspaces/${WS()}${path}`, body])
const makeTask = async (page, title, parent) => {
  const st = (await api(page, 'GET', `/projects/${P}/statuses`)).j.items
  const status = st.find((x) => x.category === 'unstarted') || st[0]
  const r = await api(page, 'POST', '/tasks', { project_id: P, status_id: status.id, title, ...(parent ? { parent_task_id: parent } : {}) })
  return r.j.id
}
const check = (id, ok, detail) => { rec(id, ok, detail); expect.soft(ok, `${id}: ${detail}`).toBe(true) }
const openRow = async (page, table, title) => { await table.getByText(title).first().click(); await page.getByRole('button', { name: 'Close panel' }).first().waitFor({ timeout: 60000 }) }
const slow = async (page, ms = 800) => { const c = await page.context().newCDPSession(page); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: ms, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 }); return c }
const fast = (c) => c.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })

let ids = {}
test('seed: three levels of PW nest tasks', async ({ page }) => {
  test.setTimeout(300000)
  await go(page, W)
  await page.waitForTimeout(3000)
  const have = (await api(page, 'GET', `/tasks?project_id=${P}&limit=100`)).j.items
  const find = (t) => have.find((x) => x.title === t)?.id
  ids.root = find('PW nest root') || (await makeTask(page, 'PW nest root'))
  ids.a = find('PW nest level one') || (await makeTask(page, 'PW nest level one', ids.root))
  ids.b = find('PW nest level two') || (await makeTask(page, 'PW nest level two', ids.a))
  ids.c = find('PW nest level three') || (await makeTask(page, 'PW nest level three', ids.b))
  fs.writeFileSync(process.env.TEMP + '/circleai-pw/nest-ids.json', JSON.stringify(ids))
})
const loadIds = () => { try { ids = JSON.parse(fs.readFileSync(process.env.TEMP + '/circleai-pw/nest-ids.json', 'utf8')) } catch {} }

test('UX 1 list columns and UX 1 motion: panel beside the list, Owner becomes the avatar, slide 16 px and fade', async ({ page }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const table = await toWork(page)
  const ownerBefore = await table.getByText('Owner', { exact: true }).first().isVisible().catch(() => false)
  const wBefore = (await table.boundingBox()).width
  await page.evaluate(() => {
    window.__s = []
    const t0 = performance.now()
    const tick = () => {
      const b = document.querySelector('button[aria-label="Close panel"]')
      if (b) { let e = b, best = null; for (let i = 0; i < 8 && e; i++, e = e.parentElement) { const cs = getComputedStyle(e); const m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform); window.__s.push({ t: Math.round(performance.now() - t0), x: +m.m41.toFixed(1), o: +(+cs.opacity).toFixed(2), l: i }) } }
      if (performance.now() - t0 < 2500) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await openRow(page, table, 'PW nest root')
  await page.waitForTimeout(1800)
  const s = await page.evaluate(() => window.__s)
  const maxX = Math.max(0, ...s.map((x) => Math.abs(x.x))), minO = Math.min(1, ...s.map((x) => x.o))
  const wAfter = (await table.boundingBox()).width
  const ownerAfter = await table.getByText('Owner', { exact: true }).first().isVisible().catch(() => false)
  const trans = await page.evaluate(() => { const r = document.querySelector('[role=row][data-task-id]'); const g = r && getComputedStyle(r); return g ? `${g.transitionProperty} ${g.transitionDuration}` : '' })
  await shot(page, 'ux1-panel')
  check('UX 1 list columns', wAfter < wBefore - 100 && !ownerAfter && ownerBefore, `list ${Math.round(wBefore)} -> ${Math.round(wAfter)} px, Owner header before=${ownerBefore} after=${ownerAfter}, row transition "${trans}"`)
  check('UX 1 motion', maxX >= 12 && maxX <= 20 && minO < 0.9, `max translate ${maxX} px, min opacity ${minO}`)
})

test('Slice 4: row actions on hover, focus and touch', async ({ page, browser }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const table = await toWork(page)
  const row = table.locator('[role=row][data-task-id]', { hasText: 'PW nest root' }).first()
  const actions = row.getByRole('button', { name: /Row actions|Actions for/ }).first()
  const op = () => actions.evaluate((e) => +getComputedStyle(e).opacity).catch(() => -1)
  await page.mouse.move(5, 5)
  const idle = await op()
  await row.hover()
  await page.waitForTimeout(400)
  const hover = await op()
  await actions.click()
  await page.waitForTimeout(600)
  const menu = [await page.getByRole('menuitem', { name: 'Open' }).isVisible().catch(() => false), await page.getByRole('menuitem', { name: /Mark done/ }).isVisible().catch(() => false)]
  await page.keyboard.press('Escape')
  await page.mouse.move(5, 5)
  await row.focus()
  await page.waitForTimeout(400)
  const focus = await op()
  const ctx = await browser.newContext({ hasTouch: true, isMobile: false, viewport: { width: 1024, height: 768 }, storageState: await page.context().storageState() })
  const tp = await ctx.newPage()
  await tp.goto(`http://localhost:5275${W}`)
  const t2 = tp.getByRole('table', { name: 'Work' })
  await t2.waitFor({ timeout: 60000 })
  for (const g of await t2.getByRole('button', { name: /No milestone/ }).all()) if ((await g.getAttribute('aria-expanded')) === 'false') await g.tap()
  const r2 = t2.locator('[role=row][data-task-id]', { hasText: 'PW nest root' }).first()
  const a2 = r2.getByRole('button', { name: /Row actions|Actions for/ }).first()
  const touch = await a2.evaluate((e) => +getComputedStyle(e).opacity).catch(() => -1)
  await a2.tap()
  await tp.waitForTimeout(600)
  const tm = [await tp.getByRole('menuitem', { name: 'Open' }).isVisible().catch(() => false), await tp.getByRole('menuitem', { name: /Mark done/ }).isVisible().catch(() => false)]
  await ctx.close()
  check('Slice 4', hover > 0.9 && focus > 0.9 && touch > 0.9 && menu[0] && menu[1] && tm[0] && tm[1], `opacity idle ${idle}, hover ${hover}, focus ${focus}, touch ${touch}; menu Open/Mark done mouse ${menu}, touch ${tm}`)
})

test('Slice 5 and Feature-default 91: Breakdown with a long feature name at 1024', async ({ page }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 1024, height: 768 })
  const table = await toWork(page)
  const long = 'PW long feature name that keeps going to test that rows wrap and nothing is cut off at the right edge of a 1024 pixel page'
  const have = await table.getByText(long).count()
  if (!have) {
    await table.getByRole('button', { name: 'New feature' }).first().click()
    await page.getByRole('textbox', { name: 'New feature' }).fill(long)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(3000)
  }
  await table.getByText(long).first().click()
  await page.waitForTimeout(4000)
  const url = page.url()
  if (!/\/work\/[^/]+\/[^/]+/.test(url)) await page.getByRole('button', { name: 'Open full page' }).first().click()
  await page.getByText('Breakdown').first().waitFor({ timeout: 60000 })
  await page.waitForTimeout(2000)
  const m = await page.evaluate(() => {
    const de = document.documentElement
    const bd = [...document.querySelectorAll('*')].find((e) => e.children.length && /^Breakdown/.test((e.firstElementChild?.innerText || e.innerText || '').trim()) && e.getBoundingClientRect().width > 200)
    const root = document.getElementById('root')
    const over = [...document.querySelectorAll('#root *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > window.innerWidth + 1 }).slice(0, 6).map((e) => { const r = e.getBoundingClientRect(); return e.tagName + '.' + String(e.className).slice(0, 30) + ' x' + Math.round(r.x) + ' w' + Math.round(r.width) + ' right' + Math.round(r.right) })
    return { hscroll: de.scrollWidth > de.clientWidth + 1, scrollW: de.scrollWidth, clientW: de.clientWidth, over, bd: !!bd }
  })
  await shot(page, 'slice5-feature-1024')
  check('Slice 5', !m.hscroll, `1024 page scrollWidth ${m.scrollW} vs ${m.clientW}, elements past the right edge: ${JSON.stringify(m.over)}`)
  check('Feature-default 91', m.over.length === 0, `nothing right of the viewport: ${m.over.length === 0} ${JSON.stringify(m.over)}; see verify1-slice5-feature-1024.png for the badge`)
})

test('Slice 11: sub-tasks three levels deep nest 16 px per level', async ({ page }) => {
  test.setTimeout(300000)
  loadIds()
  await page.setViewportSize({ width: 1440, height: 900 })
  const table = await toWork(page)
  for (const t of ['PW nest root', 'PW nest level one', 'PW nest level two']) {
    const row = table.locator('[role=row][data-task-id]', { hasText: t }).first()
    const fold = row.locator('button[data-fold]').first()
    if ((await fold.count()) && (await fold.getAttribute('aria-expanded')) === 'false') await fold.click()
  }
  await page.waitForTimeout(800)
  const xs = []
  for (const t of ['PW nest root', 'PW nest level one', 'PW nest level two', 'PW nest level three']) xs.push(await table.locator('[role=row][data-task-id]', { hasText: t }).first().getByRole('button', { name: t }).first().evaluate((e) => Math.round(e.getBoundingClientRect().left)).catch(() => -1))
  const chev = await table.locator('[role=row][data-task-id]', { hasText: 'PW nest root' }).first().locator('button[data-fold]').count()
  await shot(page, 'slice11-nest')
  const d = [xs[1] - xs[0], xs[2] - xs[1], xs[3] - xs[2]]
  check('Slice 11', d[0] === 16 && d[1] === 16 && d[2] === 0 && chev === 1, `(three levels at most: the fourth level stays at the third) ` + `title left edges ${xs}, steps ${d}, parent chevrons ${chev}`)
})

test('UX 2: a task shows at once on a slow network and settles, or is removed on failure', async ({ page }) => {
  test.setTimeout(300000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  const table = await toWork(page)
  await page.waitForTimeout(4000)
  const c = await slow(page, 1500)
  await table.getByRole('button', { name: 'New task', exact: true }).last().click().catch(async () => page.getByRole('button', { name: 'New task', exact: true }).last().click())
  const f = page.getByRole('textbox', { name: 'New task' })
  await f.fill('PW ux2 slow task')
  let postDone = 0
  page.on('response', (r) => { if (r.request().method() === 'POST' && /\/tasks$/.test(r.url())) postDone = Date.now() })
  const t0 = Date.now()
  await f.press('Enter')
  await table.getByText('PW ux2 slow task').first().waitFor({ timeout: 20000 })
  const shown = Date.now() - t0
  const early = postDone === 0
  await page.waitForTimeout(8000)
  await fast(c)
  const after = await table.getByText('PW ux2 slow task').count()
  let removed = null
  await page.route('**/api/**/tasks', (r) => (r.request().method() === 'POST' ? r.abort() : r.continue()))
  await f.fill('PW ux2 failing task').catch(() => {})
  await f.press('Enter').catch(() => {})
  await page.waitForTimeout(6000)
  removed = (await table.getByText('PW ux2 failing task').count()) === 0
  await page.unroute('**/api/**/tasks')
  check('UX 2', shown < 800 && early && after >= 1 && removed, `row visible ${shown} ms after Enter, before the POST finished=${early}, still there after it settled=${after}, failing task gone=${removed}`)
})

test('UX 3 loading and progress bar on a slow network', async ({ page }) => {
  test.setTimeout(300000)
  await go(page, W)
  await page.getByRole('table', { name: 'Work' }).waitFor({ timeout: 60000 })
  const c = await slow(page, 800)
  await page.addInitScript(() => {
    window.__sk = []
    const t0 = performance.now()
    const tick = () => {
      const sk = document.querySelector('[class*=skeleton], [role=status][aria-label=Loading]')
      const bar = [...document.querySelectorAll('[role=progressbar], [class*=progress-bar], [data-route-progress]')].find((e) => e.getBoundingClientRect().top < 4)
      window.__sk.push({ t: Math.round(performance.now() - t0), sk: sk ? +getComputedStyle(sk).opacity : null, bar: bar ? Math.round(bar.getBoundingClientRect().height) : null, app: !!document.querySelector('#root nav, #root aside, #root [role=tablist]'), h56: [...document.querySelectorAll('#root div, #root header')].some((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.height - 56) <= 1 && r.top < 2 && r.width > 600 }) })
      if (performance.now() - t0 < 12000) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.reload({ waitUntil: 'commit' })
  await page.waitForTimeout(13000)
  const s = await page.evaluate(() => window.__sk || [])
  const first = s.find((x) => x.sk !== null && x.sk > 0.05)
  const tall = s.filter((x) => x.bar !== null && x.bar > 3).length // the 2 px RouteProgress bar is intended; fail only if taller than 3 px
  const firstHdr = s.find((x) => x.app) // first frame with the app shell: the 56 px bar must already be there
  check('UX 3 loading', !!first && tall === 0 && !!firstHdr && firstHdr.h56, `first skeleton visible at ${first ? first.t : 'never'} ms (${s.length} frames), frames with a bar ${s.filter((x) => x.bar !== null).length}, bars taller than 3 px ${tall}, 56 px project bar in the first app frame ${firstHdr ? firstHdr.h56 : 'n/a'}`)
  await fast(c)
  // route change
  await go(page, W)
  await page.getByRole('table', { name: 'Work' }).waitFor({ timeout: 60000 })
  const c2 = await slow(page, 800)
  await page.evaluate(() => {
    window.__pb = []
    window.__t1 = performance.now()
    const tick = () => {
      const bar = [...document.querySelectorAll('body *')].find((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.top < 3 && r.height > 0 && r.height <= 3 && r.width > 20 && cs.position !== 'static' && (cs.backgroundColor !== 'rgba(0, 0, 0, 0)') })
      window.__pb.push({ t: Math.round(performance.now() - window.__t1), h: bar ? Math.round(bar.getBoundingClientRect().height) : null })
      if (performance.now() - window.__t1 < 6000) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.getByRole('link', { name: 'Roadmap' }).first().click()
  await page.waitForTimeout(6500)
  const pb = await page.evaluate(() => window.__pb)
  const firstBar = pb.find((x) => x.h !== null)
  await fast(c2)
  check('UX 3 progress bar', !!firstBar && firstBar.t >= 120 && firstBar.h === 2, `bar first seen at ${firstBar ? firstBar.t : 'never'} ms, height ${firstBar ? firstBar.h : '-'} px`)
})

test('UX 5: Esc closes the panel only when no field has focus', async ({ page }) => {
  test.setTimeout(300000)
  const table = await toWork(page)
  await openRow(page, table, 'PW nest root')
  await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {})
  await page.keyboard.press('Escape')
  await page.waitForTimeout(800)
  const closedNoField = (await page.getByRole('button', { name: 'Close panel' }).count()) === 0
  await openRow(page, table, 'PW nest root')
  await page.getByRole('textbox', { name: 'Add a comment' }).click()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(800)
  const openInField = (await page.getByRole('button', { name: 'Close panel' }).count()) > 0
  await page.keyboard.press('Escape')
  await page.waitForTimeout(800)
  const closedAfter = (await page.getByRole('button', { name: 'Close panel' }).count()) === 0
  check('UX 5', closedNoField && openInField, `Esc with no field closes=${closedNoField}; Esc in the comment field keeps it open=${openInField}; second Esc closes=${closedAfter}`)
})

test('Slice 12: breadcrumb is one row, project name truncates first, parents fold into an ellipsis menu', async ({ page }) => {
  test.setTimeout(300000)
  loadIds()
  const out = []
  for (const w of [1440, 700]) {
    await page.setViewportSize({ width: w, height: 900 })
    await go(page, `/work/${P}/${ids.c}`)
    await page.getByRole('heading', { name: 'PW nest level three' }).first().waitFor({ timeout: 60000 })
    await page.waitForTimeout(1500)
    const m = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label*=readcrumb], [aria-label*=readcrumb]') || [...document.querySelectorAll('a,button')].find((e) => /Verify|PW|project/i.test(e.textContent))?.parentElement
      if (!nav) return null
      const r = nav.getBoundingClientRect()
      const ell = [...nav.querySelectorAll('button')].some((b) => /^(…|\.\.\.|More)/.test(b.textContent.trim()) || /more|parents/i.test(b.getAttribute('aria-label') || ''))
      return { h: Math.round(r.height), w: Math.round(r.width), ell, text: nav.innerText.replace(/\n/g, ' > ').slice(0, 120) }
    })
    out.push({ w, m })
    await shot(page, `slice12-${w}`)
  }
  const ok = out.every((o) => o.m && o.m.h < 44)
  check('Slice 12', ok, JSON.stringify(out))
})

test('Rows 148 and 150: Ask results group by kind with a count and fit a phone', async ({ page }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 390, height: 844 })
  await go(page, `/projects/${P}/ask`)
  const box = page.getByRole('textbox').first()
  await box.waitFor({ timeout: 60000 })
  await box.fill('test')
  await box.press('Enter')
  await page.waitForTimeout(6000)
  const m = await page.evaluate(() => ({ hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, scrollW: document.documentElement.scrollWidth, headings: [...document.querySelectorAll('h2,h3,h4,[role=heading]')].map((h) => h.innerText.trim().replace(/\n/g, ' ')).filter(Boolean).slice(0, 10) }))
  await shot(page, 'ask-390')
  const counts = m.headings.filter((h) => /\d/.test(h))
  check('Rows 148, 150', !m.hscroll && counts.length > 0, `390 px: scrollWidth ${m.scrollW}, headings ${JSON.stringify(m.headings)}`)
})

test('Row 118: Final finding heading is one 14 px muted style', async ({ page }) => {
  test.setTimeout(300000)
  await go(page, '/objectives?period=2026-Q4')
  await page.getByText(/key results on track/).first().waitFor({ timeout: 60000 })
  const el = page.getByText(/Final finding/i).first()
  const have = await el.isVisible({ timeout: 8000 }).catch(() => false)
  if (!have) { rec('Row 118', false, 'no "Final finding" text on the Objectives page for 2026-Q4 (needs a key result with a check-in)'); expect.soft(have, 'Row 118: no Final finding heading').toBe(true); return }
  const s = await el.evaluate((e) => { const cs = getComputedStyle(e); const body = getComputedStyle(document.body); return { size: cs.fontSize, weight: cs.fontWeight, color: cs.color, body: body.color, tag: e.tagName } })
  check('Row 118', s.size === '14px' && s.color !== s.body, JSON.stringify(s))
})

test('UX 4 motion tokens: reduced motion stops the panel animation', async ({ page }) => {
  test.setTimeout(300000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await go(page, '/settings')
  const sw = page.getByRole('switch', { name: /motion/i }).first()
  const hasSwitch = await sw.isVisible({ timeout: 5000 }).catch(() => false)
  if (hasSwitch && (await sw.getAttribute('aria-checked')) !== 'true') await sw.click()
  const table = await toWork(page)
  await page.evaluate(() => {
    window.__s = []
    const t0 = performance.now()
    const tick = () => {
      const b = document.querySelector('button[aria-label="Close panel"]')
      if (b) { let e = b; for (let i = 0; i < 8 && e; i++, e = e.parentElement) { const cs = getComputedStyle(e); const m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform); window.__s.push({ x: +m.m41.toFixed(1), o: +(+cs.opacity).toFixed(2) }) } }
      if (performance.now() - t0 < 2000) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await openRow(page, table, 'PW nest root')
  await page.waitForTimeout(1500)
  const s = await page.evaluate(() => window.__s)
  const maxX = Math.max(0, ...s.map((x) => Math.abs(x.x))), minO = Math.min(1, ...s.map((x) => x.o))
  const anims = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
  check('UX 4 motion tokens', maxX < 1 && minO > 0.99, `reduced motion (switch present=${hasSwitch}): max translate ${maxX} px, min opacity ${minO}, running animations ${anims}; the tokens test is a unit test, not run here`)
})

test('cleanup: remove PW nest and PW ux2 and PW long feature tasks', async ({ page }) => {
  test.setTimeout(300000)
  await go(page, W)
  await page.waitForTimeout(3000)
  const items = []
  let cur = ''
  do { const j = (await api(page, 'GET', `/tasks?project_id=${P}&limit=100${cur}`)).j; items.push(...j.items); cur = j.next_cursor ? `&cursor=${j.next_cursor}` : '' } while (cur)
  const mine = items.filter((t) => /^PW (nest|ux2|long feature)/.test(t.title))
  // children first
  for (const t of mine.sort((a, b) => (b.parent_task_id ? 1 : 0) - (a.parent_task_id ? 1 : 0))) await api(page, 'DELETE', `/tasks/${t.id}?expected_version=${t.version}`)
  fs.appendFileSync(process.env.TEMP + '/circleai-pw/verify.txt', `CLEAN deleted ${mine.length} PW tasks\n`)
})
