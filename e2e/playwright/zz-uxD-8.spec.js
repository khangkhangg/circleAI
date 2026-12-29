// Tester D step 8: fix bugs, re-run matrix on build 119, cover requirements (own project only).
const { test } = require('@playwright/test')
const { PID, B, rec, api, go } = require('./zz-uxD-lib')
const path = require('path'), os = require('os')
test.setTimeout(1_200_000)
test('fix journey', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: path.join(os.tmpdir(), 'circleai-pw', 'state.json') })
  const o = await ctx.newPage(); await go(o, '/projects/' + PID + '/notes')
  const id = '01a2a976-cc51-7546-9225-c790674c0821'
  let d = (await api(o, 'GET', `${B}/databases/${id}`)).json
  const P = (n) => d.properties.find((x) => x.name === n)
  const reqs = ['Customer can pay by card', 'Customer can apply a discount code', 'Customer gets an order email', 'Customer can search by name', 'Customer can reset the password', 'Customer can download an invoice']
  const fp = P('Feature')
  const r1 = { status: 'skip', text: '' } || await api(o, 'PATCH', `${B}/databases/${id}/properties/${fp.id}`, { config: { options: reqs.map((n) => ({ name: n, color: 'default' })) } })
  console.log('FEATOPT', r1.status, r1.text.slice(0, 250))
  d = (await api(o, 'GET', `${B}/databases/${id}`)).json
  const fo = (n) => P('Feature').config.options.find((x) => x.name === n)?.id
  const map = [0, 0, 1, 2, 2, 3, 4, null, 5, null, null, null]
  const res = P('Result'), pass = res.config.options.find((x) => x.name === 'Pass').id
  let ok = 0, bad = []
  for (const [i, row] of d.rows.entries()) {
    const values = { [res.id]: pass, [P('Build').id]: '119' }
    if (map[i] !== null && fo(reqs[map[i]])) values[P('Feature').id] = fo(reqs[map[i]])
    const r = await api(o, 'PATCH', `${B}/databases/${id}/rows/${row.id}/values`, values)
    if (r.status < 300) ok++; else bad.push(r.status + ' ' + r.text.slice(0, 150))
  }
  console.log('ROWSUPD', ok, JSON.stringify(bad.slice(0, 2)))
  const sts = (await api(o, 'GET', `${B}/projects/${PID}/statuses`)).json.items
  const ver = sts.find((s) => s.name === 'Verified').id
  const lst = (await api(o, 'GET', `${B}/tasks?project_id=${PID}&limit=100`)).json.items
  let fx = 0
  for (const t of lst) {
    const sev = (t.field_values || []).length && true
    if (!/^(Checkout button|App crashes|Cart total|Password reset|Back button|Profile photo)/.test(t.title)) continue
    const r = await api(o, 'PATCH', `${B}/tasks/${t.id}`, { status_id: ver, expected_version: t.version }); if (r.status < 300) fx++; else console.log('FIXFAIL', r.status, r.text.slice(0, 150))
  }
  console.log('FIXED', fx)
})
