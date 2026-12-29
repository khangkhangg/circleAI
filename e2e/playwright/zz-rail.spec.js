const { test, go, shared } = require('./helpers')
const fs = require('fs')
const log = (k, v) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/rail.txt', `## ${k}\n${JSON.stringify(v)}\n`)
const snap = () => {
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 }
  const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
  const asides = [...document.querySelectorAll('aside, nav, [class*=rail], [class*=Rail], [class*=sidebar]')].filter((e) => e.getBoundingClientRect().x < 5).map((e) => ({ tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 90), rect: R(e), label: e.getAttribute('aria-label') }))
  const side = document.querySelector('aside') || document.querySelector('nav')
  const kids = side ? [...side.children].map((c) => ({ tag: c.tagName.toLowerCase(), cls: String(c.className).slice(0, 80), rect: R(c) })) : null
  const newProject = [...document.querySelectorAll('#root *')].filter((e) => e.children.length === 0 && /^New project$/.test(e.textContent.trim())).map((e) => R(e))
  return { t: Math.round(performance.now()), innerWidth, sideWidth: side ? R(side)[2] : null, asides, kids, newProject, header: !!document.querySelector('#root [role=tablist], #root nav a[href*=work]'), ls: window.__ev ? window.__ev.shifts.map((s) => ({ t: s.t, v: s.v, s: s.s.map((x) => [x.n.slice(0, 40), x.prev, x.cur]) })) : null }
}
for (const [w, h] of [[1600, 900], [1440, 900], [1280, 800]]) {
  test(`rail check ${w}x${h}`, async ({ page }) => {
    test.setTimeout(700000)
    test.info().annotations.push({ type: 'expects-failed-requests' })
    await page.setViewportSize({ width: w, height: h })
    await page.addInitScript(() => {
      const d = (n) => { const c = typeof n.className === 'string' ? n.className : ''; return String(n.nodeName).toLowerCase() + '.' + c.split(/\s+/).filter(Boolean).slice(0, 3).join('.') }
      window.__ev = { total: 0, shifts: [] }
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; window.__ev.total += e.value; window.__ev.shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(3), s: (e.sources || []).slice(0, 4).map((x) => ({ n: d(x.node || document.body) + ' "' + ((x.node && x.node.textContent) || '').trim().slice(0, 20) + '"', prev: [x.previousRect.x, x.previousRect.y, x.previousRect.width, x.previousRect.height].map(Math.round), cur: [x.currentRect.x, x.currentRect.y, x.currentRect.width, x.currentRect.height].map(Math.round) })) }) } }).observe({ type: 'layout-shift', buffered: true })
    })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 800, downloadThroughput: (200 * 1024) / 8, uploadThroughput: (200 * 1024) / 8 })
    const t0 = Date.now()
    await page.goto(`/projects/${shared().project}/work`, { waitUntil: 'commit' }).catch(() => {})
    const out = {}
    for (const at of [100, 125, 130, 140, 150, 170]) {
      const wait = at * 1000 - (Date.now() - t0)
      if (wait > 0) await page.waitForTimeout(wait)
      out[`${at}s`] = await page.evaluate(snap).catch((e) => String(e).slice(0, 80))
    }
    log(`rail ${w}x${h}`, out)
  })
}
