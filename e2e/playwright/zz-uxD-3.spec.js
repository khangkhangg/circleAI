// Tester D step 3: create Test plan, Test matrix, Risk register from templates.
const { test } = require('@playwright/test')
const { PID, B, rec, api, shot, go, mainText } = require('./zz-uxD-lib')
const path = require('path'), os = require('os')
test.describe.configure({ mode: 'serial' })
test.setTimeout(1_200_000)
let o
test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: path.join(os.tmpdir(), 'circleai-pw', 'state.json') })
  o = await ctx.newPage()
})
for (const [i, name] of ['Test plan', 'Test matrix', 'Risk register'].entries()) {
  test('template ' + name, async () => {
    await go(o, `/projects/${PID}/notes`)
    await o.getByRole('button', { name: /New from template/ }).first().click(); await o.waitForTimeout(1500)
    await o.getByText(name, { exact: true }).first().click().catch(async () => { await o.getByText(name).first().click() })
    await o.waitForTimeout(4000)
    console.log('URL', name, o.url())
    await shot(o, `3${i}-${name.replace(/ /g, '-')}-template-1440`)
    console.log('TEXT', name, (await mainText(o)).slice(0, 1200))
  })
}
