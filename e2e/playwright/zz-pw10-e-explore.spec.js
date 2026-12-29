// Read-only exploration: objectives page, work list, roadmap (no writes).
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('explore', async ({ browser }) => {
  test.setTimeout(400_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (u) => p.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json(), u)
  const ws = (await api('/api/v1/workspaces')).find(w => w.name === 'Harbor & Finch').id
  const AI = `/ai/workspaces/${ws}`
  const P = await api(`${AI}/portfolio?period=2026-Q4`)
  log('PROJECTS', P.projects.map(x => x.name + ':' + x.id).slice(0, 12))
  const O = await api(`${AI}/objectives?period=2026-Q4`)
  log('OBJ', (O.objectives || O.items || O).slice(0, 5).map(o => ({ n: o.name, kr: (o.key_results || []).map(k => k.name + ':' + k.id).slice(0, 2) })))
  await p.goto(BASE + '/objectives'); await p.waitForTimeout(6000)
  await p.screenshot({ path: path.join(OUT, 'explore-objectives.png') })
  log('OBJ_BUTTONS', await p.evaluate(() => [...document.querySelectorAll('main button, main a')].map(e => (e.getAttribute('aria-label') || e.innerText).trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean).slice(0, 40)))
  await ctx.close()
})
