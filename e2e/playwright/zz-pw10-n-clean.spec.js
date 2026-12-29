const { test, signInAs } = require('./helpers')
test.use({ storageState: { cookies: [], origins: [] } })
test('clean', async ({ browser }) => {
  test.setTimeout(200000)
  const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } }); const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (m, u) => p.evaluate(async ([m, u]) => { const r = await fetch(u, { method: m, credentials: 'same-origin' }); const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, j, t: t.slice(0, 250) } }, [m, u])
  const ws = (await api('GET', '/api/v1/workspaces')).j.find(w => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`
  const old = await api('GET', `${B}/pages?limit=200`)
  console.log('M LIST', old.s, Object.keys(old.j || {}).join(','), old.t.slice(0, 100))
  const arr = (old.j && (old.j.items || old.j.pages)) || (Array.isArray(old.j) ? old.j : [])
  for (const x of arr) if (x.title === 'PW test 2026-12-26 menus') { const r = await api('DELETE', `${B}/pages/${x.id}?expected_version=${x.version}`); console.log('M DEL', x.id, r.s, r.t) }
  console.log('M N', arr.length)
})
