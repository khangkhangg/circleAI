// Read-only. Commit, UF02 (Home vs Workload numbers), WG01/WG02 (overdue counts).
const { test, signInAs } = require('./helpers')
const fs = require('fs'), path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('numbers', async ({ browser }) => {
  test.setTimeout(400_000)
  for (const role of ['owner', 'member1']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    const p = await ctx.newPage(); await signInAs(p, role)
    const api = (u) => p.evaluate(async (u) => { const r = await fetch(u, { credentials: 'same-origin' }); const t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch { return { s: r.status, t: t.slice(0, 200) } } }, u)
    const ws = (await api('/api/v1/workspaces')).j.find(w => w.name === 'Harbor & Finch').id
    const AI = `/ai/workspaces/${ws}`
    const wait = (n) => p.waitForTimeout(n)
    if (role === 'owner') {
      await p.goto(BASE + '/settings'); await wait(3000)
      log('COMMIT', (await p.locator('body').innerText()).replace(/\s+/g, ' ').match(/[0-9a-f]{7}/g))
      const w = await api(`${AI}/workload?period=week`)
      log('WL_STATUS', w.s); log('WL_KEYS', w.j && Object.keys(w.j))
      log('WL_MEMBERS', (w.j.members || []).map(m => ({ n: m.user && m.user.name, load: m.load, cap: m.capacity, counted: m.counted, od: m.overdue, keys: Object.keys(m).join(',') })))
      const P = await api(`${AI}/portfolio?period=2026-Q4`)
      for (const pr of (P.j.projects || []).slice(0, 8)) {
        const x = await api(`${AI}/workload?period=week&project_id=${pr.id}`)
        log('WLP ' + pr.name, (x.j.members || []).map(m => `${m.user && m.user.name}:${m.load}/${m.capacity}/od${m.overdue}`))
      }
      await p.goto(BASE + '/'); await wait(4000)
      await p.screenshot({ path: path.join(OUT, 'uf02-home.png') })
      log('HOME_TEAMLOAD', (await p.locator('[aria-label="Team load"]').first().innerText().catch(() => 'none')).replace(/\s+/g, ' '))
      await p.goto(BASE + '/workload'); await wait(4000)
      await p.screenshot({ path: path.join(OUT, 'uf02-workload.png') })
    } else {
      await p.goto(BASE + "/my-tasks"); await p.waitForFunction(() => !/Loading tasks/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {}); await wait(2500)
      await p.screenshot({ path: path.join(OUT, 'wg01-my-tasks-member1.png') })
      log('MYTASKS_HEADER', (await p.locator('main').first().innerText()).replace(/\s+/g, ' ').slice(0, 300))
      const bad = await p.getByRole('link', { name: /My tasks/ }).first().innerText().catch(() => '')
      log('SIDEBAR_MYTASKS', bad.replace(/\s+/g, ' '))
      const me = (await api('/api/v1/auth/me')).j
      const w = await api(`${AI}/workload?period=week`)
      log('WL_ME', (w.j.members || []).filter(m => m.user && m.user.user_id === (me.id || me.user_id)).map(m => ({ load: m.load, cap: m.capacity, od: m.overdue, keys: Object.keys(m).join(',') })))
      await p.goto(BASE + '/workload'); await wait(4000)
      await p.screenshot({ path: path.join(OUT, 'wg01-workload-member1.png') })
      log('WL_PAGE_OVERDUE', (await p.locator('body').innerText()).replace(/\s+/g, ' ').match(/Overdue \d+[^ ]*/g))
    }
    await ctx.close()
  }
})
