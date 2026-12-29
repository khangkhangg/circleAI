// Board lanes fixes (N11-03, N10-06, N11-05, N11-06, N11-08). Own data: "PW test 2026-12-27 lanes", archived at the end.
// Run: PW_BASE=http://localhost:8890 sh e2e/playwright/run.sh zz-lanes
const fs = require('fs'), path = require('path')
const { test, signInAs } = require('./helpers')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-lanes')
fs.mkdirSync(OUT, { recursive: true })
const rows = []
const rec = (id, ok, note) => { rows.push({ id, ok, note }); console.log('LANES', id, ok ? 'pass' : 'FAIL', note) }

test('board lanes', async ({ browser }) => {
  test.setTimeout(900_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const page = await ctx.newPage()
  await signInAs(page, 'owner')
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, j }
  }, [m, u, b])
  const wl = await api('GET', '/api/v1/workspaces')
  console.log('LANES ws', wl.status, JSON.stringify(wl.j).slice(0, 200))
  const ws = wl.j.find((w) => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`
  const members = (await api('GET', `${B}/members`)).j.items
  const pr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: 'PW test 2026-12-27 lanes', key: 'PL' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-27', access: 'workspace', guests: false, ai: 'off' })
  console.log('LANES project', pr.status, JSON.stringify(pr.j).slice(0, 200))
  const pid = pr.j.id || pr.j.project?.id
  const made = []
  try {
    const sts = (await api('GET', `${B}/projects/${pid}/statuses`)).j
    const st = (sts.items ?? sts)[0]
    const mk = async (title, who) => { const r = await api('POST', `${B}/tasks`, { project_id: pid, status_id: st.id, title, ...(who ? { assignee_ids: [who] } : {}) }); made.push(r.j.id) }
    await mk('PW lane one', members[0].user_id)
    await mk('PW lane two', members[0].user_id)
    await mk('PW lane three', members[1].user_id)
    await mk('PW lane free', null)
    const go = async (q) => { await page.goto(`${BASE}/projects/${pid}/work?${q}`, { timeout: 120_000 }); await page.getByTestId('board-scroll').waitFor({ timeout: 60_000 }); await page.waitForTimeout(3000) }
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) })

    // N11-03: one lane per member, empty lanes included
    await go('view=board&group=owner')
    const lanes = await page.getByTestId('board-scroll').locator('> div:not([aria-hidden])').count()
    await shot('01-lanes-owner')
    await page.getByRole('button', { name: 'Who' }).click()
    const options = await page.getByRole('option').count() // Me, Unassigned and every other member
    await page.keyboard.press('Escape')
    rec('N11-03', lanes === options, `lanes ${lanes}, Who picker rows ${options}`)
    const free = await page.getByText('Free', { exact: true }).first().waitFor({ timeout: 60_000 }).then(() => true).catch(() => false)
    await shot('01b-lanes-loaded')
    rec('N11-03d', free, `a free member shows the Free word once the load arrives: ${free}`)
    const drop = await page.getByText('Drop a task here').count()
    rec('N11-03b', drop >= 1, `empty lanes say Drop a task here: ${drop}`)
    // ?who= keeps only the picked lanes
    await go(`view=board&group=owner&who=${members[0].user_id},${members[2]?.user_id ?? members[1].user_id}`)
    const picked = await page.getByTestId('board-scroll').locator('> div:not([aria-hidden])').count()
    rec('N11-03c', picked === 2, `lanes with two picked: ${picked}`)

    // N10-06: a click on the card opens the peek
    await go('view=board')
    await page.locator('[data-board-card] [data-card-title]').first().click()
    await page.waitForTimeout(1500)
    rec('N10-06', /[?&]task=/.test(page.url()), page.url().replace(/.*\?/, '?'))
    await shot('02-click-card')

    // N11-06: Group by menu check and key
    await go('view=board&group=owner')
    await page.getByRole('button', { name: /Group by/ }).click()
    const owner = await page.getByRole('menuitemradio', { name: /Owner/ }).getAttribute('aria-checked')
    await shot('03-group-menu')
    rec('N11-06', owner === 'true', `Owner checked ${owner}`)
    await page.keyboard.press('Escape')

    // N11-05: does the Select button share the row of Mine? measured at three widths with a two-person Who chip, and at 1280 without one
    const rowTops = () => page.evaluate(() => ['Mine', 'Select'].map((n) => [...document.querySelectorAll('button')].find((e) => e.textContent.trim().startsWith(n))?.getBoundingClientRect().top))
    for (const [w, q] of [[1613, `who=${members[0].user_id},${members[1].user_id}`], [1440, `who=${members[0].user_id},${members[1].user_id}`], [1280, `who=${members[0].user_id},${members[1].user_id}`], [1280, '']]) {
      await page.setViewportSize({ width: w, height: 800 })
      await go(`view=board&${q}`)
      const tops = await rowTops()
      await shot(`04-toolbar-${w}${q ? '-who' : ''}`)
      rec(`N11-05 ${w}${q ? ' with chip' : ' no chip'}`, w !== 1613 || Math.abs(tops[0] - tops[1]) < 24, `${Math.abs(tops[0] - tops[1]) < 24 ? 'one row' : 'two rows'}: Mine top ${tops[0]}, Select top ${tops[1]}`)
    }

    // N11-08: strip visible at 390 without Filters
    await page.setViewportSize({ width: 390, height: 844 })
    await go('view=board&group=owner')
    const pill = await page.getByText(/^\d+\/\d+$/).first().isVisible().catch(() => false)
    await shot('05-phone-390')
    rec('N11-08', pill, `load pill visible before Filters: ${pill}`)
  } finally {
    for (const id of made) { const t = await api('GET', `${B}/tasks/${id}`); await api('DELETE', `${B}/tasks/${id}?expected_version=${t.j?.version}`) }
    if (pid) await api('PATCH', `${AI}/projects/${pid}/archive`, {})
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(rows, null, 2))
  }
})
