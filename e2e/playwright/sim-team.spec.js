// "Team working together" seed for the PW sim Hotel PMS project. API only, idempotent, tags everything "PW sim". Deletes nothing.
// Run: sh e2e/playwright/run.sh sim-team   (project and workspace come from sim-hotel.json)
const { test, go, sim, step, api } = require('./sim-lib')
const fs = require('fs'), os = require('os'), path = require('path')
const T = require('../sim/team-seed')
const hotel = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'circleai-pw', 'sim-hotel.json'), 'utf8'))
const s = sim('team')
test.setTimeout(1_800_000)
const ws = hotel.ids.ws, pid = hotel.ids.project
const B = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`

async function allTasks(page) {
  let all = [], cursor = ''
  do { const r = await api(page, 'GET', `${B}/tasks?project_id=${pid}&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`); all = all.concat(r.items); cursor = r.next_cursor } while (cursor)
  return all
}
async function counts(page) {
  const t = await allTasks(page)
  const ms = (await api(page, 'GET', `${B}/projects/${pid}/milestones`)).items
  const kids = t.filter((x) => x.parent_task_id)
  const parentIds = new Set(kids.map((x) => x.parent_task_id))
  const features = t.filter((x) => !x.parent_task_id && parentIds.has(x.id))
  const ctx = await api(page, 'GET', `${AI}/projects/${pid}/context`).catch(() => ({}))
  const dec = await api(page, 'GET', `${AI}/projects/${pid}/decisions`).catch(() => ({}))
  const c = {
    tasks: t.length, withDescription: t.filter((x) => x.description).length, withAssignee: t.filter((x) => (x.assignee_ids || []).length).length,
    withDue: t.filter((x) => x.due_at).length, withLabel: t.filter((x) => (x.label_ids || []).length).length, withPriority: t.filter((x) => x.priority && x.priority !== 'none').length,
    subTasksOfTasks: kids.filter((x) => !features.some((f) => f.id === x.parent_task_id)).length, features: features.length,
    perMilestone: ms.map((m) => [m.name.replace('PW sim ', ''), t.filter((x) => x.milestone_id === m.id).length, (m.target_at || '').slice(0, 10)]),
    contextEntries: JSON.stringify(ctx).split('"id"').length - 1, decisions: (dec.decisions || []).length,
  }
  return c
}
const log = (k, v) => console.log(`TEAM ${k} ${JSON.stringify(v)}`)

test('team seed', async ({ page }) => {
  test.info().annotations.push({ type: 'expects-failed-requests' })
  await go(page, '/projects')
  if (!s.state.before) { s.state.before = await counts(page); s.save() }
  log('before', s.state.before)

  const members = (await api(page, 'GET', `${B}/members`)).items
  const me = members[0].user_id
  const ms = (await api(page, 'GET', `${B}/projects/${pid}/milestones`)).items.sort((a, b) => a.target_at.localeCompare(b.target_at))

  await step(s, page, 'labels', 'api', async () => {
    const have = (await api(page, 'GET', `${B}/labels`)).items.filter((l) => l.project_id === pid).map((l) => l.name)
    s.state.ids.labels = s.state.ids.labels || {}
    const all = (await api(page, 'GET', `${B}/labels`)).items
    for (const r of T.roles) {
      const old = all.find((l) => l.name === r.label && l.project_id === pid)
      s.state.ids.labels[r.key] = old ? old.id : (await api(page, 'POST', `${B}/projects/${pid}/labels`, { name: r.label, color: '#3366cc' })).id
    }
  })

  await step(s, page, 'milestone dates, 2 late', 'api', async () => {
    const today = new Date().toISOString().slice(0, 10)
    const want = T.milestoneDates(today)
    for (const [i, m] of ms.entries()) if (m.target_at.slice(0, 10) !== want[i]) await api(page, 'PUT', `${AI}/projects/${pid}/milestones/${m.id}/date`, { date: want[i], note: 'PW sim team seed: dates set from today, 2 late' })
  })

  await step(s, page, 'task details bulk', 'api', async () => {
    const tasks = (await allTasks(page)).filter((t) => t.title.startsWith('PW sim') && !(t.description || '').startsWith(T.MARK))
    const msNow = (await api(page, 'GET', `${B}/projects/${pid}/milestones`)).items.sort((a, b) => a.target_at.localeCompare(b.target_at))
    const parents = Object.fromEntries(tasks.map((t) => [t.id, t]))
    const featureTitle = (t) => (parents[t.parent_task_id] || {}).title || t.title
    const updates = []
    const idx = {}
    for (const t of tasks) {
      const mi = Math.max(0, msNow.findIndex((m) => m.id === t.milestone_id)), m = msNow[mi]
      const prev = mi ? msNow[mi - 1].target_at.slice(0, 10) : T.day(m.target_at.slice(0, 10), -21)
      const n = (idx[mi] = (idx[mi] || 0) + 1)
      const span = Math.max(1, Math.round((Date.parse(m.target_at) - Date.parse(prev)) / 864e5) - 1)
      const role = T.roleOf(featureTitle(t))
      updates.push({ id: t.id, expected_version: t.version, description: T.description(t.title, featureTitle(t), role, m.name), priority: T.priorities[n % T.priorities.length],
        label_ids: [s.state.ids.labels[role]], assignee_ids: [me], due_start_at: `${prev}T12:00:00.000Z`, due_at: `${T.day(prev, 1 + (n % span))}T12:00:00.000Z` })
    }
    for (let i = 0; i < updates.length; i += 50) await api(page, 'POST', `${B}/tasks/bulk`, { updates: updates.slice(i, i + 50) })
    log('detailed', updates.length)
  })

  await step(s, page, 'sub-tasks', 'api', async () => {
    const tasks = await allTasks(page)
    const have = new Set(tasks.map((t) => t.title))
    const statusId = (await api(page, 'GET', `${B}/projects/${pid}/statuses`)).items[0].id
    const parentIds = new Set(tasks.filter((t) => t.parent_task_id).map((t) => t.parent_task_id))
    const featureIds = new Set(tasks.filter((t) => !t.parent_task_id && parentIds.has(t.id)).map((t) => t.id))
    const byFeature = {}
    for (const t of tasks) if (featureIds.has(t.parent_task_id)) (byFeature[t.parent_task_id] = byFeature[t.parent_task_id] || []).push(t)
    let made = 0
    for (const kids of Object.values(byFeature)) for (const t of kids.slice(0, 2)) for (const title of T.subTasks(t.title).slice(0, 3 + (made % 2))) {
      if (have.has(title)) continue
      await api(page, 'POST', `${B}/tasks`, { project_id: pid, status_id: statusId, title, parent_task_id: t.id, assignee_ids: [me], priority: 'medium', description: `${T.MARK}\nSub-task of ${t.title}.\nAcceptance: done when the parent line is true.` }); made++
    }
    log('sub-tasks made', made)
  })

  await step(s, page, 'blocked links', 'api', async () => {
    const tasks = (await allTasks(page)).filter((t) => t.title.startsWith('PW sim') && !t.parent_task_id === false)
    const pick = tasks.slice(20, 44)
    let made = 0, lastErr = ''
    for (let i = 0; i + 1 < pick.length; i += 2) {
      let ok = false
      for (const body of [{ type: 'blocks', related_task_id: pick[i + 1].id }, { type: 'blocks', task_id: pick[i + 1].id }, { kind: 'blocks', related_task_id: pick[i + 1].id }]) {
        try { await api(page, 'POST', `${B}/tasks/${pick[i].id}/relations`, body); ok = true; break } catch (e) { lastErr = e.message.slice(0, 200) }
      }
      if (ok) made++
    }
    log('blocked links', made); if (!made) throw new Error(`no relation body worked: ${lastErr}`)
  })

  await step(s, page, 'comments 40', 'api', async () => {
    const tasks = (await allTasks(page)).filter((t) => t.title.startsWith('PW sim')).slice(50, 90)
    for (const [i, t] of tasks.entries()) { const [r, text] = T.comments[i % T.comments.length]; await api(page, 'POST', `${B}/tasks/${t.id}/comments`, { body: `PW sim ${T.roles.find((x) => x.key === r).name}: ${text}` }) }
  })

  await step(s, page, 'context 6', 'api', async () => {
    const have = JSON.stringify(await api(page, 'GET', `${AI}/projects/${pid}/context`))
    for (const [section, text] of T.contextEntries) if (!have.includes(text)) await api(page, 'POST', `${AI}/projects/${pid}/context`, { section, text })
  })

  await step(s, page, 'decisions 5', 'api', async () => {
    const have = JSON.stringify(await api(page, 'GET', `${AI}/projects/${pid}/decisions`))
    for (const [title, why] of T.decisions) if (!have.includes(title)) await api(page, 'POST', `${AI}/projects/${pid}/decisions`, { title, why })
  })

  await step(s, page, 'PRD pages 6', 'api', async () => {
    const have = JSON.stringify(await api(page, 'GET', `${B}/pages`).catch(() => ({})))
    let lastErr = ''
    for (const p of T.prds) {
      if (have.includes(p.title)) continue
      let ok = false
      for (const body of [{ title: p.title, content: p.text, private: true }, { title: p.title, content: p.text }, { title: p.title, private: true }]) {
        try { await api(page, 'POST', `${B}/pages`, body); ok = true; break } catch (e) { lastErr = e.message.slice(0, 250) }
      }
      if (!ok) throw new Error(`page create: ${lastErr}`)
    }
  })

  await step(s, page, 'area labels, priority spread, sub-task and feature dates', 'api', async () => {
    const all = (await api(page, 'GET', `${B}/labels`)).items
    s.state.ids.areas = s.state.ids.areas || {}
    for (const n of T.areas) { const old = all.find((l) => l.name === n && l.project_id === pid); s.state.ids.areas[n] = old ? old.id : (await api(page, 'POST', `${B}/projects/${pid}/labels`, { name: n, color: '#8b5cf6' })).id }
    const tasks = (await allTasks(page)).filter((t) => (t.description || '').startsWith(T.MARK) || t.title.startsWith('PW sim'))
    const byId = Object.fromEntries(tasks.map((t) => [t.id, t]))
    const kids = {}; for (const t of tasks) if (t.parent_task_id) (kids[t.parent_task_id] = kids[t.parent_task_id] || []).push(t)
    const updates = []
    tasks.forEach((t, i) => {
      const top = byId[t.parent_task_id] && byId[byId[t.parent_task_id].parent_task_id] ? byId[byId[t.parent_task_id].parent_task_id] : byId[t.parent_task_id]
      const feature = (top || t).title
      const area = s.state.ids.areas[`PW sim ${T.areaOf(t.title, feature)}`]
      const labels = [...new Set([...(t.label_ids || []), area, ...(t.label_ids || []).length ? [] : [s.state.ids.labels[T.roleOf(feature)]]])]
      const body = { id: t.id, expected_version: t.version, priority: T.priorityAt(i), label_ids: labels }
      const parent = byId[t.parent_task_id]
      if (parent && !t.due_at) { body.due_at = parent.due_at; body.due_start_at = parent.due_start_at }
      if (kids[t.id] && !parent) { const last = kids[t.id].map((k) => k.due_at).filter(Boolean).sort().pop(); if (last) body.due_at = last } // feature due = last child
      updates.push(body)
    })
    for (let i = 0; i < updates.length; i += 50) await api(page, 'POST', `${B}/tasks/bulk`, { updates: updates.slice(i, i + 50) })
    log('polished', updates.length)
  })

  await step(s, page, 'scope lines 6', 'api', async () => {
    const have = JSON.stringify(await api(page, 'GET', `${AI}/projects/${pid}/home`))
    for (const [title, inScope] of T.scopeLines) if (!have.includes(title)) await api(page, 'POST', `${AI}/projects/${pid}/scope`, { title: `PW sim ${title}`, in_scope: inScope })
  })

  // The 15 parents were made before sim-hotel marked features, and its rerun skipped existing ones, so they were never marked.
  await step(s, page, 'mark 15 features', 'api', async () => {
    const marked = new Set((await api(page, 'GET', `${AI}/projects/${pid}/features`)).features)
    const parents = (await allTasks(page)).filter((t) => !t.parent_task_id && hotel.ids.features && Object.values(hotel.ids.features).includes(t.id))
    if (parents.length !== 15) throw new Error(`expected 15 parent tasks, found ${parents.length}`)
    for (const t of parents) if (!marked.has(t.id)) await api(page, 'PUT', `${AI}/tasks/${t.id}/feature`, {})
    const now = (await api(page, 'GET', `${AI}/projects/${pid}/features`)).features
    log('features marked', now.length); if (now.length < 15) throw new Error(`only ${now.length} marked`)
  })

  s.state.after = await counts(page); s.save(); log('after', s.state.after)
  log('steps', s.state.log.slice(-12).map((l) => [l.key, l.ok, l.err]))
})
