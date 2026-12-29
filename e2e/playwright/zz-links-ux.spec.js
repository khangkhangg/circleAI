// Linked tasks UX look: task with 0, 1 and 5 links at 1440 and 390 (pictures only, own data deleted at the end)
const path = require('path')
const { test, go } = require('./helpers')
const PID = '01a27d96-efa7-77c6-ac49-232ec9338b76'
const dir = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-links')
const N = (s) => `UX test 2026-12-23 links ${s}`
test('linked tasks at 0, 1, 5 links', async ({ page }) => {
  test.setTimeout(900_000)
  await page.goto('http://localhost:5275/', { timeout: 120_000 })
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j }
  }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`
  const sts = (await api('GET', `${B}/projects/${PID}/statuses`)).json
  const first = (sts.items || sts)[0]
  const made = []
  const mk = async (n) => { const r = await api('POST', `${B}/tasks`, { project_id: PID, status_id: first.id, title: N(n) }); made.push(r.json.id); return r.json.id }
  const main = await mk('main'); const others = []
  for (let i = 1; i <= 5; i++) others.push(await mk('other ' + i))
  const types = ['blocks', 'blocked_by', 'caused_by', 'tests', 'related']
  const shoot = async (tag) => {
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: 900 })
      await go(page, `http://localhost:5275/work/${PID}/${main}`); await page.getByRole('heading', { name: 'Linked tasks' }).waitFor({ timeout: 120_000 })
      await page.screenshot({ path: path.join(dir, `links-${tag}-${w}.png`), fullPage: true })
      const sec = page.locator('section', { has: page.getByRole('heading', { name: 'Linked tasks' }) })
      if (await sec.count()) await sec.screenshot({ path: path.join(dir, `links-${tag}-${w}-section.png`) })
    }
  }
  try {
    await shoot('0')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.getByRole('button', { name: 'Add relation' }).click()
    await page.screenshot({ path: path.join(dir, 'links-menu-1440.png') })
    await page.keyboard.press('Escape')
    await api('POST', `${B}/tasks/${main}/relations`, { type: types[0], task_id: others[0] }); await shoot('1')
    for (let i = 1; i < 5; i++) await api('POST', `${B}/tasks/${main}/relations`, { type: types[i], task_id: others[i] })
    await shoot('5')
  } finally {
    for (const id of made) await api('DELETE', `${B}/tasks/${id}`)
  }
})
