// Scenarios 2 to 9: smaller lifecycles. UI for the project, one meeting and one doc; API for tasks and milestones. Resumes from sim-<key>.json.
const { test, expect, go, data, sim, step, api, counters, metrics } = require('./sim-lib')
const path = require('path')
test.describe.configure({ mode: 'serial' })
test.setTimeout(1_200_000)
const KEYS = ['mobile-app', 'marketing', 'restaurant', 'construction', 'wedding', 'research-paper', 'data-migration', 'curriculum']
// each scenario ends with some metrics met and some missed
const KRS = [
  ['Launch on the planned date', 'on_time', 'number', 0, 1, null],
  ['Main measure reached', 'typed', 'number', 0, 100, [30, 70, 104]],
  ['Second measure missed', 'typed', 'number', 0, 100, [10, 35, 58]],
  ['Tasks done in the project', 'project', 'number', 0, 100, null],
]
for (const key of KEYS.filter((k) => !process.env.SIM_ONLY || process.env.SIM_ONLY.split(',').includes(k))) {
  test(`scenario ${key}`, async ({ page }) => {
    test.info().annotations.push({ type: 'expects-failed-requests' })
    await counters(page)
    const d = data(key), s = sim(key)
    await go(page, '/projects/new')
    const ws = (await api(page, 'GET', '/api/v1/workspaces'))[0].id
    const base = `/api/v1/workspaces/${ws}`, ai = `/ai/workspaces/${ws}`
    await step(s, page, 'create project from preset', 'ui', async () => {
      await go(page, '/projects/new')
      await page.getByLabel('Project name').fill(d.name)
      const radio = page.getByRole('radio', { name: new RegExp(d.preset) }).first()
      if (!(await radio.count())) throw new Error(`no preset ${d.preset}`)
      await radio.click()
      await page.getByRole('button', { name: 'Create project' }).click()
      await page.waitForURL(/\/projects\/[^/]+\/home/, { timeout: 120_000 })
      s.state.ids.project = page.url().match(/\/projects\/([^/]+)/)[1]
    })
    const pid = s.state.ids.project
    await step(s, page, 'milestones and dates', 'api', async () => {
      const found = (await api(page, 'GET', `${base}/projects/${pid}/milestones`)).items
      for (let i = 0; i < d.milestones.length; i++) {
        const body = { name: d.milestones[i].name, target_at: `${d.milestones[i].due}T12:00:00.000Z` }
        if (found[i]) await api(page, 'PATCH', `${base}/projects/${pid}/milestones/${found[i].id}`, { ...body, expected_version: found[i].version })
        else await api(page, 'POST', `${base}/projects/${pid}/milestones`, body)
      }
    })
    await step(s, page, `tasks ${d.tasks.length}`, 'api', async () => {
      const first = (await api(page, 'GET', `${base}/projects/${pid}/statuses`)).items[0].id
      const ms = (await api(page, 'GET', `${base}/projects/${pid}/milestones`)).items
      for (const t of d.tasks) await api(page, 'POST', `${base}/tasks`, { project_id: pid, status_id: first, title: t.title, milestone_id: (ms.find((m) => m.name === t.milestone) || {}).id })
    })
    await step(s, page, 'meeting upload', 'ui', async () => {
      await go(page, `/notes/upload?project=${pid}`)
      await page.locator('input[type=file]').setInputFiles({ name: 'pw-sim.wav', mimeType: 'audio/wav', buffer: require('./sim-wav')() })
      await page.getByLabel('Title').fill(d.meetings[0].title)
      await page.getByRole('checkbox').click()
      await page.getByRole('button', { name: 'Upload and process' }).click()
      await page.waitForURL(/\/notes\/(?!upload)[^?/]+/, { timeout: 120_000 })
    })
    await step(s, page, 'doc write', 'ui', async () => {
      await go(page, '/docs'); await page.getByRole('button', { name: 'New page' }).first().click()
      const t = page.getByLabel('Page title'); await t.fill(d.docs[0].title); await t.press('Enter')
      await page.keyboard.type(d.docs[0].lines.join('\n')); await page.waitForTimeout(2500)
    })
    await step(s, page, 'objective', 'ui', async () => {
      await go(page, '/objectives')
      if (await page.getByRole('region', { name: d.objectives[0].name }).count()) return
      await page.getByRole('button', { name: 'New objective' }).first().click()
      const f = page.getByRole('textbox', { name: 'Objective name' }); await f.fill(d.objectives[0].name); await f.press('Enter')
      await expect(page.getByRole('region', { name: d.objectives[0].name })).toBeVisible()
    })
    await metrics(s, page, { ai, project: pid, objective: d.objectives[0].name, krs: KRS, dir: key })
    await page.waitForTimeout(20_000)
  })
}
