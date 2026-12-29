const { test, go, shared } = require('./helpers')
const fs = require('fs')
const out = (k, v) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/ws.txt', `## ${k}\n${typeof v === 'string' ? v : JSON.stringify(v)}\n`)
test('ws probe', async ({ page }) => {
  test.setTimeout(600000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  const t0 = Date.now(), T = () => Date.now() - t0, socks = [], cons = []
  page.on('websocket', (ws) => {
    const s = { url: ws.url().replace(/token=[^&]*/, 'token=X'), t0: T(), open: null, close: null, err: null, nav: null }
    socks.push(s)
    ws.on('socketerror', (e) => { s.err = String(e); s.errT = T() })
    ws.on('close', () => { s.close = T() })
    ws.on('framereceived', () => { s.open = s.open ?? T() })
  })
  page.on('console', (m) => { if (/WebSocket|ws:|wss:/.test(m.text())) cons.push({ t: T(), type: m.type(), text: m.text().slice(0, 200), url: m.location()?.url }) })
  const p = shared().project
  const mark = (n) => out(n, { t: T(), socks: socks.map((s) => ({ ...s })), cons: cons.splice(0) })
  await go(page, `/projects/${p}/work`)
  await page.waitForTimeout(15000); mark('A first load, 15 s')
  // (b) navigate away 300 ms after load
  for (const path of ['memory', 'work', 'memory', 'work']) {
    await page.goto(`/projects/${p}/${path}`, { waitUntil: 'commit' }).catch(() => {})
    await page.waitForTimeout(300)
    await page.goto('/', { waitUntil: 'commit' }).catch(() => {})
    await page.waitForTimeout(3000); mark(`B nav away at 300 ms after ${path}`)
  }
  await go(page, `/projects/${p}/memory`)
  await page.waitForTimeout(240000); mark('C idle 4 min on memory')
  socks.forEach((s) => s.open == null && s.close == null && (s.stillPending = true))
  out('summary', socks.map((s) => ({ ...s })))
})
