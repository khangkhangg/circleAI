// UF02: own project + tasks named PW test 2026-12-26, archived/deleted at the end.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('uf02', async ({ browser }) => {
  test.setTimeout(400_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (m, u, b) => p.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, j, t: t.slice(0, 200) } }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).j.find(w => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`
  const me = (await api('GET', '/api/v1/auth/me')).j
  const pr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: 'PW test 2026-12-26 uf02', key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-26', access: 'workspace', guests: false, ai: 'off' })
  const pid = pr.j.id, tasks = []
  try {
    const st = (await api('GET', `${B}/projects/${pid}/statuses`)).j; const stid = (st.items || st)[0].id
    const mk = async (title, due, est) => { const r = await api('POST', `${B}/tasks`, { project_id: pid, status_id: stid, title: 'PW test 2026-12-26 ' + title, assignee_ids: [me.id], due_at: due + 'T12:00:00Z', estimate: est }); if (r.j && r.j.id) tasks.push(r.j.id); return r.s }
    const sumo = (m) => m && { load: m.load, cap: m.capacity, od: m.overdue, band: m.band, keys: Object.keys(m.user).join(',') }
    const read = async (label) => {
      const w = await api('GET', `${AI}/workload?period=week&project_id=${pid}`)
      const m = (w.j.members || []).find(x => x.user && (x.user.user_id === me.id || x.user.id === me.id || x.user.name === me.name || x.user.name === me.display_name))
      log('STEP ' + label, { s: w.s, from: w.j.from, to: w.j.to, me: sumo(m), names: (w.j.members || []).map(x => x.user.name) })
    }
    log('ME', Object.keys(me).join(','))
    await mk('late a', '2026-12-01', 5); await mk('late b', '2026-12-02', 5); await mk('late c', '2026-12-03', 5)
    await read('3 overdue x5 only')
    await mk('today', '2026-12-26', 2)
    await read('+ today x2')
    await mk('later in week', '2026-12-28', 3)
    await read('+ in-week x3')
    await p.goto(`${BASE}/projects/${pid}/home`); await p.waitForTimeout(6000)
    await p.screenshot({ path: path.join(OUT, 'uf02-home-project.png') })
    log('HOME_TEAMLOAD', (await p.locator('[aria-label="Team load"]').first().innerText().catch(() => 'none')).replace(/\s+/g, ' '))
    await p.goto(`${BASE}/workload?project=${pid}`); await p.waitForTimeout(6000)
    await p.screenshot({ path: path.join(OUT, 'uf02-workload-project.png') })
    log('WORKLOAD_ROWS', (await p.locator('ul[aria-label="Team load"] > li').allInnerTexts().catch(() => [])).map(t => t.replace(/\s+/g, ' ').slice(0, 120)))
  } finally {
    for (const id of tasks) await api('DELETE', `${B}/tasks/${id}`).catch(() => {})
    const d = await api('PATCH', `${AI}/projects/${pid}/archive`, {})
    log('CLEANUP', { tasks: tasks.length, archive: d.s })
  }
  await ctx.close()
})
