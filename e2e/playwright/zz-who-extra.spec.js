// Board load words, bulk assign, drag, 390 checks, Work list features, earlier fixes. Run: sh run.sh role admin zz-who-extra
const fs = require('fs'), path = require('path')
const { test } = require('./helpers')
const PID = '01a27ded-333f-78c3-855d-30a406122983'
const T = (s) => `PW test 2026-12-27 x ${s}`
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-pw13')
fs.mkdirSync(OUT, { recursive: true })
const log = (k, v) => console.log('RESULT', k, JSON.stringify(v))
for (const [name, viewport] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844 }]]) {
  test(`extra at ${name}`, async ({ page }, info) => {
    test.setTimeout(600_000)
    info.annotations.push({ type: 'expects-failed-requests' })
    await page.setViewportSize(viewport)
    const base = process.env.PW_BASE || 'http://localhost:5275'
    await page.goto(`${base}/`, { timeout: 120000 })
    const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
      const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
      const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
      return { status: r.status, j, t: t.slice(0, 200) }
    }, [m, u, b])
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) })
    const ws = (await api('GET', '/api/v1/workspaces')).j.find((w) => w.name === 'Harbor & Finch').id
    const me = (await api('GET', '/api/v1/auth/me')).j
    const meId = me.id ?? me.user?.id
    const members = (await api('GET', `/api/v1/workspaces/${ws}/members`)).j.items
    const other = members.find((m) => m.user_id !== meId)
    const st = (await api('GET', `/api/v1/workspaces/${ws}/projects/${PID}/statuses`)).j
    const s0 = (st.items ?? st)[0]
    const made = []
    const mk = async (s, who) => {
      const r = await api('POST', `/api/v1/workspaces/${ws}/tasks`, { project_id: PID, status_id: s0.id, title: T(s), ...(who ? { assignee_ids: who } : {}) })
      if (!r.j?.id) throw new Error(r.t); made.push(r.j.id); return r.j
    }
    const go = async (q) => { await page.goto(`${base}/projects/${PID}/work?${q}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}) }
    const sweep = async () => {
      const l = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${PID}&limit=200`)).j?.items ?? []
      for (const t of l.filter((t) => t.title.startsWith('PW test 2026-12-27 x'))) await api('DELETE', `/api/v1/workspaces/${ws}/tasks/${t.id}?expected_version=${t.version}`)
    }
    try {
      await sweep()
      // (7) features answer
      const t0 = Date.now(); const f = await api('GET', `/ai/workspaces/${ws}/projects/${PID}/features`)
      log(`${name} features-api`, { status: f.status, ms: Date.now() - t0 })
      await go('view=list')
      log(`${name} features-cannot-load-banner`, await page.getByText('Features cannot load').count())
      await shot('7-work-list')
      // (4) load words and numbers
      const a = await mk('A', [meId]), b = await mk('B', [other.user_id])
      await go('view=board')
      const strip = await page.locator('button[aria-pressed][aria-label*="hours"], button[aria-pressed][aria-label*="points"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
      log(`${name} load-strip-labels`, strip)
      await shot('4-load-strip')
      // (5) bulk bar
      await go(`view=board&who=${meId},${other.user_id}`)
      await page.getByRole('button', { name: 'Select', exact: true }).click({ timeout: 15000 }).catch(() => log(name + ' select-button', 'not clickable'))
      await page.getByRole('button', { name: `Select ${T('A')}` }).first().click({ timeout: 60000 }).catch((e) => log(`${name} select-A`, 'FAIL ' + e.message.slice(0, 80)))
      await page.getByRole('button', { name: `Select ${T('B')}` }).first().click({ timeout: 20000 }).catch(() => {})
      const bar = page.getByRole('toolbar', { name: 'Selection' })
      log(`${name} bulk-bar-visible`, await bar.isVisible())
      if (name === '390') { const bb = await bar.boundingBox(); const tab = await page.locator('nav').last().boundingBox(); log('390 bulk-bar-vs-tabbar', { bar: bb, tab }) }
      await shot('5-bulk-bar')
      await bar.getByRole('button', { name: 'Owner' }).click({ timeout: 20000 }).catch((e) => log(`${name} assign-to`, 'FAIL ' + e.message.slice(0, 80)))
      await page.locator('[role=option]').filter({ hasText: other.display_name ?? other.user?.display_name }).first().click({ timeout: 20000 }).catch(() => {})
      await page.waitForTimeout(1500)
      const after = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${PID}&limit=200`)).j.items.filter((t) => t.title.startsWith('PW test 2026-12-27 x'))
      log(`${name} bulk-assign-result`, after.map((t) => [t.title.slice(-1), t.assignee_ids]))
      await shot('5-after-bulk')
      // Undo toast
      const undo = page.getByRole('button', { name: 'Undo' })
      if (await undo.count()) { const ub = await undo.first().boundingBox(); log(`${name} undo-toast`, ub); if (name === '390') { const tab = await page.locator('nav').last().boundingBox(); log('390 toast-above-tabbar', { toastBottom: ub && ub.y + ub.height, tabTop: tab?.y }) } await undo.first().click() }
      // (5) drag A to the other member's lane
      if (name === '1440') {
        await go(`view=board&group=owner&who=${meId},${other.user_id}`)
        const card = page.locator(`[data-board-card="${a.id}"]`)
        log('1440 card-A-visible', await card.isVisible().catch(() => false))
        log('1440 lane-headers', await page.locator('xpath=//button[@aria-expanded][not(ancestor::nav)]').allInnerTexts())
        await shot('5-lanes-before-drag')
        const lane = page.locator(`[data-board-card="${b.id}"]`).locator('xpath=ancestor::*[@data-board-list][1]')
        const cb = await card.boundingBox().catch(() => null), lb = await lane.boundingBox().catch(() => null)
        if (cb && lb) { await page.mouse.move(cb.x + 40, cb.y + 20); await page.mouse.down(); await page.mouse.move(cb.x + 60, cb.y + 40, { steps: 5 }); await page.mouse.move(lb.x + 40, lb.y + lb.height - 10, { steps: 25 }); await page.mouse.up(); await page.waitForTimeout(1500) }
        const aa = (await api('GET', `/api/v1/workspaces/${ws}/tasks/${a.id}`)).j
        log('1440 drag-result-assignees', aa.assignee_ids)
        await shot('5-after-drag')
      }
      // 390: Filters button, Who picker usable, avatar 44px
      if (name === '390') {
        await go('view=board')
        const fb = page.getByRole('button', { name: 'Filters' })
        log('390 filters-button', await fb.isVisible())
        await fb.click().catch(() => {}); await shot('6-filters-open')
        const who = page.getByRole('button', { name: /^Who/ }).first()
        log('390 who-visible', await who.isVisible().catch(() => false))
        await who.click().catch(() => {}); await shot('6-who-open')
        const ow = await page.locator('button[aria-label^="Owner:"]').first().boundingBox().catch(() => null)
        log('390 avatar-box', ow)
        await page.keyboard.press('Escape')
        // earlier fixes
        await page.goto(`${base}/settings`, { timeout: 120000 }); await page.waitForTimeout(3000)
        log('390 back-to-settings', await page.getByRole('link', { name: /Back to Settings/ }).boundingBox().catch(() => null))
        await page.goto(`${base}/projects`, { timeout: 120000 }); await page.waitForTimeout(4000)
        const rows = await page.locator('a[href*="/projects/0"]').evaluateAll((els) => els.slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().height)))
        log('390 project-row-heights', rows); await shot('8-projects')
      }
      if (name === '1440') {
        await page.setViewportSize({ width: 1024, height: 800 })
        await page.goto(`${base}/workload`, { timeout: 120000 }); await page.waitForTimeout(5000)
        await shot('8-workload-1024')
        const rowH = await page.locator('[role=row], li').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 300).slice(0, 12).map((e) => Math.round(e.getBoundingClientRect().height)))
        log('1024 workload-row-heights-panel-closed', rowH)
      }
    } finally { await sweep() }
  })
}
