// Run: sh e2e/playwright/run.sh zz-recheck-c7faf74-cleanup
// Deletes only tasks, notes and archives only projects named "PW test 2026-12-26 ...".
const { test, signInAs } = require('./helpers')
const { api } = require('./zz-recheck-c7faf74-lib')

test('cleanup PW test 2026-12-26 leftovers', async ({ browser }) => {
  test.setTimeout(600_000)
  const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const page = await ctx.newPage()
  await signInAs(page, 'owner')
  const ws = (await api(page, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`
  const pl = (await api(page, 'GET', `${B}/projects`)).json
  const projects = (Array.isArray(pl) ? pl : pl.items || []).filter((p) => /^PW test 2026-12-26/.test(p.name || ''))
  let tasks = 0
  for (const p of projects) {
    const tl = (await api(page, 'GET', `${B}/projects/${p.id}/tasks`)).json
    for (const t of (Array.isArray(tl) ? tl : (tl && (tl.items || tl.tasks)) || [])) {
      if (/^PW test 2026-12-26/.test(t.title || '')) { const r = await api(page, 'DELETE', `${B}/tasks/${t.id}`); if (r.status < 300) tasks++ }
    }
    await api(page, 'PATCH', `/ai/workspaces/${ws}/projects/${p.id}/archive`, {})
  }
  console.log('CLEAN', JSON.stringify({ projects: projects.length, tasks }))
})
