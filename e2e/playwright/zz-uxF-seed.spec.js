const { test, expect, go } = require('./helpers')
const fs = require('fs'), os = require('os'), path = require('path')
const DAY = 86_400_000
const day = (n) => `${new Date(Date.now() + n * DAY).toLocaleDateString('en-CA')}T12:00:00Z`
const out = path.join(os.tmpdir(), 'circleai-pw', 'uxF.json')

async function call(page, method, url, data) {
  const r = await page.request.fetch(url, { method, data, headers: { Origin: 'http://localhost:5275' }, timeout: 120000 })
  expect(r.status(), `${method} ${url} ${await r.text()}`).toBeLessThan(400)
  return r.status() === 204 ? null : r.json().catch(() => null)
}

// Seeds the UX test F project: UX test 2026-12-25. Delete with the cleanup test at the end.
test('uxF seed', async ({ page }) => {
  test.setTimeout(600_000)
  await go(page, '/projects')
  const all = await call(page, 'GET', '/api/v1/workspaces')
  const ws = (all.items || all).find((w) => w.name === 'Harbor & Finch') ?? (all.items || all)[0]
  const root = `/api/v1/workspaces/${ws.id}`
  const members = (await call(page, 'GET', `${root}/members`)).items
  const stamp = 'UX test 2026-12-25'
  const key = Array.from({ length: 4 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join('')
  const project = (await call(page, 'POST', `${root}/projects`, { name: `${stamp} Load`, key, color: '#5e6ad2' })).id
  const base = `${root}/projects/${project}`
  const m1 = (await call(page, 'POST', `${base}/milestones`, { name: `${stamp} M1 Beta`, target_at: day(14) })).id
  const m2 = (await call(page, 'POST', `${base}/milestones`, { name: `${stamp} M2 Launch`, target_at: day(60) })).id
  const st = await call(page, 'GET', `${base}/statuses`)
  const status_id = (st.items ?? st)[0].id
  const ids = []
  const mk = async (title, who, due, extra = {}) => {
    const t = await call(page, 'POST', `${root}/tasks`, { project_id: project, status_id, title, assignee_ids: who ? [who] : [], due_at: day(due), milestone_id: m1, ...extra })
    ids.push(t.id)
    return t.id
  }
  const me = members[0].user_id
  const other = members.find((m) => m.user_id !== me).user_id
  for (let i = 1; i <= 8; i++) await mk(`${stamp} Overload ${i}`, me, i % 5)
  await mk(`${stamp} Overdue one`, me, -3)
  await mk(`${stamp} Spare ${1}`, other, 3)
  await mk(`${stamp} Unassigned`, null, 4)
  fs.writeFileSync(out, JSON.stringify({ ws: ws.id, project, key, m1, m2, ids, members: members.map((m) => [m.user_id, m.name ?? m.display_name]) }))
  console.log('UXF', JSON.stringify({ project, key, tasks: ids.length, members: members.length }))
})
