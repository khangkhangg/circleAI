const { test, go, shared } = require('./helpers')
const fs = require('fs')
const DIR = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-17-run8634'
fs.mkdirSync(DIR, { recursive: true })
const log = (k, v) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/r8.txt', `## ${k}\n${JSON.stringify(v)}\n`)
const findProject = (page, re) => page.evaluate(async ([src, ws]) => {
  const j = await (await fetch(`/api/v1/workspaces/${ws}/projects?limit=100`, { credentials: 'include' })).json()
  const p = j.items.find((x) => new RegExp(src).test(x.name)); return p && p.id
}, [re.source, shared().canvas.workspace])

const home = () => {
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 }
  const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), Math.round(b.right)] }
  const secs = [...document.querySelectorAll('section')].filter(vis)
  const sec = (n) => secs.find((s) => (s.querySelector('h2,h3,[role=heading]')?.textContent || '').trim().startsWith(n))
  const rowsOf = (s) => {
    const h = s.querySelector('h2,h3,[role=heading]'); const sr = s.getBoundingClientRect(); const rows = new Map()
    for (const e of [...s.querySelectorAll('*')].filter((x) => vis(x) && ((x.children.length === 0 && x.textContent.trim()) || x.tagName === 'BUTTON' && /^Actions for/.test(x.getAttribute('aria-label') || '') || (R(x)[3] >= 6 && R(x)[3] <= 10 && R(x)[2] >= 40 && R(x)[2] <= 130 && !(x.parentElement && R(x.parentElement)[3] <= 10))))) {
      let p = e, row = null
      while (p && p !== s) { const r = R(p); if (h && p.contains(h)) break; if (r[3] >= 28 && r[3] <= 80 && r[2] >= sr.width * 0.8) { row = p; break } p = p.parentElement }
      if (!row) continue
      const k = R(row)[1]; if (!rows.has(k)) rows.set(k, { row: R(row), items: [] })
      rows.get(k).items.push([e.tagName === 'BUTTON' ? '[menu]' : (e.textContent.trim().slice(0, 18) || '[bar]'), ...R(e).slice(0, 3), R(e)[4], e.tagName === 'BUTTON' ? +getComputedStyle(e).opacity : undefined])
    }
    return [...rows.values()]
  }
  const out = { vw: innerWidth, hscroll: document.documentElement.scrollWidth > innerWidth, secs: secs.map((s) => ({ n: (s.querySelector('h2,h3')?.textContent || '').trim().slice(0, 20), r: R(s), fs: s.querySelector('h2,h3') && getComputedStyle(s.querySelector('h2,h3')).fontSize })) }
  for (const n of ['Slipping', 'Milestones', 'Scope', 'Since', 'Final', 'Needs', 'Objectives']) { const s = sec(n); if (s) out[n] = rowsOf(s).slice(0, 14) }
  const sl = sec('Slipping')
  if (sl) { const t = sl.innerText; out.overdueDates = (t.match(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w{3}\b/g) || []).length; out.overduePills = [...sl.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Overdue \d+/.test(e.textContent.trim())).length; out.overduePillWrapped = [...sl.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Overdue \d+/.test(e.textContent.trim()) && R(e)[3] > 24).length; out.slipRight = [...new Set(rowsOf(sl).map((r) => r.row[4]))] }
  const h1 = document.querySelector('h1'); out.h1 = h1 && R(h1)
  out.chipsFirstScreen = [...document.querySelectorAll('#root *')].filter((e) => vis(e) && e.children.length === 0 && /^(At risk|Not started|Started|On track|Done|Late|Missed|Met|Overdue \d+.*)$/.test(e.textContent.trim()) && R(e)[1] < innerHeight).length
  out.barsAll = [...document.querySelectorAll('#root section *')].filter((e) => vis(e) && R(e)[3] >= 4 && R(e)[3] <= 12 && R(e)[2] >= 40 && R(e)[2] <= 400 && /rounded|bg-/.test(String(e.className))).map((e) => [R(e)[3], String(e.className).split(' ').filter((c) => /^bg-|rounded/.test(c)).join(' ').slice(0, 40)]).reduce((m, x) => { const k = x[0] + '|' + x[1]; m[k] = (m[k] || 0) + 1; return m }, {})
  const top = document.querySelector('main, #root')
  out.header = [...top.querySelectorAll('*')].filter((e) => vis(e) && R(e)[1] < 230 && R(e)[1] > 60 && e.children.length === 0 && e.textContent.trim()).slice(0, 14).map((e) => [e.textContent.trim().slice(0, 30), ...R(e)])
  out.headerBar = [...top.querySelectorAll('*')].filter((e) => vis(e) && R(e)[1] < 230 && R(e)[3] >= 6 && R(e)[3] <= 10 && R(e)[2] > 100).slice(0, 2).map(R)
  return out
}
test('0 version', async ({ page }) => {
  await go(page, '/settings'); await page.waitForTimeout(5000)
  log('version', { v: (await page.locator('body').innerText()).match(/CircleAI v[^\n]*/)?.[0], bundle: await page.evaluate(() => [...document.scripts].map((s) => s.src.replace(/.*\//, '')).join(',')) })
})
for (const [label, re] of [['hotel', /^PW sim Hotel PMS/], ['meridian', /Meridian/]]) {
  for (const w of [1440, 1024, 390]) {
    test(`home ${label} ${w}`, async ({ page }) => {
      test.setTimeout(300000)
      test.info().annotations.push({ type: 'expects-failed-requests' })
      await page.setViewportSize({ width: w, height: 900 })
      await go(page, '/projects'); await page.waitForTimeout(3000)
      const id = await findProject(page, re)
      await page.goto(`/projects/${id}/home`, { waitUntil: 'commit' }).catch(() => {})
      await page.waitForTimeout(10000)
      log(`home ${label}-${w}`, await page.evaluate(home))
      if (w === 1440) {
        const kr = page.locator('section').filter({ hasText: /Final finding|Key results/ }).locator('[role=row], div').filter({ hasText: /Last check-in|check-in/ }).first()
        const link = page.getByRole('link', { name: /Add a check-in/ }).or(page.getByRole('button', { name: /Add a check-in/ })).first()
        const before = await link.count() ? await link.evaluate((e) => getComputedStyle(e).opacity).catch(() => null) : 'none'
        if (await kr.count()) { await kr.hover(); await page.waitForTimeout(400) }
        const after = await link.count() ? await link.evaluate((e) => getComputedStyle(e).opacity).catch(() => null) : 'none'
        log(`kr hover ${label}`, { before, after })
      }
      await page.setViewportSize({ width: w, height: w === 390 ? 5600 : 4200 }); await page.waitForTimeout(9000)
      await page.screenshot({ path: `${DIR}/home-${label}-${w}.png` })
    })
  }
}
const roadmap = () => {
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 }
  const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
  const scale = [...document.querySelectorAll('button, [role=tab], [role=radio]')].filter((e) => vis(e) && /^(Weeks|Months|Quarter)$/.test(e.textContent.trim())).map((e) => [e.textContent.trim(), e.getAttribute('aria-pressed'), e.getAttribute('aria-selected'), e.getAttribute('data-state'), getComputedStyle(e).backgroundColor, getComputedStyle(e).fontWeight])
  const labels = [...document.querySelectorAll('#root *')].filter((e) => vis(e) && e.children.length === 0 && /^(February 2027|Launch 25 May|.*off chart)/.test(e.textContent.trim())).map((e) => [e.textContent.trim().slice(0, 30), ...R(e)])
  const overlap = (() => { let n = 0; for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) { const a = labels[i], b = labels[j]; if (a[1] < b[1] + b[3] && b[1] < a[1] + a[3] && a[2] < b[2] + b[4] && b[2] < a[2] + a[4]) n++ } return n })()
  const thin = [...document.querySelectorAll('#root *')].filter((e) => vis(e) && R(e)[3] >= 4 && R(e)[3] <= 10 && R(e)[2] > 40 && /rounded|bg-/.test(String(e.className))).length
  const diamonds = [...document.querySelectorAll('#root *')].filter((e) => vis(e) && /rotate-45|diamond/i.test(String(e.className))).length
  const exp = [...document.querySelectorAll('[aria-expanded]')].filter(vis).map((e) => [(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 28), e.getAttribute('aria-expanded')]).filter((x) => /sim|Discovery|Reservations/.test(x[0]))
  const names = [...document.querySelectorAll('#root *')].filter((e) => vis(e) && e.children.length === 0 && /^PW sim (Discovery|Reservations|Create a booking|Design)$/.test(e.textContent.trim())).map((e) => [e.textContent.trim(), R(e)[0]])
  return { scale, labels, overlap, thin, diamonds, exp, names }
}
for (const w of [1440, 1024]) {
  test(`roadmap ${w} first visit`, async ({ page }) => {
    test.setTimeout(300000)
    test.info().annotations.push({ type: 'expects-failed-requests' })
    await page.setViewportSize({ width: w, height: 900 })
    await go(page, '/projects'); await page.waitForTimeout(3000)
    const id = await findProject(page, /^PW sim Hotel PMS/)
    await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (/scale|roadmap|zoom|circleai/i.test(k)) localStorage.removeItem(k) })
    await page.goto(`/projects/${id}/roadmap`, { waitUntil: 'commit' }).catch(() => {})
    await page.waitForTimeout(12000)
    log(`roadmap ${w}`, await page.evaluate(roadmap))
    await page.setViewportSize({ width: w, height: 1500 }); await page.waitForTimeout(3000)
    await page.screenshot({ path: `${DIR}/roadmap-${w}.png` })
  })
}
for (const name of ['work', 'notes', 'docs', 'chat']) {
  test(`shift ${name}`, async ({ page }) => {
    test.setTimeout(700000)
    test.info().annotations.push({ type: 'expects-failed-requests' })
    const P = shared().canvas.project
    const path = { work: `/projects/${P}/work`, notes: `/projects/${P}/notes`, docs: '/docs', chat: '/chat' }[name]
    await page.addInitScript(() => {
      const d = (n) => { const c = typeof n.className === 'string' ? n.className : ''; return String(n.nodeName).toLowerCase() + '.' + c.split(/\s+/).filter(Boolean).slice(0, 3).join('.') }
      window.__ev = { total: 0, shifts: [] }
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; window.__ev.total += e.value; window.__ev.shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(3), s: (e.sources || []).slice(0, 4).map((x) => ({ n: d(x.node || document.body) + ' "' + ((x.node && x.node.textContent) || '').trim().slice(0, 20) + '"', prev: [x.previousRect.x, x.previousRect.y, x.previousRect.width, x.previousRect.height].map(Math.round), cur: [x.currentRect.x, x.currentRect.y, x.currentRect.width, x.currentRect.height].map(Math.round) })) }) } }).observe({ type: 'layout-shift', buffered: true })
    })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 800, downloadThroughput: (200 * 1024) / 8, uploadThroughput: (200 * 1024) / 8 })
    await page.goto(path, { waitUntil: 'commit' }).catch(() => {})
    let loaded = 0
    for (let i = 0; i < 70; i++) {
      await page.waitForTimeout(5000)
      if (await page.evaluate(() => !!document.querySelector('#root nav, #root [role=tablist], #root h1, #root main')).catch(() => false)) { loaded++; if (loaded > 4) break }
    }
    await page.waitForTimeout(8000)
    log(`shift ${name}`, await page.evaluate(() => window.__ev).catch(() => null))
  })
}
for (const [label, re] of [['hotel', /^PW sim Hotel PMS/], ['meridian', /Meridian/]]) {
  test(`fill ${label}`, async ({ page }) => {
    test.setTimeout(300000)
    test.info().annotations.push({ type: 'expects-failed-requests' })
    await go(page, '/projects'); await page.waitForTimeout(3000)
    const id = await findProject(page, re)
    await page.addInitScript(() => { window.__tl = []; const t0 = performance.now(); let last = ''; const tick = () => { const secs = document.querySelectorAll('section').length; const sk = document.querySelector('[class*=skeleton], [role=status][aria-label=Loading]') ? 1 : 0; const st = `${secs}/${sk}`; if (st !== last) { window.__tl.push([Math.round(performance.now() - t0), secs, sk]); last = st } if (performance.now() - t0 < 40000) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
    const runs = []
    for (let i = 0; i < 3; i++) {
      await page.goto(`/projects/${id}/home`, { waitUntil: 'commit' }).catch(() => {})
      await page.waitForTimeout(22000)
      const tl = await page.evaluate(() => window.__tl)
      runs.push({ first: (tl.find((e) => e[1] >= 1) || [])[0], all: (tl.filter((e) => e[2] === 0).pop() || [])[0], final: tl.length ? tl[tl.length - 1][1] : 0 })
      await page.goto('about:blank')
    }
    log(`fill ${label}`, runs)
  })
}
