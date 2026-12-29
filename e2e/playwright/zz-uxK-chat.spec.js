// UX test K, chat thread, 25 Dec 2026. Types drafts only, sends nothing.
const { test, signIn, go } = require('./helpers')
const fs = require('fs')
const path = require('path')
const ID = '01a2848c-9a02-7df1-9b36-2d8d6293b093'
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxK' + (process.env.UXK_TAG || '')
fs.mkdirSync(OUT, { recursive: true })
const res = {}
const log = (k, v) => { res[k] = v; fs.writeFileSync(path.join(process.env.TEMP || '.', 'uxK-results.json'), JSON.stringify(res, null, 1)) }
test('uxK chat', async ({ page }) => {
  test.setTimeout(600000)
  await page.goto('/login', { timeout: 120000 })
  await page.waitForTimeout(3000)
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page)
  for (const w of [1440, 1024, 390]) {
    const H = w === 390 ? 844 : w === 1024 ? 768 : 900
    await page.setViewportSize({ width: w, height: H })
    await go(page, `/chat/${ID}`)
    await page.waitForTimeout(2500)
    await page.screenshot({ path: `${OUT}/chat-${w}.png` })
    log(`m-${w}`, await page.evaluate(() => {
      const bb = (s) => [...document.querySelectorAll(s)].slice(0, 14).map((e) => { const r = e.getBoundingClientRect(); return [(e.getAttribute('aria-label') || e.title || e.innerText || '').trim().slice(0, 16), Math.round(r.width), Math.round(r.height)] }).filter((x) => x[1] > 1 && (x[1] < 44 || x[2] < 44))
      const main = document.querySelector('main')
      const ta = document.querySelector('textarea')
      const r = ta?.getBoundingClientRect()
      return { small: bb('button'), main: main && [main.scrollWidth, main.clientWidth], doc: [document.documentElement.scrollWidth, innerWidth], composer: r && [Math.round(r.y), Math.round(r.height), innerHeight] }
    }))
    // hover actions
    if (w === 1440) {
      const msg = page.locator('[class*="group/message"]').nth(2)
      await msg.hover().catch(() => {})
      await page.waitForTimeout(400)
      await page.screenshot({ path: `${OUT}/chat-hover-${w}.png` })
      log('hover', await page.evaluate(() => [...document.querySelectorAll('[aria-label="Message actions"] button')].map((b) => [b.getAttribute('aria-label'), Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)])))
    }
    // composer: slash, mention, growth, keyboard
    const ta = page.locator('textarea').first()
    await ta.click().catch(() => {})
    await ta.pressSequentially('/', { delay: 20 })
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${OUT}/chat-slash-${w}.png` })
    await ta.fill('')
    await ta.pressSequentially('@ma', { delay: 20 })
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${OUT}/chat-mention-${w}.png` })
    await ta.fill('')
    await ta.pressSequentially('line one')
    await page.keyboard.press('Shift+Enter')
    await ta.pressSequentially('line two')
    await page.keyboard.press('Shift+Enter')
    await ta.pressSequentially('line three')
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}/chat-grow-${w}.png` })
    log(`grow-${w}`, await ta.evaluate((e) => [Math.round(e.getBoundingClientRect().height), e.value.split('\n').length]))
    await page.reload()
    await page.waitForTimeout(2500)
    log(`draft-${w}`, await page.locator('textarea').first().inputValue().catch(() => 'none'))
    await page.screenshot({ path: `${OUT}/chat-draft-${w}.png` })
    await page.locator('textarea').first().fill('').catch(() => {})
  }
  // scroll to top, sticky date, unread
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/chat/${ID}`)
  await page.waitForTimeout(2000)
  log('scroll', await page.evaluate(() => { const s = [...document.querySelectorAll('*')].find((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 50 && e.clientWidth > 600); return s && [s.scrollTop, s.scrollHeight, s.clientHeight] }))
})
