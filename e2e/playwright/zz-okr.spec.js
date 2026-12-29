const { test } = require('@playwright/test')
const fs = require('fs')
const dir = 'design-debate/project/'
const out = 'docs/build/shots-pi/canvas/boards/'
test('okr boards', async ({ page }) => {
  for (const f of fs.readdirSync(dir).filter((n) => /^Okr-.*\.dc\.html$/.test(n))) {
    const m = f.match(/^Okr-(.*)-(\d+)\.dc\.html$/)
    const w = +m[2]
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 })
    await page.goto('file:///' + process.cwd().replace(/\\/g, '/') + '/' + dir + f)
    await page.screenshot({ path: `${out}board-okr-${m[1]}-${w}.jpg`, type: 'jpeg', quality: 80 })
  }
})
