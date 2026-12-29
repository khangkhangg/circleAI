const path = require('path')
const { test } = require('./helpers')
const dir = path.resolve(__dirname, '../../design-debate/project'), out = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-uxl')
test('boards', async ({ browser }) => {
  for (const [n, w, h] of [['Okr-key-result-panel-edit-1440', 1440, 1200], ['Okr-key-result-motion-1440', 1440, 1200], ['Okr-key-result-panel-390', 390, 1000]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, storageState: undefined }); const p = await c.newPage()
    await p.goto('file:///' + dir.replace(/\\/g, '/') + '/' + n + '.dc.html'); await p.waitForTimeout(800)
    await p.screenshot({ path: path.join(out, 'board-' + n + '.png'), fullPage: true }); await c.close()
  }
})
