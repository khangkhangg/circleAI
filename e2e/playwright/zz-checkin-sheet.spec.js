// Read only picture of the /check-in sheet at 390 on the Pi, plus the board at 390, for the canvas check.
// Run: sh e2e/playwright/run.sh zz-checkin-sheet   (saves no check-in)
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

const out = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-22-canvas')
const board = path.resolve(__dirname, '../../design-debate/project/Okr-checkin-sheet-390.dc.html')

test('check-in sheet at 390 and the board', async ({ browser }) => {
  fs.mkdirSync(out, { recursive: true })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } })
  const page = await ctx.newPage()
  await signInAs(page, 'owner')
  await page.goto('http://localhost:5275/check-in', { timeout: 120_000 })
  await page.locator('input[name=value]').first().waitFor({ timeout: 90_000 })
  await page.waitForTimeout(1500)
  await page.screenshot({ path: path.join(out, 'pw-checkin-390.png') })
  const info = await page.evaluate(() => {
    const de = document.documentElement
    const bad = [...document.querySelectorAll('body *')].filter((e) => {
      const r = e.getBoundingClientRect()
      return r.width > 2 && r.height > 2 && r.right > window.innerWidth + 1 && !e.closest('[aria-hidden=true]') && e.checkVisibility()
    })
    return { scrollOver: de.scrollWidth - de.clientWidth, elementsOver: bad.length, first: bad[0] ? bad[0].tagName + ' ' + (bad[0].textContent || '').slice(0, 30) : '', text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 700) }
  })
  fs.writeFileSync(path.join(out, 'pw-checkin-390.json'), JSON.stringify(info, null, 2))
  const b = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await b.goto('file:///' + board.replace(/\\/g, '/'))
  await b.waitForTimeout(2500)
  await b.screenshot({ path: path.join(out, 'board-checkin-sheet-390-pw.png') })
  fs.writeFileSync(path.join(out, 'board-checkin-sheet-390.txt'), (await b.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 1500))
})
