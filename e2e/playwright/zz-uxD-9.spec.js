// Tester D step 9: green gate. Owner ticks and sets signers; admin and member1 sign off (run with run.sh role <name>).
const { test } = require('@playwright/test')
const { PID, rec, shot, go, mainText } = require('./zz-uxD-lib')
const path = require('path'), os = require('os')
test.setTimeout(1_200_000)
const who = (process.env.CIRCLEAI_EMAIL || '').includes('admin') ? 'admin' : (process.env.CIRCLEAI_EMAIL || '').includes('member1') ? 'member1' : (process.env.CIRCLEAI_EMAIL || '').includes('member2') ? 'member2' : (process.env.CIRCLEAI_EMAIL || '').includes('guest') ? 'guest' : 'owner'
test('green gate as ' + who, async ({ page: o }) => {
  await o.setViewportSize({ width: 1440, height: 900 })
  await go(o, `/projects/${PID}/release`)
  console.log('WHO', who, 'URL', o.url())
  const btns = async () => console.log('BTN', who, JSON.stringify(await o.evaluate(() => [...document.querySelectorAll('main button, main a')].map((b) => [b.innerText.trim().slice(0, 30), !!b.disabled]).filter((x) => x[0]))))
  await btns()
  if (who === 'owner') {
    console.log('GATE', (await mainText(o)).slice(0, 420))
    for (let i = 0; i < 2; i++) { const m = o.getByRole('button', { name: 'Mark done' }).first(); if (await m.count()) { await m.click(); await o.waitForTimeout(1500) } }
    await o.getByRole('button', { name: 'Required signers' }).click(); await o.waitForTimeout(1000)
    for (const n of ['Role Admin', 'Role Member One']) await o.getByRole('checkbox', { name: n }).check()
    await shot(o, '80-signers-edit-1440')
    await o.getByRole('button', { name: 'Save signers' }).click(); await o.waitForTimeout(3000)
  } else {
    const s = o.getByRole('button', { name: 'Sign off' }).first()
    console.log('SIGNBTN', who, await s.count())
    if (await s.count()) { await s.click(); await o.waitForTimeout(3000) }
  }
  await shot(o, `81-gate-${who}-1440`)
  const t = await mainText(o); console.log('GOTXT', who, t.slice(t.indexOf('Release gate'), t.indexOf('Release gate') + 700)); console.log('TAIL', who, t.slice(t.indexOf('Go or no-go')).slice(0, 700))
})
