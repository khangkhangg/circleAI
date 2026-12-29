// Read-only. WG01 and WG02 for member1 and owner: My tasks header, sidebar badge, load card, Workload row.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('wg', async ({ browser }) => {
  test.setTimeout(560_000)
  for (const role of ['member1', 'owner']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    const p = await ctx.newPage(); await signInAs(p, role)
    const api = (u) => p.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json(), u)
    const ws = (await api('/api/v1/workspaces')).find(w => w.name === 'Harbor & Finch').id
    const AI = `/ai/workspaces/${ws}`
    const me = await api('/api/v1/auth/me')
    await p.goto(BASE + '/my-tasks')
    await p.waitForFunction(() => /\\d+ open/.test(document.body.innerText), null, { timeout: 200000 }).catch(() => {})
    await p.waitForTimeout(2500)
    await p.screenshot({ path: path.join(OUT, `wg01-my-tasks-${role}.png`) })
    const txt = (await p.locator('main').first().innerText()).replace(/\s+/g, ' ')
    log(role + ' HEADER', txt.slice(0, 220))
    log(role + ' SIDEBAR', (await p.locator('nav, aside').first().innerText()).replace(/\s+/g, ' ').match(/My tasks \d+/g))
    const w = await api(`${AI}/workload?period=week`)
    log(role + ' WL_JSON', (w.members || []).filter(m => m.user.id === me.id || m.user.name === me.display_name).map(m => ({ n: m.user.name, load: m.load, cap: m.capacity, od: m.overdue })))
    await p.goto(BASE + '/workload'); await p.waitForFunction(() => document.querySelector('ul[aria-label="Team load"]'), null, { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(2500)
    await p.screenshot({ path: path.join(OUT, `wg01-workload-${role}.png`) })
    log(role + ' WL_ROWS', (await p.locator('ul[aria-label="Team load"] > li').allInnerTexts().catch(() => [])).map(t => t.replace(/\s+/g, ' ').slice(0, 90)))
    await ctx.close()
  }
})
