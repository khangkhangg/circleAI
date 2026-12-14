const { test, expect, go, tmp } = require('./helpers')
const pages = require('./pages')

test('no sideways scroll at 1440, 1024 and 390', async ({ page }) => {
  test.setTimeout(1_800_000)
  for (const url of pages()) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await go(page, url)
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.waitForTimeout(2000)
      // the board and timeline scroll inside their own box by design, so only page-wide scroll counts there
      const wide = await page.evaluate(() => [document.documentElement, document.body, ...document.querySelectorAll('main, main > div, .work-list')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1 && ['auto', 'scroll', 'visible'].includes(getComputedStyle(el).overflowX))
        .map((el) => `${el.tagName} ${el.scrollWidth}>${el.clientWidth}`))
      if (wide.length) await page.screenshot({ path: `${tmp}/wide-${width}-${url.replace(/\W+/g, '_')}.png` })
      expect.soft(wide, `${url} at ${width}`).toEqual([])
    }
  }
})
