// UX test of /objectives on the Pi, plus board pictures. Read only: no data is saved.
// Run: sh e2e/playwright/run.sh zz-objectives-ux
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

const out = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-22-objectives')
const boards = path.resolve(__dirname, '../../design-debate/project')

test('boards as pictures', async ({ browser }) => {
  fs.mkdirSync(out, { recursive: true })
  for (const [name, w, h] of [['Objectives-default-1440', 1440, 900], ['Objectives-default-1024', 1024, 768], ['Objectives-panel-1024', 1024, 768], ['Objectives-panel-counted-1440', 1440, 900], ['Objectives-panel-money-1440', 1440, 900], ['Okr-alignment-live-1440', 1440, 900]]) {
    const f = path.join(boards, name + '.dc.html')
    if (!fs.existsSync(f)) continue
    const b = await browser.newPage({ viewport: { width: w, height: h } })
    await b.goto('file:///' + f.replace(/\\/g, '/'))
    await b.waitForTimeout(2500)
    await b.screenshot({ path: path.join(out, 'board-' + name + '.png') })
    await b.close()
  }
})

for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
  test('live page ' + w, async ({ page }) => {
    fs.mkdirSync(out, { recursive: true })
    await page.setViewportSize({ width: w, height: h })
    await page.goto('http://localhost:5275/objectives', { timeout: 120000 })
    await page.getByRole('heading').first().waitFor({ timeout: 90000 })
    await page.waitForTimeout(3000)
    await page.screenshot({ path: path.join(out, `live-${w}.png`) })
    const info = await page.evaluate(() => {
      const main = document.querySelector('main') || document.body
      const sizes = {}
      const dur = new Set()
      const sc = []
      main.querySelectorAll('*').forEach((e) => {
        const cs = getComputedStyle(e)
        if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) sizes[cs.fontSize] = (sizes[cs.fontSize] || 0) + 1
        dur.add(cs.transitionDuration); dur.add(cs.animationDuration)
      })
      const small = [...document.querySelectorAll('button, a, input, [role=button], [role=switch], [role=tab]')].filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return [e.tagName, (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 24), Math.round(r.width), Math.round(r.height), Math.round(r.x), Math.round(r.y)] })
      const noName = [...document.querySelectorAll('button, input, [role=button]')].filter((e) => e.checkVisibility() && !(e.getAttribute('aria-label') || e.textContent.trim() || e.getAttribute('title') || e.getAttribute('placeholder'))).map((e) => e.outerHTML.slice(0, 100))
      const h1 = document.querySelector('h1'); const rows = [...document.querySelectorAll('[data-testid*=row], tr, [role=row]')].slice(0, 3)
      const heads = [...document.querySelectorAll('h1,h2,h3')].map((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return [e.tagName, e.textContent.trim().slice(0, 40), cs.fontSize, cs.fontWeight, Math.round(r.x), Math.round(r.y)] })
      return { scroll: [document.documentElement.scrollWidth, document.documentElement.clientWidth], main: [main.scrollWidth, main.clientWidth], sizes, dur: [...dur], small, noName, heads, h1: h1 && h1.textContent, height: main.scrollHeight }
    })
    fs.writeFileSync(path.join(out, `live-${w}.json`), JSON.stringify(info, null, 1))
    // full page of the scroll area
    const sh = await page.evaluate(() => { const m = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 50 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return m ? m.scrollHeight : 0 })
    if (sh) { await page.setViewportSize({ width: w, height: Math.min(sh + 100, 7000) }); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(out, `live-${w}-full.png`) }) }
  })
}

test('hover, skeleton, tab order at 1440', async ({ page }) => {
  fs.mkdirSync(out, { recursive: true })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route('**/api/**', async (r) => { await new Promise((x) => setTimeout(x, 2500)); r.fallback() })
  await page.goto('http://localhost:5275/objectives', { timeout: 120000 })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: path.join(out, 'live-loading-1s.png') })
  await page.unroute('**/api/**')
  await page.waitForTimeout(6000)
  const row = page.locator('main .group').nth(1)
  await row.hover()
  await page.waitForTimeout(400)
  await page.screenshot({ path: path.join(out, 'live-hover-row-1440.png') })
  const tabs = []
  await page.mouse.click(5, 5)
  for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); tabs.push(await page.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 30) + ' | ring ' + c.outlineWidth + ' ' + c.outlineStyle + ' ' + c.boxShadow.slice(0, 40) })) }
  fs.writeFileSync(path.join(out, 'tab-order-1440.txt'), tabs.join('\n'))
  await page.screenshot({ path: path.join(out, 'live-focus-1440.png') })
})
