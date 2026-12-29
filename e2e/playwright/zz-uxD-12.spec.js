// Tester D step 12: settings pages (fields, quality card, statuses, labels), home green, my tasks, board.
const { test } = require('@playwright/test')
const { PID, B, rec, api, shot, go, mainText, shots3 } = require('./zz-uxD-lib')
test.setTimeout(1_800_000)
const S = `/tasks/projects/${PID}/settings`
const btns = (o) => o.evaluate(() => [...document.querySelectorAll('main button, main a, main input')].map((b) => (b.innerText || b.placeholder || b.getAttribute('aria-label') || '').trim().slice(0, 28)).filter(Boolean).slice(-30))
test('settings and homes', async ({ page: o }) => {
  await o.setViewportSize({ width: 1440, height: 900 })
  await go(o, `/projects/${PID}/home`); await shots3(o, '100-home-green'); console.log('HOMETXT', (await mainText(o)).slice(0, 900))
  await go(o, `${S}/fields`); await shot(o, '101-fields-1440'); console.log('FIELDS', (await mainText(o)).slice(-300))
  await go(o, `${S}/statuses`); await shot(o, '102-statuses-1440'); console.log('STAT', (await mainText(o)).slice(0, 700)); console.log('STATB', JSON.stringify(await btns(o)))
  await go(o, `${S}/labels`); await shot(o, '103-labels-1440'); console.log('LAB', (await mainText(o)).slice(0, 600)); console.log('LABB', JSON.stringify(await btns(o)))
  await go(o, '/my-tasks'); await shot(o, '104-my-tasks-1440'); console.log('MYT', (await mainText(o)).slice(0, 500))
  await go(o, `/projects/${PID}/work`); await o.getByRole('button', { name: 'Board', exact: true }).click(); await o.waitForTimeout(3500); await shots3(o, '105-board-green')
  await go(o, `/projects/${PID}/context`); await shot(o, '106-context-1440')
})
