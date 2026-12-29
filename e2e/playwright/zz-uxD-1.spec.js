// Tester D step 1: seed Aurora QA data (own project only) and walk the screens.
// Run: sh e2e/playwright/run.sh zz-uxD-1
const { test, signInAs } = require('./helpers')
const { PID, B, rec, api, body, shots3, go } = require('./zz-uxD-lib')
test.describe.configure({ mode: 'serial' })
test.setTimeout(1_200_000)
let o
test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: require('path').join(require('os').tmpdir(), 'circleai-pw', 'state.json') })
  o = await ctx.newPage()
})
test('seed and walk', async () => {
  await go(o, `/projects/${PID}/home`)
  const st = (await api(o, 'GET', `${B}/projects/${PID}/statuses`)).json.items
  const lb = (await api(o, 'GET', `${B}/projects/${PID}/labels`)).json.items
  const fl = (await api(o, 'GET', `${B}/projects/${PID}/fields`)).json.items
  const ms = (await api(o, 'GET', `${B}/projects/${PID}/milestones`)).json.items
  const S = (n) => st.find((x) => x.name === n).id, L = (n) => lb.find((x) => x.name === n).id
  const F = (n) => fl.find((x) => x.name === n), Fo = (n, v) => F(n).options.find((x) => x.name === v).id
  const U = { admin: '01a28285-cf20-73d5-9c98-c73585d74151', m1: '01a28287-5321-795e-b3d8-2139cd0769f5', m2: '01a28287-b493-78e3-aea9-1ed3d017c530', maya: '01a2701e-10d7-7bee-9fa7-340525edda2d' }
  const have = (await api(o, 'GET', `${B}/tasks?project_id=${PID}&limit=100`)).json.items || []
  const bugs = [
    ['Checkout button stays disabled after a valid card', 'Sev1', '118', 'admin', 'Test', 'Steps: 1. Add one item. 2. Enter card 4242. 3. Press Pay. Expected: order placed. Actual: button stays grey.'],
    ['Cart total ignores the discount code AURORA10', 'Sev2', '118', 'm1', 'Staging', 'Steps: 1. Add item 49.00. 2. Apply AURORA10. Expected 44.10, actual 49.00.'],
    ['Order email shows the wrong shipping date', 'Sev3', '118', 'm2', 'Staging', 'Steps: 1. Place an order on Friday. 2. Open the email. Date is Monday, should be Tuesday.'],
    ['Search returns nothing for names with accents', 'Sev3', '118', 'm1', 'Test', 'Steps: search for "Đà Lạt". Expected 3 hits, got none.'],
    ['Profile photo upload fails above 2 MB', 'Sev2', '118', 'admin', 'Production', 'Steps: upload a 3 MB jpg. Spinner never ends, no error text.'],
    ['Dark mode makes the price label unreadable', 'Sev4', '118', 'm2', 'Test', 'Steps: switch to dark mode, open any product. Price is grey on grey.'],
    ['App crashes when the basket has 50 items', 'Sev1', '119', 'admin', 'Staging', 'Steps: add the same item 50 times. The page goes blank.'],
    ['Password reset link opens the home page', 'Sev2', '119', 'm1', 'Production', 'Steps: request reset, click the link. Lands on home, not the reset form.'],
    ['Wishlist heart does not stay filled after reload', 'Sev3', '119', 'm2', 'Test', 'Steps: tap the heart, reload. Heart is empty again.'],
    ['Invoice PDF cuts the last line item', 'Sev3', '119', 'maya', 'Staging', 'Steps: order 12 items, download PDF. Item 12 is missing.'],
    ['Typo in the delivery banner: "Delievery"', 'Sev4', '119', 'm1', 'Production', 'Steps: open the home page, read the green banner.'],
    ['Back button leaves the checkout in a loop', 'Sev2', '119', 'admin', 'Test', 'Steps: go to step 3, press browser Back twice. Page flips between step 2 and 3.'],
  ]
  let made = 0, bad = []
  for (const [i, [title, sev, build, who, env, desc]] of bugs.entries()) {
    if (have.some((t) => t.title === title)) continue
    const r = await api(o, 'POST', `${B}/tasks`, { project_id: PID, status_id: S(i < 3 ? 'In Progress' : i < 5 ? 'Todo' : 'Backlog'), title, description: desc })
    if (!r.json || !r.json.id) { bad.push(title + ' ' + r.status + ' ' + r.text); continue }
    const t = r.json
    const p = await api(o, 'PATCH', `${B}/tasks/${t.id}`, { label_ids: [L('Bug')], assignee_ids: [U[who]], expected_version: t.version })
    const a = await api(o, 'PUT', `${B}/tasks/${t.id}/fields/${F('Severity').id}`, { value: Fo('Severity', sev) })
    const b = await api(o, 'PUT', `${B}/tasks/${t.id}/fields/${F('Found in build').id}`, { value: build })
    const c = await api(o, 'PUT', `${B}/tasks/${t.id}/fields/${F('Environment').id}`, { value: Fo('Environment', env) })
    if ([p, a, b, c].some((x) => x.status >= 300)) bad.push(title + ' ' + [p, a, b, c].map((x) => x.status).join('/') + ' ' + [p, a, b, c].find((x) => x.status >= 300).text)
    made++
  }
  rec('SEED1', `12 bugs made ${made}`, bad.length ? 'info' : 'pass', bad.join(' | '))
  const reqs = ['Customer can pay by card', 'Customer can apply a discount code', 'Customer gets an order email', 'Customer can search by name', 'Customer can reset the password', 'Customer can download an invoice']
  let rm = 0
  for (const title of reqs) {
    if (have.some((t) => t.title === title)) continue
    const r = await api(o, 'POST', `${B}/tasks`, { project_id: PID, status_id: S('Todo'), title, milestone_id: ms.find((m) => m.name === 'Test').id })
    if (r.json && r.json.id) { await api(o, 'PATCH', `${B}/tasks/${r.json.id}`, { label_ids: [L('Requirement')], expected_version: r.json.version }); rm++ }
  }
  rec('SEED2', `requirements made ${rm}`, 'info')
  for (const [name, u] of [['home', 'home'], ['work', 'work'], ['notes', 'notes'], ['release', 'release'], ['roadmap', 'roadmap'], ['decisions', 'decisions'], ['context', 'context'], ['scope', 'scope']]) {
    await go(o, `/projects/${PID}/${u}`)
    console.log('TEXT', name, (await require('./zz-uxD-lib').mainText(o)).slice(0, 900))
    await shots3(o, `10-${name}`)
  }
})
