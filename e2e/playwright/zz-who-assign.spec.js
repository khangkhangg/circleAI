// Re-assigning a card while Mine is on: the card must stay on the board, and the Who filter must work.
// Run: PW_BASE=http://localhost:8888 sh e2e/playwright/run.sh zz-who-assign
const fs = require('fs'), path = require('path')
const { test, expect } = require('./helpers')
const PID = '01a27ded-333f-78c3-855d-30a406122983'
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const T = (s) => `PW test 2026-12-26 who ${s}`
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-who')
fs.mkdirSync(OUT, { recursive: true })

for (const [name, viewport] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844 }]]) {
  test(`who and assign at ${name}`, async ({ page }) => {
    test.setTimeout(600_000)
    // the Vite dev server has no /ai backend, so those calls 504
    if (process.env.PW_BASE) test.info().annotations.push({ type: 'expects-failed-requests' })
    await page.setViewportSize(viewport)
    await page.goto(`${BASE}/`, { timeout: 120000 })
    const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
      const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
      const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
      return { status: r.status, j, t: t.slice(0, 300) }
    }, [m, u, b])
    const ws = (await api('GET', '/api/v1/workspaces')).j.find((w) => w.name === 'Harbor & Finch').id
    const me = (await api('GET', '/api/v1/auth/me')).j
    const meName = me.display_name ?? me.user?.display_name
    const meId = me.id ?? me.user?.id
    const members = (await api('GET', `/api/v1/workspaces/${ws}/members`)).j.items
    const other = members.find((m) => m.user_id !== meId)
    const third = members.find((m) => m.user_id !== meId && m.user_id !== other.user_id)
    const status = (await api('GET', `/api/v1/workspaces/${ws}/projects/${PID}/statuses`)).j
    const st = (status.items ?? status)[0]
    const made = []
    const mk = async (s, who) => {
      const r = await api('POST', `/api/v1/workspaces/${ws}/tasks`, { project_id: PID, status_id: st.id, title: T(s + name), ...(who.length ? { assignee_ids: who } : {}) })
      if (!r.j?.id) throw new Error(r.t)
      made.push(r.j.id); return r.j.id
    }
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}-${name}.png`) })
    const card = (s) => page.getByText(T(s + name), { exact: true }).locator('xpath=ancestor::div[.//button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]')
    const go = async (q) => { await page.goto(`${BASE}/projects/${PID}/work?${q}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}) }
    const owners = async (id) => (await api('GET', `/api/v1/workspaces/${ws}/tasks/${id}`)).j.assignee_ids
    // leftovers of a run that timed out would make titles ambiguous
    const sweep = async () => {
      const list = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${PID}&limit=200`)).j?.items ?? []
      for (const t of list.filter((t) => t.title.startsWith('PW test 2026-12-26 who'))) await api('DELETE', `/api/v1/workspaces/${ws}/tasks/${t.id}?expected_version=${t.version}`)
    }
    try {
      await sweep()
      const a = await mk('A', [meId]); await mk('B', [other.user_id]); await mk('C', [])
      // Mine, then re-assign through the owner picker: the card stays, the toast names the person
      await go('view=board&who=me')
      await expect(card('A')).toBeVisible({ timeout: 60000 })
      await expect(card('B')).toHaveCount(0)
      await card('A').locator('button[aria-label^="Owner:"]').first().click()
      await page.locator('[role=option]').filter({ hasText: other.display_name }).first().click()
      await expect(page.getByText(`Assigned to ${other.display_name}.`, { exact: false })).toBeVisible()
      await expect(card('A')).toBeVisible()
      await shot('1-assigned-kept')
      await page.getByRole('button', { name: `Show ${other.display_name}'s tasks` }).click()
      await expect(page).toHaveURL(new RegExp(`who=${other.user_id}`))
      await expect(card('A')).toBeVisible(); await expect(card('B')).toBeVisible()
      await shot('2-show-their-tasks')
      // Undo returns the owner
      await card('A').locator('button[aria-label^="Owner:"]').first().click()
      await page.locator('[role=option]').filter({ hasText: meName }).first().click()
      await page.getByRole('button', { name: 'Undo' }).click()
      await expect.poll(() => owners(a)).toEqual([other.user_id])
      // Who picker with two members: chips, URL, hidden card
      await go('view=board')
      await page.getByRole('button', { name: /^Who/ }).click()
      for (const m of [other, third ?? me]) { await page.locator('[role=option]').filter({ hasText: m.display_name ?? m.user?.display_name }).first().click(); await expect(page.locator('[role=option][aria-selected=true]')).not.toHaveCount(0) }
      await page.keyboard.press('Escape')
      await expect(page).toHaveURL(/who=[^&]+%2C|who=[^&]+,/)
      await expect(card('B')).toBeVisible()
      await expect(page.getByRole('button', { name: /^Who 2/ })).toBeVisible(); await shot('3-who-two')
      // List and Timeline keep only the chosen members' rows
    const both = `who=${meId},${other.user_id}`
    for (const v of ['list', 'timeline']) {
      await go(`view=${v}&${both}`)
      // Timeline folds undated tasks under one summary
      if (v === 'timeline') await page.locator('summary').filter({ hasText: /No dates \(\d+\)/ }).click({ timeout: 60000 })
      await expect(page.getByText(T('A' + name), { exact: true })).toBeVisible({ timeout: 60000 })
      await expect(page.getByText(T('B' + name), { exact: true })).toBeVisible()
      await expect(page.getByText(T('C' + name), { exact: true })).toHaveCount(0)
      await shot(`4-${v}`)
    }
    // Owner lanes: only the chosen members get a lane, and a re-assigned card changes lane
    await go(`view=board&group=owner&${both}`)
    // the lane is the nearest header above the card
    const laneName = (s) => card(s).evaluate((el) => { const y = el.getBoundingClientRect().top; const hs = [...document.querySelectorAll('button[aria-expanded]')].filter((b) => !b.closest('nav') && !b.closest('[data-board-card]') && b.getBoundingClientRect().top < y).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top); return hs.at(-1)?.textContent ?? '' })
    const head = (n) => page.locator('xpath=//button[@aria-expanded][not(ancestor::nav)]').filter({ hasText: n })
    // on a phone every lane starts folded
    const open = async (n) => { const h = head(n).first(); await expect(h).toBeVisible({ timeout: 60000 }); if ((await h.getAttribute('aria-expanded')) === 'false') await h.click() }
    await open(other.display_name)
    await shot('5-lanes-loaded')
    await expect(card('A')).toBeVisible({ timeout: 60000 })
    await expect(card('C')).toHaveCount(0)
    await expect(head(other.display_name).first()).toBeVisible()
    if (third) await expect(head(third.display_name)).toHaveCount(0)
    await expect.poll(() => laneName('A'), { timeout: 60000 }).toContain(other.display_name)
    await expect.poll(() => laneName('B'), { timeout: 60000 }).toContain(other.display_name)
    await shot('5-lanes')
    await card('A').locator('button[aria-label^="Owner:"]').first().click()
    await page.locator('[role=option]').filter({ hasText: meName }).first().click()
    await open(meName)
    await expect.poll(() => laneName('A'), { timeout: 60000 }).toContain(meName)
    await expect.poll(() => laneName('B'), { timeout: 60000 }).toContain(other.display_name)
    await shot('6-lanes-after-assign')

      // Clear filters empties who
      await go('view=board&who=nobody-here')
      await page.getByRole('button', { name: 'Clear filters' }).click()
      await expect(page).not.toHaveURL(/who=/)
    } finally {
      await sweep()
    }
  })
}
