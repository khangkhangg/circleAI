const { test, signInAs } = require('./helpers')
test.use({ storageState: { cookies: [], origins: [] } })
test('sweep3-clean', async ({ browser }) => {
  const ctx = await browser.newContext(); const p = await ctx.newPage(); await signInAs(p, 'owner')
  const r = await p.evaluate(async () => {
    await new Promise(r => setTimeout(r, 20000)); const out = []; const wr = await fetch('/api/v1/workspaces'); const ws = await wr.json().catch(() => ({})); if (wr.status !== 200) return { st: wr.status }; const w = (ws.items || ws)[0].id
    const pg = await (await fetch(`/api/v1/workspaces/${w}/pages`)).json(); const L = pg.items || pg
    for (const x of L.filter(x => /^UX test 2026-12-27/.test(x.title))) { const g = await (await fetch(`/api/v1/workspaces/${w}/pages/${x.id}`)).json(); const v = g.version ?? g.rev ?? (g.page && g.page.version); out.push(Object.keys(g).slice(0,12).join(',') + ' v=' + v); const d = await fetch(`/api/v1/workspaces/${w}/pages/${x.id}?expected_version=${v}`, { method: 'DELETE', credentials: 'same-origin' }); out.push([x.id, d.status, (await d.text()).slice(0, 200)]) }
    return { n: L.length, out }
  }); console.log('M ' + JSON.stringify(r))
})
