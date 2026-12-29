// Bulk Owner menu and lane drag at 1440. Run: sh run.sh role admin zz-who-drag
const path = require('path')
const { test } = require('./helpers')
const PID = '01a27ded-333f-78c3-855d-30a406122983'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-pw13')
const log = (k, v) => console.log('RESULT', k, JSON.stringify(v))
test('drag and bulk', async ({ page }, info) => {
  test.setTimeout(400_000)
  info.annotations.push({ type: 'expects-failed-requests' })
  await page.setViewportSize({ width: 1440, height: 900 })
  const base = process.env.PW_BASE || 'http://localhost:5275'
  await page.goto(`${base}/`, { timeout: 120000 })
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, j }
  }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).j.find((w) => w.name === 'Harbor & Finch').id
  const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id
  const members = (await api('GET', `/api/v1/workspaces/${ws}/members`)).j.items
  const other = members.find((m) => m.user_id !== meId); const oname = other.display_name ?? other.user?.display_name
  const st = (await api('GET', `/api/v1/workspaces/${ws}/projects/${PID}/statuses`)).j; const s0 = (st.items ?? st)[0]
  const mk = async (s, who) => (await api('POST', `/api/v1/workspaces/${ws}/tasks`, { project_id: PID, status_id: s0.id, title: `PW test 2026-12-27 x ${s}`, assignee_ids: who })).j
  const sweep = async () => { const l = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${PID}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith('PW test 2026-12-27 x'))) await api('DELETE', `/api/v1/workspaces/${ws}/tasks/${t.id}?expected_version=${t.version}`) }
  const owner = async (id) => (await api('GET', `/api/v1/workspaces/${ws}/tasks/${id}`)).j.assignee_ids
  try {
    await sweep()
    const a = await mk('A', [meId]), b = await mk('B', [other.user_id])
    const q = `who=${meId},${other.user_id}`
    await page.goto(`${base}/projects/${PID}/work?view=board&${q}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {})
    await page.getByRole('button', { name: 'Select', exact: true }).click()
    await page.getByRole('button', { name: /^Select PW test 2026-12-27 x A/ }).click({ timeout: 60000 })
    await page.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Owner' }).click()
    await page.getByRole('menuitem', { name: oname }).click({ timeout: 20000 }).catch((e) => log('bulk-menuitem', 'FAIL ' + e.message.slice(0, 60)))
    await page.waitForTimeout(2000)
    log('bulk owner A -> other', await owner(a.id))
    await page.screenshot({ path: path.join(OUT, '1440-5-bulk-owner.png') })
    const undo = page.getByRole('button', { name: 'Undo' })
    if (await undo.count()) { await undo.first().click(); await page.waitForTimeout(2000) }
    log('after Undo A owner', await owner(a.id))
    // drag
    await page.goto(`${base}/projects/${PID}/work?view=board&group=owner&${q}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {})
    const card = page.locator(`[data-board-card="${a.id}"]`), tgt = page.locator(`[data-board-card="${b.id}"]`)
    const cb = await card.boundingBox(), tb = await tgt.boundingBox()
    log('boxes', { cb, tb })
    await page.mouse.move(cb.x + 60, cb.y + 20); await page.mouse.down()
    await page.mouse.move(cb.x + 70, cb.y + 10, { steps: 4 }); await page.mouse.move(cb.x + 80, cb.y - 20, { steps: 4 })
    await page.mouse.move(tb.x + 100, tb.y + 40, { steps: 30 })
    await page.screenshot({ path: path.join(OUT, '1440-5-drag-held.png') })
    await page.mouse.up(); await page.waitForTimeout(2500)
    log('drag A owner', await owner(a.id))
    await page.screenshot({ path: path.join(OUT, '1440-5-drag-done.png') })
    const u2 = page.getByRole('button', { name: 'Undo' })
    if (await u2.count()) { await u2.first().click(); await page.waitForTimeout(2000); log('after drag Undo A owner', await owner(a.id)) }
  } finally { await sweep() }
})
