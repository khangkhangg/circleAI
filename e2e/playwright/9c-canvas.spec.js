const { test, expect, go, shared, share } = require('./helpers')

const DAY = 86_400_000
const day = (ahead) => `${new Date(Date.now() + ahead * DAY).toLocaleDateString('en-CA')}T12:00:00Z`
const URL = 'http://localhost:5275'

/** Calls the app as the signed-in user, to make this file's own data. */
async function call(page, method, url, data) {
  const reply = await page.request.fetch(url, { method, data, headers: { Origin: URL }, timeout: 120_000 })
  expect(reply.status(), `${method} ${url} ${await reply.text()}`).toBeLessThan(400)
  return reply.status() === 204 ? null : reply.json().catch(() => null)
}

/** 1 project with 2 milestones, a feature, a late link and an on-time link. Made once, then reused. */
async function canvas(page) {
  if (shared().canvas) return shared().canvas
  const all = await call(page, 'GET', '/api/v1/workspaces')
  const workspace = (all.find((w) => w.name === 'Harbor & Finch') ?? all[0]).id
  const root = `/api/v1/workspaces/${workspace}`
  const name = `PW test canvas ${Date.now().toString().slice(-6)}`
  const key = Array.from({ length: 4 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join('')
  const project = (await call(page, 'POST', `${root}/projects`, { name, key, color: '#5e6ad2' })).id
  const base = `${root}/projects/${project}`
  const first = (await call(page, 'POST', `${base}/milestones`, { name: 'PW M1', target_at: day(30) })).id
  const last = (await call(page, 'POST', `${base}/milestones`, { name: 'PW M2 Launch', target_at: day(200) })).id
  // the task body needs a status, which no other call here supplies
  const statuses = await call(page, 'GET', `${base}/statuses`)
  const status_id = (statuses.items ?? statuses)[0].id
  const task = async (title, extra) => (await call(page, 'POST', `${root}/tasks`, { project_id: project, status_id, title, ...extra })).id
  const feature = await task('PW feature', { milestone_id: first })
  await call(page, 'PUT', `/ai/workspaces/${workspace}/tasks/${feature}/feature`, {})
  const child = (title, start, due) => task(title, { milestone_id: first, parent_task_id: feature, due_start_at: day(start), due_at: day(due) })
  const blocker = await child('PW blocker', 5, 20)
  const blocked = await child('PW blocked', 2, 8)
  const next = await child('PW next', 10, 15)
  await child('PW early', -8, -3)
  await task('PW far', { milestone_id: last, due_start_at: day(180), due_at: day(190) })
  for (const [from, to] of [[blocker, blocked], [blocked, next]]) await call(page, 'POST', `${root}/tasks/${from}/relations`, { type: 'blocks', task_id: to })
  const made = { workspace, project, name, key,feature, blocker, blocked, next }
  share({ canvas: made })
  return made
}

const chart = (page) => page.locator('div.overflow-x-auto').filter({ hasText: 'PW blocker' }).first()
const bar = (page, title) => chart(page).locator('div.border-b:is(.h-8, .h-11)').filter({ has: page.getByRole('button', { name: title, exact: true }) }).locator('rect[height="24"]')
const box = (locator) => locator.boundingBox()
const near = (actual, wanted, what, by = 1.5) => expect.soft(Math.abs(actual - wanted), `${what}: ${actual} against ${wanted}`).toBeLessThanOrEqual(by)

/** The widths follow the dates, and both link lines meet their bars. */
async function drawn(page, made, px, when) {
  // features start closed on the timelines, and a resize closes them again
  const open = page.getByRole('button', { name: 'Open PW feature' })
  if (await open.count()) await open.click()
  await expect(bar(page, 'PW blocker')).toBeVisible()
  const [blocker, blocked, next] = await Promise.all(['PW blocker', 'PW blocked', 'PW next'].map((t) => box(bar(page, t))))
  near(blocker.width, 16 * px, `${when}, width of the 16 day bar`)
  near(blocked.width, 7 * px, `${when}, width of the 7 day bar`)
  near(blocker.x - blocked.x, 3 * px, `${when}, the bars start 3 days apart`)
  await expect(chart(page).locator('g[data-link]')).toHaveCount(2)
  const line = (from, to) => box(chart(page).locator(`g[data-link="${from} ${to}"] path`).first())
  const late = await line(made.blocker, made.blocked)
  near(late.x, blocked.x + blocked.width, `${when}, late line ends at the blocked bar`, 3)
  near(late.x + late.width, blocker.x + blocker.width + 8, `${when}, late line starts at the blocker bar`, 9)
  near(Math.min(late.y, late.y + late.height), Math.min(blocker.y, blocked.y) + 12, `${when}, late line top row`, 3)
  near(late.y + late.height, Math.max(blocker.y, blocked.y) + 12, `${when}, late line bottom row`, 3)
  const onTime = await line(made.blocked, made.next)
  near(onTime.y, blocked.y + 24, `${when}, second line starts at the bottom of the blocked bar`, 3)
  near(onTime.y + onTime.height, next.y, `${when}, second line ends at the top of the next bar`, 3)
  await expect(chart(page).locator(`g[data-link="${made.blocker} ${made.blocked}"]`)).toHaveClass(/stroke-destructive/)
  await expect(chart(page).locator(`g[data-link="${made.blocked} ${made.next}"]`)).not.toHaveClass(/stroke-destructive/)
}

const sideways = (page) => page.evaluate(() => [...document.querySelectorAll('html, body, main')].some((el) => el.scrollWidth > el.clientWidth + 1))

test('roadmap: headline, bars, link lines, scrolling, zoom and resize to 1024', async ({ page }) => {
  const made = await canvas(page)
  await go(page, `/projects/${made.project}/roadmap`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('PW blocked waits on a task due 12 days after it.')
  await expect(page.getByRole('list', { name: 'Legend' })).toContainText('Blocker is due after the task it blocks')
  await expect(page.getByRole('region', { name: 'Blocking' })).toContainText('12 days')
  await expect(chart(page)).toContainText('0 of 4')
  await drawn(page, made, 6.75, 'Months at 1440')

  const scroller = chart(page)
  const at = () => scroller.evaluate((el) => ({ left: el.scrollLeft, max: el.scrollWidth - el.clientWidth }))
  expect((await at()).max, 'the chart fits the 1440 window').toBeLessThanOrEqual(1)

  const zoom = page.getByRole('group', { name: 'Zoom' })
  await zoom.getByRole('button', { name: 'Weeks' }).click()
  await drawn(page, made, 13.5, 'Weeks')
  await zoom.getByRole('button', { name: 'Months' }).click()

  await page.setViewportSize({ width: 1024, height: 900 })
  await page.waitForTimeout(3000)
  await drawn(page, made, 6.75, 'resized to 1024')
  expect.soft(await sideways(page), 'sideways page scroll at 1024').toBe(false)
  const frame = await box(scroller)
  expect.soft(frame.x + frame.width, 'the chart fits the 1024 window').toBeLessThanOrEqual(1025)
  expect.soft((await at()).max, 'the narrow chart still scrolls').toBeGreaterThan(200)
})

test('work timeline: bars and link lines at 1440 and 1024', async ({ page }) => {
  const made = await canvas(page)
  await go(page, `/projects/${made.project}/work?view=timeline`)
  await page.getByRole('button', { name: 'Display' }).click()
  await page.getByRole('switch', { name: 'Show links' }).click()
  await page.keyboard.press('Escape')
  await drawn(page, made, 14.4, 'work timeline at 1440')
  await page.setViewportSize({ width: 1024, height: 900 })
  await page.waitForTimeout(3000)
  await drawn(page, made, 14.4, 'work timeline at 1024')
  expect.soft(await sideways(page), 'sideways page scroll at 1024').toBe(false)
})

test('portfolio timeline: a project row with its bar and diamonds at 1440 and 1024', async ({ page }) => {
  const made = await canvas(page)
  await go(page, '/projects')
  await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'Timeline' }).click()
  const timeline = page.getByRole('region', { name: 'Timeline' })
  const row = timeline.getByRole('button', { name: new RegExp(made.name) })
  for (const zoom of ['Year', 'Quarter']) {
    await page.getByRole('group', { name: 'Zoom' }).getByRole('button', { name: zoom }).click()
    for (const width of [1440, 1024]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(row).toBeVisible()
      await expect(row.locator('rect').first()).toBeVisible()
      expect(await row.locator('path').count(), 'milestone diamonds').toBeGreaterThanOrEqual(2)
      expect.soft(await sideways(page), `sideways page scroll, ${zoom} at ${width}`).toBe(false)
    }
  }
  await row.click()
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible()
})

// No model is set on the server, so the browser answers the Ask addresses itself. Nothing reaches the Pi.
test('Ask extras with stubbed answers: start rows, suggestions, gaps, send and put in doc', async ({ page }) => {
  const made = await canvas(page)
  const posts = []
  const task = (at, title) => ({ at, title, text: `${title} is needed.`, sources: [1] })
  const source = { n: 1, kind: 'task', title: 'PW blocker', link: `/work/${made.project}/${made.blocker}`, at: day(0), private: null, note_id: null, text: 'PW stub source', speaker: null, start: null }
  const answer = (id, more) => ({ id, project_id: made.project, question: `PW stub ${id}`, at: day(0), state: 'done', target: null, sent_by: null, ai: 'on', sentences: [], sources: [source], read: 1, used: 1, removed: 0, deleted: 0, seconds: 1, remote: false, typical: null, ...more })
  const answers = {
    suggest: answer('suggest', { kind: 'suggest', sentences: [task(0, 'PW first idea'), task(1, 'PW second idea')] }),
    research: answer('research', { kind: 'research', sentences: [{ heading: 'PW heading', text: 'PW finding.', sources: [1] }, { gap: true, text: 'PW missing fact', sources: [] }] }),
    draft: answer('draft', { kind: 'draft', target: made.feature, sentences: [{ heading: 'Goal', text: 'PW drafted line.', sources: [1] }] }),
  }
  await page.route(/\/ai\/workspaces\/[^/]+\/(projects\/[^/]+\/)?asks(\/|$|\?)/, async (route) => {
    const request = route.request()
    const [, id, action] = new (require('url').URL)(request.url()).pathname.match(/asks\/?([^/]*)\/?(.*)$/)
    const reply = (json) => route.fulfill({ json })
    if (request.method() === 'GET') return reply(id ? answers[id] : { questions: [], ai: 'on' })
    const body = request.postDataJSON()
    posts.push({ id, action, body })
    if (!id) return reply({ id: body.kind })
    if (action === 'accept') answers[id].sentences[body.n].task_id = made.blocker
    if (action === 'decline') answers[id].sentences[body.n].declined = true
    if (action === 'send') return reply(body.rewrite ? { sent: 'PW person' } : { check: 'a private note', name: 'PW person' })
    if (action === 'put') return reply(body.keep ? {} : { draft: 'PW draft to keep', task_id: made.feature })
    return reply({})
  })
  const ask = `/projects/${made.project}/ask`
  const sent = () => posts.at(-1)

  await go(page, ask)
  await page.getByRole('button', { name: 'Suggest work' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Ask' }).click()
  await expect(page).toHaveURL(/ask\/suggest$/)
  expect(sent().body).toEqual({ kind: 'suggest', question: '' })
  await page.getByRole('button', { name: 'Accept task' }).first().click()
  await expect(page.getByRole('link', { name: 'Open the task' })).toBeVisible()
  await page.getByRole('button', { name: 'Decline' }).click()
  await expect(page.getByText('Declined', { exact: true })).toBeVisible()
  expect(posts.slice(-2).map((p) => [p.action, p.body.n])).toEqual([['accept', 0], ['decline', 1]])

  await page.getByRole('button', { name: 'More', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Send to a person' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(dialog).toContainText('This answer used a private note')
  await dialog.getByRole('button', { name: 'Write it again without it' }).click()
  await expect(dialog).toContainText('Sent to PW person')
  expect(sent().body.rewrite).toBe(true)

  await go(page, ask)
  await page.getByRole('button', { name: 'Research a question' }).click()
  await page.getByRole('textbox', { name: 'Question' }).fill('PW what is missing')
  await page.getByRole('textbox', { name: 'Question' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'What the material does not say' })).toBeVisible()
  await expect(page.getByText('PW missing fact')).toBeVisible()
  expect(sent().body).toEqual({ kind: 'research', question: 'PW what is missing' })

  await go(page, ask)
  await page.getByRole('button', { name: 'Draft from a template' }).click()
  await page.getByRole('menuitem', { name: 'PRD for PW feature' }).click()
  await expect(page).toHaveURL(/ask\/draft$/)
  expect(sent().body).toMatchObject({ kind: 'draft', target: made.feature })
  await page.getByRole('button', { name: 'Put in the doc of PW feature' }).click()
  await expect(page.getByRole('dialog')).toContainText('PW draft to keep')
  await page.getByRole('button', { name: 'Keep' }).click()
  await expect(page).toHaveURL(new RegExp(`/work/${made.project}/${made.feature}`))
})

function wav(seconds = 2, rate = 16000) {
  const data = Buffer.alloc(seconds * rate * 2)
  for (let i = 0; i < data.length / 2; i++) data.writeInt16LE(Math.round(3000 * Math.sin((i * 440 * 2 * Math.PI) / rate)), i * 2)
  const head = Buffer.alloc(44)
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22)
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34)
  head.write('data', 36); head.writeUInt32LE(data.length, 40)
  return Buffer.concat([head, data])
}

/** A meeting of the canvas project, so that the lead has proposals to put in front of a guest. */
async function meeting(page, project) {
  await go(page, `/notes/upload?project=${project}`)
  await page.locator('input[type=file]').setInputFiles({ name: 'pw-test.wav', mimeType: 'audio/wav', buffer: wav() })
  await page.getByLabel('Title').fill(`PW test guest meeting ${Date.now()}`)
  await page.getByRole('checkbox').click()
  await page.getByRole('button', { name: 'Upload and process' }).click()
  await page.waitForURL(/\/notes\/(?!upload)[^/?]+/, { timeout: 120_000 })
  await expect(page.getByRole('heading', { name: 'Who spoke?' })).toBeVisible({ timeout: 300_000 })
  const voices = page.getByRole('group').filter({ has: page.getByRole('button', { name: 'Someone else' }) })
  const labels = []
  for (let i = 0; i < (await voices.count()); i++) labels.push(await voices.nth(i).getAttribute('aria-label'))
  for (const [i, label] of labels.entries()) {
    const voice = page.getByRole('group', { name: label, exact: true })
    await voice.getByRole('button', { name: 'Someone else' }).click()
    await voice.getByLabel('Name of the speaker').fill(`PW test voice ${i + 1}`)
    await voice.getByLabel('Name of the speaker').press('Enter')
  }
  await page.getByRole('button', { name: 'Confirm names' }).click()
  await expect(page.locator('a[href^="/inbox/"]').first()).toBeVisible()
}

test('guest: comment, accept and decline, then the lead reads them', async ({ page, browser }) => {
  const made = await canvas(page)
  await meeting(page, made.project)
  const guestName = `PW test guest ${Date.now()}`
  await go(page, `/projects/${made.project}/home`)
  await page.getByRole('button', { name: 'Share', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name', { exact: true }).fill(guestName)
  const offered = dialog.getByRole('group', { name: 'Waiting on the guest' }).getByRole('checkbox')
  await expect(offered.nth(1), '2 task proposals are offered').toBeVisible()
  await offered.nth(0).click()
  await offered.nth(1).click()
  await dialog.getByRole('group', { name: 'Tasks' }).getByRole('checkbox', { name: 'PW blocker' }).click()
  await dialog.getByRole('button', { name: 'Create link' }).click()
  const url = await dialog.getByRole('textbox', { name: 'Guest link' }).inputValue()
  const outside = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const guest = await outside.newPage()
  const errors = []
  guest.on('console', (m) => { if (m.type() === 'error' && !/Loading the font 'data:/.test(m.text())) errors.push(m.text().slice(0, 200)) })
  try {
    await guest.goto(url)
    const waiting = guest.getByRole('region', { name: 'Waiting on you' })
    const items = waiting.locator(':scope > div')
    await expect(items).toHaveCount(2)
    const titles = [await items.nth(0).locator('p').first().innerText(), await items.nth(1).locator('p').first().innerText()]
    const comment = async (scope, title, words) => {
      const field = scope.getByRole('textbox', { name: `Comment on ${title}` })
      await field.fill(words)
      await field.press('Enter')
      await expect(scope.getByText(words)).toBeVisible()
      await expect(field).toHaveValue('')
    }
    const tasks = guest.getByRole('region', { name: 'Tasks' })
    await comment(tasks, 'PW blocker', 'PW guest task comment')
    await comment(items.nth(0), titles[0], 'PW guest question')
    await items.nth(0).getByRole('button', { name: 'Accept task' }).click()
    await expect(items.nth(0).getByRole('status')).toContainText('You accepted.')
    await items.nth(1).getByRole('button', { name: 'Decline' }).click()
    await expect(items.nth(1).getByRole('status')).toHaveText('You declined.')
    await guest.reload()
    await expect(items.nth(0).getByRole('status')).toContainText('You accepted.')
    await expect(items.nth(1).getByRole('status')).toHaveText('You declined.')
    await expect(waiting.getByRole('button', { name: /^(Accept task|Decline)$/ })).toHaveCount(0)
    await expect(tasks.getByText('PW guest task comment')).toBeVisible()
    await guest.setViewportSize({ width: 390, height: 900 })
    expect.soft(await sideways(guest), 'sideways scroll at 390').toBe(false)
    expect.soft(errors, 'guest page console errors').toEqual([])

    await go(page, `/work/${made.project}/${made.blocker}`)
    await expect(page.getByText('PW guest task comment').first()).toBeVisible()
    await expect(page.getByText(`${guestName} (guest)`).first()).toBeVisible()
    const { waiting: inbox } = await call(page, 'GET', `/ai/workspaces/${made.workspace}/inbox`)
    for (const [title, words] of [[titles[0], 'Accepted'], [titles[1], 'Declined']]) {
      const proposal = inbox.find((p) => p.title === title && p.project_id === made.project)
      expect(proposal, `${title} still waits for the lead`).toBeTruthy()
      await go(page, `/inbox/${proposal.id}`)
      await expect(page.getByText(words, { exact: true }).first()).toBeVisible()
      await expect(page.getByText(`${guestName} (guest)`).first()).toBeVisible()
    }
  } finally {
    // the link gives access without sign-in, so it never outlives the test
    const { shares } = await call(page, 'GET', `/ai/workspaces/${made.workspace}/projects/${made.project}/shares`)
    for (const s of shares.filter((s) => s.guest_name === guestName)) await call(page, 'DELETE', `/ai/workspaces/${made.workspace}/shares/${s.id}`)
    await guest.reload()
    await expect.soft(guest.getByText('Cannot open this page')).toBeVisible()
    await outside.close()
  }
})
