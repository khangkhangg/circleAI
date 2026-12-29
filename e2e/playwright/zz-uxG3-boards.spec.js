const { test } = require('@playwright/test')
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxG'
const names = ['Panels-work-task-panel-1440', 'Panels-work-task-panel-390', 'Panels-work-task-page-1440', 'Panels-work-pickers-1440', 'Panels-work-comments-1440', 'Panels-work-board-card-1440', 'Quality-bug-task-page-1440', 'Quality-bug-task-page-390']
test('uxG3 board pictures', async ({ browser }) => {
  test.setTimeout(300000)
  for (const n of names) {
    const w = n.endsWith('390') ? 390 : 1440
    const p = await browser.newPage({ viewport: { width: w, height: 1000 } })
    await p.goto('file:///C:/Projects/CircleAI/design-debate/project/' + n + '.dc.html')
    await p.waitForTimeout(1500)
    await p.screenshot({ path: `${OUT}/board-${n}.png`, fullPage: false })
    await p.close()
  }
})
