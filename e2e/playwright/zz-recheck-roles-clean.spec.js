// Removes only data named PW test 2026-12-26 left by zz-recheck-roles-a.
const { test, signInAs } = require('./helpers')
test.use({ storageState: { cookies: [], origins: [] } })
test('clean', async ({ page }) => {
  test.setTimeout(300_000)
  await signInAs(page, 'owner')
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json() } catch {} return { s: r.status, j } }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).j[0].id
  const B = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`
  const P = (await api('GET', `${AI}/portfolio?period=2026-Q4`)).j
  const mine = (P.projects || []).filter((p) => /^PW test 2026-12-26/.test(p.name))
  const out = { projects: mine.length, tasks: 0, objs: 0 }
  for (const p of mine) {
    const t = (await api('GET', `${B}/tasks?project_id=${p.id}&limit=100`)).j
    for (const x of (t && t.items) || []) if (/^PW test 2026-12-26/.test(x.title)) { await api('DELETE', `${B}/tasks/${x.id}?expected_version=${x.version}`); out.tasks++ }
    await api('PATCH', `${AI}/projects/${p.id}/archive`)
  }
  const O = (await api('GET', `${AI}/objectives?period=2026-Q4`)).j
  for (const ob of (O && (O.items || O.objectives)) || []) if (/^PW test 2026-12-26/.test(ob.name)) { await api('DELETE', `${AI}/objectives/${ob.id}`); out.objs++ }
  console.log('CLEAN', JSON.stringify(out))
})
