const { test, expect, go } = require('./helpers')
const pages = require('./pages')

// names that write data, download or end the session are never clicked
const writes = /delete|remove|export|download|log ?out|sign out|accept|decline|confirm|create|save|^add\b|move|undo|restore|close (q|y)|reopen|keep|make|try again|process|this is me|start recording|archive|leave|revoke|invite|send|post|change date|test connection|turn off|create link|deliver on time|grow income|^hire$|ship a release|keep clients/i

// an Inbox quote on the row that is already open, and Rank when it is the current sort, have nothing left to do
const quote = /^[^,]+, \d+:\d\d: |^Rank$/

test('every safe button does something', async ({ page }) => {
  test.setTimeout(3_600_000)
  const dead = []
  const seen = new Set()
  let clicked = 0
  for (const url of pages()) {
    await go(page, url)
    const buttons = page.locator('button:visible:enabled')
    for (let i = 0; i < await buttons.count(); i++) {
      const button = buttons.nth(i)
      const info = await button.evaluate((el) => ({
        name: (el.getAttribute('aria-label') || el.innerText || el.title || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        current: el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true' || el.type === 'submit',
      }), null, { timeout: 5000 }).catch(() => null)
      // sidebar and header buttons repeat on every page, so each name is clicked once
      if (!info || info.current || writes.test(info.name) || quote.test(info.name) || seen.has(info.name)) continue
      seen.add(info.name)
      await page.evaluate(() => {
        window.pwChanged = false
        window.pwWatch?.disconnect()
        window.pwWatch = new MutationObserver((all) => { if (all.some((m) => !m.target.closest?.('[role=tooltip]'))) window.pwChanged = true })
        window.pwWatch.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true })
      })
      await button.hover({ timeout: 5000 }).catch(() => {})
      await page.waitForTimeout(500)
      await page.evaluate(() => { window.pwChanged = false })
      const before = page.url()
      let outside = false
      const note = () => { outside = true }
      page.on('request', note).on('filechooser', note)
      let ok = await button.click({ timeout: 5000 }).then(() => true, () => false)
      // an earlier click can leave something over the page, so try once more on a fresh load
      if (!ok) { await go(page, url); ok = await button.click({ timeout: 10_000 }).then(() => true, () => false) }
      await page.waitForTimeout(2500)
      page.off('request', note).off('filechooser', note)
      if (!ok) { dead.push(`${url}: "${info.name}" cannot be clicked`); continue }
      clicked++
      const changed = outside || page.url() !== before || await page.evaluate(() => window.pwChanged)
      if (!changed) dead.push(`${url}: "${info.name || '(no name)'}" did nothing`)
      await page.keyboard.press('Escape')
      if (page.url() !== before) await go(page, url)
    }
  }
  console.log(`clicked ${clicked} buttons`)
  expect.soft(dead).toEqual([])
})
