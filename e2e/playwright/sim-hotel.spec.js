// "PW sim Hotel PMS": a whole project life on the live app. UI first, API only for bulk. Resumes from sim-hotel.json.
// Run in stages: sh e2e/playwright/run.sh sim-hotel -g "stage A"
const { test, expect, go, data, sim, step, api, counters } = require('./sim-lib')
const fs = require('fs'), path = require('path'), os = require('os')
const d = data('hotel')
const s = sim('hotel')
const shots = path.join(__dirname, '..', '..', 'docs', 'build', 'shots-pi', 'sim')
test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)
fs.mkdirSync(shots, { recursive: true })
const shot = (page, name) => page.screenshot({ path: path.join(shots, `${name}.png`) }).catch(() => {})
let ws = s.state.ids.ws

async function ctx(page) {
  if (!ws) {
    const r = await api(page, 'GET', '/api/v1/workspaces')
    const list = r.items || r.workspaces || r
    ws = (list.find((w) => w.name === 'PW sim') || list[0]).id // the test account's workspace
    s.state.ids.ws = ws; s.save()
  }
  return ws
}
const pid = () => s.state.ids.project
const base = () => `/api/v1/workspaces/${ws}`
const ai = () => `/ai/workspaces/${ws}`

test.beforeEach(async ({ page }) => { test.info().annotations.push({ type: 'expects-failed-requests' }); await counters(page) })

test('stage A: project from the preset, milestones, objectives', async ({ page }) => {
  await go(page, '/projects/new'); await ctx(page)
  await step(s, page, 'create project from preset', 'ui', async () => {
    await page.getByLabel('Project name').fill(d.name)
    await page.getByRole('radio', { name: new RegExp(d.preset) }).first().click()
    await page.getByRole('button', { name: 'Create project' }).click()
    await page.waitForURL(/\/projects\/[^/]+\/home/, { timeout: 120_000 })
    s.state.ids.project = page.url().match(/\/projects\/([^/]+)/)[1]
  })
  await shot(page, 'project-home-new')
  // preset gives 4 milestones: rename them and add 4 more (API, no bulk milestone UI)
  await step(s, page, 'milestones 8 with dates', 'api', async () => {
    const found = (await api(page, 'GET', `${base()}/projects/${pid()}/milestones`)).items
    const names = d.milestones
    for (let i = 0; i < names.length; i++) {
      const body = { name: names[i].name, target_at: `${names[i].due}T12:00:00.000Z` }
      if (found[i]) await api(page, 'PATCH', `${base()}/projects/${pid()}/milestones/${found[i].id}`, { ...body, expected_version: found[i].version })
      else await api(page, 'POST', `${base()}/projects/${pid()}/milestones`, body)
    }
  })
  for (const o of d.objectives) {
    await step(s, page, `objective ${o.name}`, 'ui', async () => {
      await go(page, '/objectives')
      if (await page.getByRole('region', { name: o.name }).count()) return // made by an earlier try
      await page.getByRole('button', { name: 'New objective' }).first().click()
      await page.getByRole('textbox', { name: 'Objective name' }).fill(o.name)
      await page.getByRole('textbox', { name: 'Objective name' }).press('Enter')
      await expect(page.getByRole('region', { name: o.name })).toBeVisible()
    })
  }
  await step(s, page, 'key results 10', 'api', async () => {
    const list = (await api(page, 'GET', `${ai()}/objectives?period=2026-Q4`)).objectives || []
    for (const o of d.objectives) {
      const found = list.find((x) => x.name === o.name); if (!found) throw new Error(`objective ${o.name} not in list`)
      for (const kr of o.krs) await api(page, 'POST', `${ai()}/objectives/${found.id}/key-results`, { name: kr, unit: 'number', how: 'typed', target: 100 })
    }
  })
  await shot(page, 'objectives')
})

test('stage B: 150 tasks and 15 features', async ({ page }) => {
  await go(page, `/projects/${pid()}/work`); await ctx(page)
  // five tasks by the UI to time the real path
  for (const t of d.tasks.slice(0, 5)) {
    await step(s, page, `ui task ${t.n}`, 'ui', async () => {
      await page.getByRole('button', { name: 'New task', exact: true }).last().click()
      const f = page.getByRole('textbox', { name: 'New task' }); await f.fill(t.title); await f.press('Enter')
      await expect(page.getByText(t.title).first()).toBeVisible()
    })
  }
  await step(s, page, 'tasks 150 via API', 'api', async () => {
    const statuses = (await api(page, 'GET', `${base()}/projects/${pid()}/statuses`)).items
    const first = statuses[0].id
    const ms = (await api(page, 'GET', `${base()}/projects/${pid()}/milestones`)).items
    const existing = (await api(page, 'GET', `${base()}/tasks?project_id=${pid()}&limit=100`)).items || []
    const have = new Set(existing.map((t) => t.title))
    s.state.ids.statuses = statuses.map((x) => ({ id: x.id, name: x.name })); s.state.ids.tasks = s.state.ids.tasks || {}
    const parents = {}
    for (const f of d.features) {
      const old = existing.find((x) => x.title === f)
      if (old) { parents[f] = old.id; await api(page, 'PUT', `${ai()}/tasks/${old.id}/feature`, {}); continue }
      parents[f] = (await api(page, 'POST', `${base()}/tasks`, { project_id: pid(), status_id: first, title: f })).id
      await api(page, 'PUT', `${ai()}/tasks/${parents[f]}/feature`, {}) // a feature is a task marked as one
    }
    for (const t of d.tasks) {
      if (have.has(t.title)) continue
      const m = ms.find((x) => x.name === t.milestone)
      const made = await api(page, 'POST', `${base()}/tasks`, { project_id: pid(), status_id: first, title: t.title, parent_task_id: parents[t.feature], milestone_id: m && m.id, due_at: `${t.due}T12:00:00.000Z` })
      s.state.ids.tasks[t.title] = made.id
    }
    s.state.ids.features = parents; s.save()
  })
  await go(page, `/projects/${pid()}/work`)
  await shot(page, 'work-list-150')
})

test('stage C: meetings, docs, comments', async ({ page }) => {
  await go(page, '/notes'); await ctx(page)
  for (const m of d.meetings) {
    await step(s, page, `meeting upload ${m.title}`, 'ui', async () => {
      // no language model on the Pi: the service gives its own sample transcript, so the written transcript in the JSON cannot be fed in
      await go(page, `/notes/upload?project=${pid()}`)
      await page.locator('input[type=file]').setInputFiles({ name: 'pw-sim.wav', mimeType: 'audio/wav', buffer: require('./sim-wav')() })
      await page.getByLabel('Title').fill(m.title)
      await page.getByRole('checkbox').click()
      await page.getByRole('button', { name: 'Upload and process' }).click()
      await page.waitForURL(/\/notes\/(?!upload)[^?/]+/, { timeout: 120_000 })
    })
  }
  for (const doc of d.docs) {
    await step(s, page, `doc ${doc.title}`, 'ui', async () => {
      await go(page, '/docs')
      await page.getByRole('button', { name: 'New page' }).first().click()
      const title = page.getByLabel('Page title'); await title.fill(doc.title); await title.press('Enter')
      await page.keyboard.type(doc.lines.join('\n'))
      await page.waitForTimeout(2500) // autosave
    })
  }
  for (const [i, c] of ['Rules: every write to the channel manager carries an idempotency key.', 'Guardrails: never store card numbers.'].entries()) {
    await step(s, page, `context entry ${i + 1}`, 'ui', async () => {
      await go(page, `/projects/${pid()}/context`)
      await page.getByRole('button', { name: 'Add entry' }).first().click()
      await page.getByRole('combobox', { name: 'Section' }).selectOption(i ? 'guardrails' : 'rules')
      await page.locator('textarea[name=text]').fill(`PW sim ${c}`)
      await page.getByRole('button', { name: 'Save', exact: true }).click()
      await expect(page.getByText(`PW sim ${c}`).first()).toBeVisible()
    })
  }
  await go(page, '/inbox'); await shot(page, 'inbox')
  await go(page, `/projects/${pid()}/context`); await shot(page, 'context-docs')
})

const KRS = [
  ['On-time launch', 'on_time', 'number', 0, 1, null],
  ['OTA sync success rate in percent', 'typed', 'number', 90, 99.5, [96, 98.6, 99.7]],
  ['Pilot hotels live', 'typed', 'number', 0, 3, [1, 2, 3]],
  ['Booking conversion in percent', 'typed', 'number', 5, 12, [6, 7, 8]],
  ['OTAs live', 'typed', 'number', 0, 3, [0, 1, 2]],
  ['Budget overrun in percent (lower is better)', 'typed', 'number', 0, 5, [4, 9, 15]],
  ['Tasks done in the project', 'project', 'number', 0, 100, null],
]
test('stage E: objectives and success metrics, met and missed', async ({ page }) => {
  await go(page, '/objectives'); await ctx(page)
  const { metrics } = require('./sim-lib')
  await metrics(s, page, { ai: ai(), project: pid(), objective: d.objectives[0].name, krs: KRS, dir: 'hotel', shot })
})

test('stage D: timeline of changes', async ({ page }) => {
  await go(page, `/projects/${pid()}/work`); await ctx(page)
  const ms = (await api(page, 'GET', `${base()}/projects/${pid()}/milestones`)).items
  for (const e of d.events) {
    await step(s, page, `event w${e.week} ${e.kind}`, 'api', async () => {
      const taskId = e.task && s.state.ids.tasks[e.task]
      if (e.kind === 'milestone-slip') {
        const m = (await api(page, 'GET', `${base()}/projects/${pid()}/milestones`)).items.find((x) => x.name === e.milestone)
        const nd = new Date(Date.parse(m.target_at) + e.days * 864e5).toISOString().slice(0, 10)
        await api(page, 'PUT', `${ai()}/projects/${pid()}/milestones/${m.id}/date`, { date: nd, note: e.note })
      } else if (e.kind === 'delete-task') { const k = await api(page, 'GET', `${base()}/tasks/${taskId}`); await api(page, 'DELETE', `${base()}/tasks/${taskId}?expected_version=${k.version}`) }
      else if (e.kind === 'complete') {
        const done = s.state.ids.statuses.find((x) => /done|complete/i.test(x.name)) || s.state.ids.statuses.at(-1)
        const ids = Object.values(s.state.ids.tasks).slice(0, e.count)
        for (const id of ids) { const k = await api(page, 'GET', `${base()}/tasks/${id}`); await api(page, 'PATCH', `${base()}/tasks/${id}`, { expected_version: k.version, status_id: done.id }) }
      }
    })
  }
  await step(s, page, 'comments 30 on tasks', 'api', async () => {
    const ids = Object.values(s.state.ids.tasks).slice(10, 40)
    for (const [i, id] of ids.entries()) await api(page, 'POST', `${base()}/tasks/${id}/comments`, { body: d.comments[i % 3] })
  })
  const first = d.tasks[2]
  await step(s, page, 'ui edit title of one task', 'ui', async () => {
    await go(page, `/projects/${pid()}/work`)
    await page.getByText(first.title, { exact: true }).first().click()
    const f = page.getByLabel('Task title'); await f.fill(`${first.title} v2`); await f.press('Enter')
    await page.reload(); await expect(page.getByText(`${first.title} v2`).first()).toBeVisible()
  })
  await step(s, page, 'ui complete one task', 'ui', async () => {
    await go(page, `/projects/${pid()}/work`)
    await page.getByText(`${first.title} v2`).first().click()
    await page.getByLabel(/^Status:/).first().click()
    await page.getByRole('menuitem', { name: /done/i }).first().click()
  })
  await step(s, page, 'ui delete one task', 'ui', async () => {
    await go(page, `/projects/${pid()}/work`)
    await page.getByText(d.tasks[4].title, { exact: true }).first().click()
    await page.getByRole('button', { name: /^(More|Actions|Task actions)/ }).first().click()
    await page.getByRole('menuitem', { name: /delete/i }).first().click()
    await page.getByRole('button', { name: /^Delete$/ }).last().click()
  })
  await go(page, `/projects/${pid()}/work?view=timeline`); await shot(page, 'timeline-many-rows')
  await go(page, `/projects/${pid()}/work?view=board`); await shot(page, 'board')
  await go(page, `/projects/${pid()}/roadmap`); await shot(page, 'roadmap')
  await go(page, `/projects/${pid()}/memory`); await shot(page, 'memory')
  await go(page, '/insights'); await shot(page, 'insights')
})
