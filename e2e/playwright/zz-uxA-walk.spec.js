// UX test A: walks every work-planning screen of "UX test 2026-12-23 Aurora launch" at 1440, 1024 and 390,
// takes full-page pictures, measures the page, and saves the accessibility tree. Output: %TEMP%\circleai-pw\uxA
const { test, expect } = require('./helpers')
const fs = require('fs'), path = require('path'), os = require('os')
const out = path.join(os.tmpdir(), 'circleai-pw', 'uxA')
fs.mkdirSync(out, { recursive: true })
const P = '/projects/01a2a38d-50ff-7bf7-b540-2ef34750e75b'
const widths = [[1440, 900], [1024, 768], [390, 844]]

const measure = () => {
  const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
  const main = document.querySelector('main') || document.body
  const els = [...main.querySelectorAll('*')]
  const leaf = els.filter((e) => e.children.length === 0 && e.textContent.trim())
  const count = (arr, f) => arr.reduce((a, e) => { const k = f(e); a[k] = (a[k] || 0) + 1; return a }, {})
  const cs = (e) => getComputedStyle(e)
  const heads = [...document.querySelectorAll('h1,h2,h3')].map((e) => [e.tagName, e.textContent.trim().slice(0, 28), cs(e).fontSize, cs(e).fontWeight, R(e)])
  const unnamed = [...document.querySelectorAll('button,input,select,textarea,[role=button]')].filter((e) => !(e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent.trim() || (e.labels && e.labels.length) || e.getAttribute('aria-labelledby') || e.placeholder)).map((e) => e.outerHTML.slice(0, 90))
  const small = [...document.querySelectorAll('button,a,input,[role=button],[role=checkbox]')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.width < 32 || b.height < 32) }).length
  const rows = [...document.querySelectorAll('tr,[role=row],li')].map((e) => Math.round(e.getBoundingClientRect().height)).filter((h) => h > 0)
  const over = [...document.querySelectorAll('main,[role=dialog],aside,[class*=panel]')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => [e.tagName, e.className.toString().slice(0, 40), e.scrollWidth, e.clientWidth])
  const clipped = [...document.querySelectorAll('button,a')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > innerWidth + 1 || b.left < -1) }).map((e) => [(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 20), R(e)])
  return {
    url: location.pathname + location.search,
    docSW: [document.documentElement.scrollWidth, innerWidth],
    heads, over, clipped, unnamed: unnamed.slice(0, 8), unnamedCount: unnamed.length, smallTargets: small,
    sizes: count(leaf, (e) => cs(e).fontSize), weights: count(leaf, (e) => cs(e).fontWeight),
    durations: [...new Set(els.map((e) => cs(e).transitionDuration + '|' + cs(e).animationDuration))],
    easing: [...new Set(els.map((e) => cs(e).transitionTimingFunction))],
    shadows: [...new Set(els.map((e) => cs(e).boxShadow))].filter((s) => s !== 'none'),
    borderOver1: els.filter((e) => ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs(e)['border' + s + 'Width']) > 1)).length,
    rowHeights: count(rows, (h) => h), fonts: [...new Set(els.map((e) => cs(e).fontFamily.split(',')[0]))],
    spinners: document.querySelectorAll('[class*=spin],[role=progressbar]').length,
    bodyText: main.innerText.slice(0, 160).replace(/\n+/g, ' | '),
  }
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => {})
  await page.waitForFunction(() => !document.querySelector('[class*=skeleton],[class*=animate-pulse],[aria-busy=true]'), null, { timeout: 60_000 }).catch(() => {})
  await page.waitForTimeout(1200)
}

async function shoot(page, name, { widthsOnly } = {}) {
  const res = {}
  for (const [w, h] of widths) {
    if (widthsOnly && !widthsOnly.includes(w)) continue
    await page.setViewportSize({ width: w, height: h })
    await page.waitForTimeout(700)
    const full = await page.evaluate(() => Math.max(innerHeight, ...[...document.querySelectorAll('main,main *,body *')].filter((e) => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map((e) => e.scrollHeight + e.getBoundingClientRect().top)))
    await page.setViewportSize({ width: w, height: Math.min(Math.max(h, full + 10), 2600) })
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(out, `${name}-${w}.png`) })
    res[w] = await page.evaluate(measure)
    if (w === 1440) fs.writeFileSync(path.join(out, `${name}.aria.txt`), await page.locator('body').ariaSnapshot().catch((e) => String(e)))
  }
  fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(res, null, 1))
  await page.setViewportSize({ width: 1440, height: 900 })
  return res
}

async function go(page, rel) {
  await page.goto(rel, { timeout: 120_000 })
  await expect(page.locator('main')).toBeVisible({ timeout: 120_000 })
  await settle(page)
}

test.describe.configure({ mode: 'serial' })
test.use({ viewport: { width: 1440, height: 900 } })

test('screens', async ({ page }) => {
  test.setTimeout(1_500_000)
  const screens = [
    ['01-projects', '/projects'], ['02-home', P + '/home'], ['03-work-list', P + '/work'], ['04-work-board', P + '/work?view=board'],
    ['05-work-timeline', P + '/work?view=timeline'], ['06-roadmap', P + '/roadmap'], ['07-notes', P + '/notes'], ['08-decisions', P + '/decisions'],
    ['09-context', P + '/context'], ['10-activity', P + '/activity'], ['11-ask', P + '/ask'], ['12-my-tasks', '/my-tasks'], ['13-views', '/views'], ['14-inbox', '/inbox'],
  ]
  for (const [name, rel] of screens) {
    await go(page, rel)
    const r = await shoot(page, name)
    console.log(name, JSON.stringify({ h: r[1440].heads.slice(0, 4), over: r[390].over.length, sw390: r[390].docSW, unnamed: r[1440].unnamedCount, small: r[1440].smallTargets }))
  }
})
