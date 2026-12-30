const { test, signIn } = require('./helpers')
const fs = require('fs'), path = require('path'), os = require('os')
const out = path.join(os.tmpdir(), 'circleai-pw', 'voice'); fs.mkdirSync(out, { recursive: true })
test.use({ storageState: require('path').join(require('os').tmpdir(), 'circleai-pw', 'state.json') })
const P = '01a27ded-333f-78c3-855d-30a406122983'
test('voice shots', async ({ page }) => {

  const res = {}
  for (const w of [1440, 1024, 390]) {
    await page.setViewportSize({ width: w, height: 900 })
    for (const [n, u] of [['upload', '/notes/upload'], ['privacy', '/settings/privacy'], ['ask', `/projects/${P}/ask`]]) {
      await page.goto(u); await page.waitForTimeout(3500)
      await page.screenshot({ path: path.join(out, `${n}-${w}.png`), fullPage: true })
      res[`${n}-${w}`] = await page.evaluate(() => ({
        sw: [...document.querySelectorAll('main')].map(e => [e.scrollWidth, e.clientWidth]),
        ctl: [...document.querySelectorAll('main button, main input, main textarea, main select, main [role=combobox]')].filter(e => e.getBoundingClientRect().width > 0).map(e => [(e.getAttribute('aria-label') || e.innerText || e.type || '').trim().slice(0, 24), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]),
      }))
    }
  }
  // keyboard on upload
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto('/notes/upload'); await page.waitForTimeout(3000)
  const tabs = []
  for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); tabs.push(await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return [e.tagName, (e.getAttribute('aria-label') || e.innerText || e.type || '').trim().slice(0, 30), cs.boxShadow !== 'none' || cs.outlineStyle !== 'none'] })) }
  res.tabs = tabs
  fs.writeFileSync(path.join(out, 'res.json'), JSON.stringify(res, null, 1))
})
