// Tester D step 4: fill the Test matrix with 12 cases (build 118), via the database API.
const { test } = require('@playwright/test')
const { PID, B, rec, api, shot, go, mainText } = require('./zz-uxD-lib')
const path = require('path'), os = require('os')
test.setTimeout(900_000)
test('matrix rows', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: path.join(os.tmpdir(), 'circleai-pw', 'state.json') })
  const o = await ctx.newPage(); await go(o, '/projects/' + PID + '/notes')
  const id = '01a2a976-cc51-7546-9225-c790674c0821'
  const d = (await api(o, 'GET', `${B}/databases/${id}`)).json
  const P = (n) => d.properties.find((x) => x.name === n), O = (n, v) => P(n).config.options.find((x) => x.name === v).id
  if (d.database.row_count > 0) { console.log('ROWS exist', d.database.row_count); return }
  const cases = [
    ['Pay by card with a valid Visa', 'Web', 'Pass'], ['Pay by card with a declined card', 'Web', 'Pass'], ['Apply discount code AURORA10', 'Web', 'Fail'],
    ['Order email arrives within 1 minute', 'Web', 'Pass'], ['Order email shows the right shipping date', 'Web', 'Fail'], ['Search for a name with accents', 'iOS', 'Fail'],
    ['Reset the password from the email link', 'Android', 'Pass'], ['Upload a 1 MB profile photo', 'iOS', 'Pass'], ['Download the invoice PDF', 'Web', 'Pass'],
    ['Checkout with 50 items', 'Android', 'Blocked'], ['Wishlist keeps the heart after reload', 'iOS', 'Pass'], ['Dark mode price label', 'Android', 'Not run'],
  ]
  let ok = 0, bad = []
  for (const [c, plat, res] of cases) {
    const r = await api(o, 'POST', `${B}/databases/${id}/rows`, { title: c, values: { [P('Platform').id]: [O('Platform', plat)], [P('Result').id]: O('Result', res), [P('Build').id]: '118' } })
    if (r.status < 300) ok++; else bad.push(r.status + ' ' + r.text)
  }
  rec('MX1', `Test matrix rows made ${ok}/12`, ok === 12 ? 'pass' : 'info', bad.slice(0, 2).join(' | '))
  await go(o, '/docs/' + id); await shot(o, '40-test-matrix-rows-1440')
  console.log('TEXT', (await mainText(o)).slice(0, 1500))
})
