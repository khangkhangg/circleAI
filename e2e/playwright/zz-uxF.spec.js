const { test, expect, go } = require('./helpers')
const fs = require('fs'), os = require('os'), path = require('path')
const S = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), 'utf8'))
const dir = path.join(__dirname, '..', '..', 'docs', 'build', 'shots-pi', '2026-12-25-uxF')
fs.mkdirSync(dir, { recursive: true })
const widths = [[1440, 900], [1024, 768], [390, 844]]
const API = `/api/v1/workspaces/${S.ws}`, AI = `/ai/workspaces/${S.ws}`
const call = async (page, method, url, data) => {
  const r = await page.request.fetch(url, { method, data, headers: { Origin: 'http://localhost:5275' }, timeout: 120000 })
  expect(r.status(), `${method} ${url} ${await r.text()}`).toBeLessThan(400)
  return r.status() === 204 ? null : r.json().catch(() => null)
}
const measure = (page) => page.evaluate(() => {
  const main = document.querySelector('main') || document.body
  const els = [...main.querySelectorAll('*')]
  const uniq = (f) => [...new Set(els.map(f))].sort()
  const cs = (e) => getComputedStyle(e)
  const h = (sel) => [...document.querySelectorAll(sel)].slice(0, 12).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] })
  const heads = [...document.querySelectorAll('h1,h2,h3')].map((e) => [e.tagName, e.innerText.slice(0, 40), cs(e).fontSize, cs(e).fontWeight])
  return {
    w: innerWidth,
    scroll: [...document.querySelectorAll('main, [role=dialog]')].map((e) => [e.tagName, e.scrollWidth, e.clientWidth]),
    sizes: uniq((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) ? cs(e).fontSize : '').filter(Boolean),
    weights: uniq((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) ? cs(e).fontWeight : '').filter(Boolean),
    dur: uniq((e) => cs(e).transitionDuration + '|' + cs(e).animationDuration),
    shadows: uniq((e) => cs(e).boxShadow).filter((s) => s !== 'none'),
    heads,
    rows: h('ul[aria-label] > li'),
    buttons: [...document.querySelectorAll('main button, [role=dialog] button')].slice(0, 40).map((e) => { const r = e.getBoundingClientRect(); return [(e.getAttribute('aria-label') || e.innerText || '').slice(0, 24), Math.round(r.width), Math.round(r.height)] }),
    unnamed: [...document.querySelectorAll('button,input,select')].filter((e) => !(e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || e.labels?.length)).length,
  }
})
const shot = async (page, name, full = true) => { await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: full }) }
const ready = (page, text = 'Role Admin') => page.getByText(text).first().waitFor({ timeout: 150000 })

test('uxF top up overload', async ({ page }) => {
  test.setTimeout(600_000)
  await go(page, '/projects')
  const st = await call(page, 'GET', `${API}/projects/${S.project}/statuses`)
  const status_id = (st.items ?? st)[0].id
  const me = S.members[0][0]
  S.ids2 = []
  for (let i = 1; i <= 5; i++) {
    const t = await call(page, 'POST', `${API}/tasks`, { project_id: S.project, status_id, title: `UX test 2026-12-25 Today ${i}`, assignee_ids: [me], due_at: new Date().toLocaleDateString('en-CA') + 'T12:00:00Z', milestone_id: S.m1 })
    S.ids2.push(t.id)
    await call(page, 'PUT', `${AI}/tasks/${t.id}/estimate`, { estimate: 2 })
  }
  fs.writeFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), JSON.stringify(S))
})

for (const [w, h] of widths) {
  test(`uxF team view ${w}`, async ({ page }) => {
    test.setTimeout(600_000)
    await page.setViewportSize({ width: w, height: h })
    await go(page, `/workload?project=${S.project}`)
    await ready(page)
    await page.waitForTimeout(1500)
    await shot(page, `ux-F-workload-team-${w}`)
    fs.writeFileSync(path.join(dir, `m-workload-team-${w}.json`), JSON.stringify(await measure(page), null, 1))
    await go(page, `/workload?project=${S.project}&view=objectives`)
    await page.waitForTimeout(25000)
    await shot(page, `ux-F-workload-objectives-${w}`)
    fs.writeFileSync(path.join(dir, `m-workload-objectives-${w}.json`), JSON.stringify(await measure(page), null, 1))
    await go(page, `/workload?project=${S.project}&member=${S.members[0][0]}`)
    await page.waitForTimeout(25000)
    await shot(page, `ux-F-workload-member-${w}`)
    fs.writeFileSync(path.join(dir, `m-workload-member-${w}.json`), JSON.stringify(await measure(page), null, 1))
  })
}

// ---- interactions as owner at 1440 ----
const notes = []
const note = (k, v) => { notes.push([k, v]); fs.appendFileSync(path.join(dir, 'notes.txt'), `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}\n`) }
const params = `period=week&project_id=${S.project}`

test('uxF rebalance flow', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/workload?project=${S.project}`)
  await ready(page)
  const mine = new Set([...S.ids, ...(S.ids2 || [])])
  const sug = await page.evaluate(async (u) => (await fetch(u)).json(), `${AI}/workload/rebalance?${params}`)
  note('rebalance api', sug)
  const foreign = (sug.suggestions || []).flatMap((s) => s.task_ids).filter((id) => !mine.has(id))
  note('foreign tasks in suggestion', foreign.length)
  expect(foreign, 'rebalance must only touch UX test tasks').toEqual([])
  const t0 = Date.now()
  await page.getByRole('button', { name: 'Rebalance' }).first().click()
  await page.getByRole('dialog').waitFor()
  note('rebalance dialog open ms', Date.now() - t0)
  await page.waitForTimeout(2500)
  await shot(page, 'ux-F-rebalance-dialog-1440', false)
  note('dialog text', await page.getByRole('dialog').innerText())
  note('dialog measure', await page.getByRole('dialog').evaluate((d) => { const r = d.getBoundingClientRect(); return [r.width, r.height, getComputedStyle(d).borderRadius, [...d.querySelectorAll('button')].map((b) => [b.innerText || b.getAttribute('aria-label'), Math.round(b.getBoundingClientRect().height)])] }))
  const acc = page.getByRole('dialog').getByRole('button', { name: /^Accept/ })
  note('accept buttons', await acc.count())
  if (await acc.count()) {
    await acc.first().click()
    await page.waitForTimeout(1500)
    await shot(page, 'ux-F-rebalance-applied-1440', false)
    note('toast', await page.locator('[data-sonner-toast]').allInnerTexts())
    await page.waitForTimeout(3000)
    await shot(page, 'ux-F-rebalance-after-1440', false)
    note('rows after', await page.locator('main').innerText().then((t) => t.slice(0, 700)))
    const undo = page.locator('[data-sonner-toast]').getByRole('button', { name: 'Undo' })
    note('undo present after 4.5s', await undo.count())
    if (await undo.count()) {
      await undo.first().click()
      await page.waitForTimeout(4000)
      await shot(page, 'ux-F-rebalance-undone-1440', false)
      note('rows after undo', await page.locator('main').innerText().then((t) => t.slice(0, 700)))
    }
  }
})

test('uxF rebalance timing', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/workload?project=${S.project}`)
  await ready(page)
  const maya = () => page.locator('main').innerText().then((t) => (t.match(/Maya Okafor\s*(\d+) of (\d+)/) || [])[0])
  note('t2 maya before', await maya())
  await page.getByRole('button', { name: 'Rebalance' }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /^Accept/ }).waitFor({ timeout: 60000 })
  const t0 = Date.now()
  await page.getByRole('dialog').getByRole('button', { name: /^Accept/ }).click()
  const log = []
  let toastGone = null, toastSeen = null
  for (let i = 0; i < 160; i++) {
    const n = await page.locator('[data-sonner-toast]').count()
    if (n && toastSeen === null) toastSeen = Date.now() - t0
    if (!n && toastSeen !== null && toastGone === null) toastGone = Date.now() - t0
    const m = await maya()
    if (log.at(-1)?.[1] !== m) log.push([Date.now() - t0, m])
    if (i === 2) await shot(page, 'ux-F-rebalance-applied-1440', false)
    await page.waitForTimeout(250)
  }
  note('t2 toast seen ms / gone ms', [toastSeen, toastGone])
  note('t2 maya timeline', log)
})

test('uxF top up 1pt', async ({ page }) => {
  test.setTimeout(600_000)
  await go(page, '/projects')
  const st = await call(page, 'GET', `${API}/projects/${S.project}/statuses`)
  const status_id = (st.items ?? st)[0].id
  S.ids3 = []
  for (let i = 1; i <= 3; i++) S.ids3.push((await call(page, 'POST', `${API}/tasks`, { project_id: S.project, status_id, title: `UX test 2026-12-25 Small ${i}`, assignee_ids: [S.members[0][0]], due_at: new Date().toLocaleDateString('en-CA') + 'T12:00:00Z', milestone_id: S.m1 })).id)
  fs.writeFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), JSON.stringify(S))
})

test('uxF probe rebalance api', async ({ page }) => {
  test.setTimeout(300_000)
  await go(page, '/projects')
  const r = await page.evaluate(async (u) => { const t = Date.now(); const x = await fetch(u); return [x.status, Date.now() - t, (await x.text()).slice(0, 900)] }, `${AI}/workload/rebalance?${params}`)
  note('probe rebalance', r)
  const w = await page.evaluate(async (u) => { const t = Date.now(); const x = await fetch(u); return [x.status, Date.now() - t, (await x.text()).slice(0, 700)] }, `${AI}/workload?${params}`)
  note('probe workload', w)
})

test('uxF top up movable', async ({ page }) => {
  test.setTimeout(600_000)
  await go(page, '/projects')
  const st = await call(page, 'GET', `${API}/projects/${S.project}/statuses`)
  const status_id = (st.items ?? st)[0].id
  S.ids4 = []
  for (let i = 1; i <= 4; i++) S.ids4.push((await call(page, 'POST', `${API}/tasks`, { project_id: S.project, status_id, title: `UX test 2026-12-25 Weekend ${i}`, assignee_ids: [S.members[0][0]], due_at: '2026-12-27T12:00:00Z', milestone_id: S.m1 })).id)
  fs.writeFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), JSON.stringify(S))
})

test('uxF rebalance undo', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/workload?project=${S.project}`)
  await ready(page)
  const st = await call(page, 'GET', `${API}/projects/${S.project}/statuses`)
  const status_id = (st.items ?? st)[0].id
  for (let i = 5; i <= 7; i++) await call(page, 'POST', `${API}/tasks`, { project_id: S.project, status_id, title: `UX test 2026-12-25 Weekend ${i}`, assignee_ids: [S.members[0][0]], due_at: '2026-12-27T12:00:00Z', milestone_id: S.m1 })
  await go(page, `/workload?project=${S.project}`)
  await ready(page)
  const maya = () => page.locator('main').innerText().then((t) => (t.match(/Maya Okafor\s*(\d+) of (\d+)/) || [])[0])
  note('t3 before', await maya())
  await page.getByRole('button', { name: 'Rebalance' }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /^Accept/ }).waitFor({ timeout: 60000 })
  await page.waitForTimeout(1500)
  await shot(page, 'ux-F-rebalance-dialog-moves-1440', false)
  note('t3 dialog', await page.getByRole('dialog').innerText())
  await page.getByRole('dialog').getByRole('button', { name: /^Accept/ }).click()
  const undo = page.locator('[data-sonner-toast]').getByRole('button', { name: 'Undo' })
  await undo.first().waitFor({ timeout: 30000 })
  await shot(page, 'ux-F-rebalance-toast-1440', false)
  await undo.first().click()
  note('t3 undo clicked', Date.now())
  await page.waitForTimeout(8000)
  note('t3 toasts after undo', await page.locator('[data-sonner-toast]').allInnerTexts())
  await shot(page, 'ux-F-rebalance-undone-1440', false)
  for (let i = 0; i < 20; i++) { const m = await maya(); if (/17 of|21 of/.test(m)) { note('t3 after undo', m); break } await page.waitForTimeout(3000) }
  note('t3 final', await maya())
})

test('uxF member panel edits', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/workload?project=${S.project}&member=${S.members[0][0]}`)
  await page.getByText('Capacity a week').waitFor({ timeout: 150000 })
  await page.waitForTimeout(3000)
  const inputs = page.getByRole('spinbutton')
  note('t4 spinbuttons', await inputs.count())
  note('t4 first estimate aria', await inputs.nth(1).getAttribute('aria-label'))
  note('t4 panel tabs', await page.getByRole('tab').allInnerTexts())
  note('t4 panel headings', await page.locator('h2,h3,section[aria-label]').evaluateAll((e) => e.map((x) => x.innerText?.slice(0, 40) || x.getAttribute('aria-label'))))
  // estimate edit with Enter
  const t0 = Date.now()
  await inputs.nth(1).fill('3')
  await inputs.nth(1).press('Enter')
  await page.waitForTimeout(800)
  await shot(page, 'ux-F-panel-estimate-800ms-1440', false)
  note('t4 toast after estimate', await page.locator('[data-sonner-toast]').allInnerTexts())
  await page.waitForTimeout(6000)
  note('t4 estimate value after 6.8s', await inputs.nth(1).inputValue())
  note('t4 maya row after estimate', await page.locator('main').innerText().then((t) => (t.match(/Maya Okafor\s*(\d+) of (\d+)/) || [])[0]))
  // Move to menu
  await page.getByRole('button', { name: /Move to/ }).first().click()
  await page.waitForTimeout(800)
  await shot(page, 'ux-F-panel-moveto-menu-1440', false)
  note('t4 moveto menu', await page.locator('[role=menu], [role=listbox], [role=dialog]').allInnerTexts())
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
  note('t4 panel still open after Esc on menu', await page.getByText('Capacity a week').count())
  await page.keyboard.press('Escape')
  await page.waitForTimeout(800)
  note('t4 panel open after second Esc', await page.getByText('Capacity a week').count())
  note('t4 url after Esc', page.url())
})

test('uxF capacity and empty', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/workload?project=${S.project}`)
  await ready(page)
  await page.getByRole('button', { name: 'Set capacity' }).first().click()
  const d = page.getByRole('dialog')
  await d.waitFor()
  await page.waitForTimeout(800)
  await shot(page, 'ux-F-capacity-dialog-1440', false)
  note('t5 capacity dialog text', await d.innerText())
  note('t5 unit toggle', await d.getByRole('button', { pressed: true }).allInnerTexts())
  note('t5 capacity dialog focus', await page.evaluate(() => document.activeElement?.tagName + ':' + (document.activeElement?.getAttribute('aria-label') || document.activeElement?.id || document.activeElement?.innerText?.slice(0, 20))))
  note('t5 capacity measure', await d.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, [...e.querySelectorAll('input')].map((i) => Math.round(i.getBoundingClientRect().height))] }))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(600)
  note('t5 dialog closed by Esc', await d.count() === 0)
  // empty project state
  const empty = await call(page, 'POST', `${API}/projects`, { name: 'UX test 2026-12-25 Empty', key: S.key.slice(0, 3) + 'Q', color: '#5e6ad2' })
  S.empty = empty.id
  fs.writeFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), JSON.stringify(S))
  await go(page, `/workload?project=${S.empty}`)
  await ready(page, 'Role Admin')
  await page.waitForTimeout(2000)
  await shot(page, 'ux-F-workload-empty-project-1440', false)
  note('t5 empty main', await page.locator('main').innerText().then((t) => t.slice(0, 500)))
  // objectives tab in empty project and range switch timing
  for (const r of ['sprint', 'month', 'quarter', 'year']) {
    await go(page, `/workload?project=${S.project}&range=${r}`)
    await ready(page)
    await page.waitForTimeout(2000)
    await shot(page, `ux-F-workload-range-${r}-1440`, false)
    note(`t5 range ${r}`, await page.locator('main').innerText().then((t) => t.slice(0, 650).replace(/\n/g, ' | ')))
  }
})

test('uxF bars', async ({ page }) => {
  test.setTimeout(600_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/workload?project=${S.project}`)
  await ready(page)
  await page.waitForTimeout(2500)
  note('t6 bars', await page.evaluate(() => [...document.querySelectorAll('ul[aria-label] > li')].map((li) => [li.innerText.split('\n').slice(0, 2).join(' '), [...li.querySelectorAll('.h-2 span')].map((s) => [s.className.replace(/h-full|rounded-\S+/g, '').trim(), s.style.width || s.style.left, Math.round(s.getBoundingClientRect().width), getComputedStyle(s).backgroundColor]), (() => { const c = li.querySelector('.h-2'); const r = c.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width)] })()])))
  note('t6 cols x', await page.evaluate(() => [...document.querySelectorAll('ul[aria-label] > li')].map((li) => [...li.children].flatMap((c) => [Math.round(c.getBoundingClientRect().x)]).join(','))))
})

const m1 = () => S.members.find((m) => /Member One/.test(m[1]))[0]
test('uxF seed member1', async ({ page }) => {
  test.setTimeout(600_000)
  await go(page, '/projects')
  const st = await call(page, 'GET', `${API}/projects/${S.project}/statuses`)
  const status_id = (st.items ?? st)[0].id
  S.ids5 = []
  for (let i = 1; i <= 4; i++) {
    const t = await call(page, 'POST', `${API}/tasks`, { project_id: S.project, status_id, title: `UX test 2026-12-25 Member1 task ${i}`, assignee_ids: [m1()], due_at: '2026-12-26T12:00:00Z', milestone_id: S.m1 })
    S.ids5.push(t.id)
    await call(page, 'PUT', `${AI}/tasks/${t.id}/estimate`, { estimate: 4 })
  }
  fs.writeFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), JSON.stringify(S))
})

test('uxF member1 views', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/workload')
  await page.waitForTimeout(30000)
  await shot(page, 'ux-F-member-workload-direct-1440', false)
  note('t7 member direct /workload', await page.locator('main').innerText().then((t) => t.slice(0, 400).replace(/\n/g, ' | ')))
  note('t7 nav has Workload', await page.getByRole('link', { name: 'Workload' }).count())
  await go(page, '/tasks?view=mine')
  await page.getByRole('button', { name: /Ask for help/ }).first().waitFor({ timeout: 200000 }).catch(() => note('t7 your load', 'not found in 200s'))
  await page.waitForTimeout(3000)
  await shot(page, 'ux-F-member-mytasks-1440', false)
  note('t7 mytasks top', await page.locator('main').innerText().then((t) => t.slice(0, 500).replace(/\n/g, ' | ')))
  const ask = page.getByRole('button', { name: /Ask for help/ })
  note('t7 ask buttons', await ask.count())
  if (await ask.count()) {
    await ask.first().click()
    await page.getByRole('dialog').waitFor()
    await page.waitForTimeout(1500)
    await shot(page, 'ux-F-help-dialog-1440', false)
    note('t7 help dialog', await page.getByRole('dialog').innerText())
    note('t7 help focus', await page.evaluate(() => document.activeElement?.tagName + ':' + (document.activeElement?.getAttribute('aria-label') || document.activeElement?.innerText?.slice(0, 20))))
    await page.getByRole('dialog').getByRole('combobox').click()
    await page.waitForTimeout(500)
    note('t7 recipients', await page.getByRole('option').allInnerTexts())
    await shot(page, 'ux-F-help-recipients-1440', false)
    await page.getByRole('option', { name: 'Role Member Two' }).click()
    await page.getByRole('dialog').getByRole('checkbox').first().click()
    await page.getByRole('dialog').getByRole('checkbox').nth(1).click()
    await page.waitForTimeout(400)
    await shot(page, 'ux-F-help-filled-1440', false)
    note('t7 help filled text', await page.getByRole('dialog').innerText())
    const send = page.getByRole('dialog').getByRole('button', { name: /^(Send|Ask)/ })
    note('t7 send buttons', await send.allInnerTexts())
    await send.first().click()
    await page.waitForTimeout(2500)
    await shot(page, 'ux-F-help-sent-1440', false)
    note('t7 toast', await page.locator('[data-sonner-toast]').allInnerTexts())
  }
})

test('uxF member1 api', async ({ page }) => {
  test.setTimeout(300_000)
  await go(page, '/projects')
  const me = m1()
  for (const u of [`${AI}/workload?period=week`, `${AI}/workload/member/${me}?period=week`, `${AI}/workload/settings`, `${AI}/workload/teams`])
    note('t8 member1 GET ' + u.replace(AI, ''), await page.evaluate(async (x) => { const r = await fetch(x); return [r.status, (await r.text()).slice(0, 160)] }, u))
})

test('uxF member1 card net', async ({ page }) => {
  test.setTimeout(400_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const seen = []
  page.on('response', (r) => { if (/workload|help-requests/.test(r.url())) seen.push([r.status(), r.url().replace(/.*workspaces\//, '').slice(0, 120)]) })
  await go(page, '/tasks?view=mine')
  await page.waitForTimeout(60000)
  note('t9 workload calls on My tasks', seen)
  note('t9 card in DOM', await page.locator('section[aria-label="Your load"]').count())
  note('t9 header text', await page.locator('main').innerText().then((t) => t.slice(0, 160).replace(/\n/g, ' | ')))
  await shot(page, 'ux-F-member-mytasks-60s-1440', false)
})

test('uxF release explore', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/projects/${S.project}/release`)
  await page.waitForTimeout(40000)
  await shot(page, 'ux-F-release-first-1440', false)
  note('r1 main', await page.locator('main').innerText().then((t) => t.slice(0, 900).replace(/\n/g, ' | ')))
  note('r1 buttons', await page.locator('main button, main a').allInnerTexts().then((a) => a.filter(Boolean).slice(0, 30)))
  for (const [k, u] of [['quality', `${AI}/projects/${S.project}/quality`], ['releases', `${AI}/projects/${S.project}/releases`]])
    note('r1 api ' + k, await page.evaluate(async (x) => { const r = await fetch(x); return [r.status, (await r.text()).slice(0, 500)] }, u))
})

test('uxF seed m1 overdue', async ({ page }) => {
  test.setTimeout(600_000)
  await go(page, '/projects')
  const st = await call(page, 'GET', `${API}/projects/${S.project}/statuses`)
  const status_id = (st.items ?? st)[0].id
  S.ids6 = []
  for (let i = 1; i <= 2; i++) S.ids6.push((await call(page, 'POST', `${API}/tasks`, { project_id: S.project, status_id, title: `UX test 2026-12-25 Handover ${i}`, assignee_ids: [m1()], due_at: '2026-12-01T12:00:00Z', milestone_id: S.m1 })).id)
  fs.writeFileSync(path.join(os.tmpdir(), 'circleai-pw', 'uxF.json'), JSON.stringify(S))
})

test('uxF member1 ask mine', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/tasks?view=mine')
  await page.getByRole('button', { name: /Ask for help/ }).first().waitFor({ timeout: 200000 })
  await page.getByRole('button', { name: /Ask for help/ }).first().click()
  const d = page.getByRole('dialog')
  await d.waitFor()
  const tw = Date.now()
  await d.getByRole('checkbox').first().waitFor({ timeout: 150000 }).catch(() => {})
  note('t10 ms until tasks listed', Date.now() - tw)
  await page.waitForTimeout(1500)
  note('t10 tasks offered', await d.getByRole('checkbox').evaluateAll((c) => c.map((x) => x.closest('label').innerText.replace(/\n/g, ' '))))
  await d.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Role Member Two' }).click()
  const boxes = d.getByRole('checkbox')
  for (let i = 0; i < await boxes.count(); i++) if (/Member1 task [12]\b/.test(await boxes.nth(i).evaluate((x) => x.closest('label').innerText))) await boxes.nth(i).click()
  await d.getByPlaceholder('Say why, in a line').fill('UX test 2026-12-25 over capacity this week')
  await shot(page, 'ux-F-help-mine-1440', false)
  await d.getByRole('button', { name: 'Send request' }).click()
  await page.waitForTimeout(2000)
  note('t10 toast', await page.locator('[data-sonner-toast]').allInnerTexts())
  await page.waitForTimeout(25000)
  note('t10 card after send', await page.locator('section[aria-label="Your load"]').innerText().catch(() => 'none'))
})

test('uxF member2 inbox help', async ({ page }) => {
  test.setTimeout(1200_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/inbox')
  await page.getByRole('button', { name: 'Accept', exact: true }).first().waitFor({ timeout: 200000 })
  await page.waitForTimeout(3000)
  await shot(page, 'ux-F-help-inbox-1440', false)
  for (let n = 0; n < 8; n++) {
    const acc = page.getByRole('button', { name: 'Accept', exact: true })
    if (!(await acc.count())) break
    const row = acc.first().locator('xpath=ancestor::div[contains(@class,"border-b")][1]')
    const text = (await row.innerText()).replace(/\n/g, ' ')
    const mine = /Member1 task/.test(text)
    note('t11 row', text.slice(0, 200))
    await (mine ? acc.first() : row.getByRole('button', { name: 'Decline', exact: true })).click()
    await page.waitForTimeout(2000)
    note('t11 ' + (mine ? 'accept' : 'decline') + ' toast', await page.locator('[data-sonner-toast]').allInnerTexts())
    await shot(page, `ux-F-help-${mine ? 'accepted' : 'declined'}-1440`, false)
    await page.waitForTimeout(5000)
  }
})

test('uxF member2 inbox only', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/inbox')
  await page.waitForTimeout(60000)
  await shot(page, 'ux-F-help-inbox-1440', false)
  note('t11 inbox', await page.locator('main').innerText().then((t) => t.slice(0, 900).replace(/\n/g, ' | ')))
})

test('uxF member2 accept probe', async ({ page }) => {
  test.setTimeout(900_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const seen = []
  page.on('response', async (r) => { if (/help-requests/.test(r.url()) && r.request().method() === 'POST') seen.push([r.status(), r.url().replace(/.*workspaces\//, '').slice(0, 100), r.request().postData(), r.request().headers()['content-type'], (await r.text()).slice(0, 300)]) })
  await go(page, '/inbox')
  await page.getByRole('button', { name: 'Accept', exact: true }).first().waitFor({ timeout: 200000 })
  await page.waitForTimeout(2000)
  const row = page.getByRole('button', { name: 'Accept', exact: true }).first().locator('xpath=ancestor::div[contains(@class,"border-b")][1]')
  const text = (await row.innerText()).replace(/\n/g, ' ')
  note('t12 first row', text.slice(0, 160))
  if (!/Member1 task/.test(text)) return note('t12', 'first row is not my request, skipped')
  await row.getByRole('button', { name: 'Accept', exact: true }).click()
  await page.waitForTimeout(4000)
  await shot(page, 'ux-F-help-accept-error-1440', false)
  note('t12 accept network', seen)
  note('t12 toast', await page.locator('[data-sonner-toast]').allInnerTexts())
})
