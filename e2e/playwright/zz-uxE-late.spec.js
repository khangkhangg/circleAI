// UX test E: slow screens with a long wait, plus row hover, right click, side peek and Esc. Read only.
// Run: sh e2e/playwright/run.sh zz-uxE-late. Pictures in %TEMP%\circleai-pw\uxE-late.
const fs = require('fs')
const path = require('path')
const { test, tmp, go } = require('./helpers')

const shots = path.join(tmp, 'uxE-late')
fs.mkdirSync(shots, { recursive: true })
const notes = {}
const save = () => fs.writeFileSync(path.join(tmp, 'uxE-late.json'), JSON.stringify(notes, null, 1))
const step = async (k, fn) => { try { notes[k] = await fn() } catch (e) { notes[k] = 'ERR ' + String(e.message).slice(0, 200) } save() }

test.setTimeout(1_800_000)
test('uxE slow screens and row actions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const [n, u] of [['tasks', '/tasks'], ['insights', '/insights'], ['docs', '/docs'], ['chat', '/chat']]) {
    await step('load-' + n, async () => {
      const t = Date.now()
      await go(page, u)
      await page.waitForFunction(() => !document.querySelector('[class*=skeleton], [aria-busy=true]') && !/Loading/.test(document.querySelector('main')?.innerText || ''), null, { timeout: 90000 }).catch(() => {})
      const loaded_s = Math.round((Date.now() - t) / 1000)
      await page.waitForTimeout(1500)
      await page.screenshot({ path: path.join(shots, n + '-1440-loaded.png') })
      return await page.evaluate((s) => {
        const main = document.querySelector('main') || document.body
        const fs = {}
        main.querySelectorAll('*').forEach((e) => { if ([...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim())) { const z = getComputedStyle(e).fontSize; fs[z] = (fs[z] || 0) + 1 } })
        const rows = [...main.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 500 && r.height >= 24 && r.height <= 100 && getComputedStyle(e).cursor === 'pointer' }).slice(0, 15).map((e) => Math.round(e.getBoundingClientRect().height))
        return { loaded_s, fs, rows, h1: [...document.querySelectorAll('h1,h2')].slice(0, 3).map((h) => [h.textContent.trim().slice(0, 25), getComputedStyle(h).fontSize]) }
      })
    })
  }
  await step('tasks-rows', async () => {
    await go(page, '/tasks')
    await page.waitForFunction(() => !/Loading/.test(document.querySelector('main')?.innerText || ''), null, { timeout: 90000 }).catch(() => {})
    await page.waitForTimeout(2000)
    const row = page.locator('main [data-task-id], main [role=row], main [role=listitem], main li').first()
    const found = await row.count()
    if (!found) return 'no row found'
    await row.hover(); await page.waitForTimeout(700)
    await page.screenshot({ path: path.join(shots, 'tasks-row-hover.png') })
    const hov = await row.evaluate((e) => ({ h: Math.round(e.getBoundingClientRect().height), btns: [...e.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 8), bg: getComputedStyle(e).backgroundColor }))
    await row.click({ button: 'right' }); await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(shots, 'tasks-row-contextmenu.png') })
    const items = await page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((e) => e.textContent.trim().slice(0, 30)))
    await page.keyboard.press('Escape')
    await row.click(); await page.waitForTimeout(3000)
    await page.screenshot({ path: path.join(shots, 'tasks-peek-open.png') })
    const panel = await page.evaluate(() => { const p = document.querySelector('[role=dialog], aside[aria-label], [data-panel]'); return p ? [p.tagName, Math.round(p.getBoundingClientRect().width), p.getAttribute('aria-label')] : null })
    const url1 = page.url()
    await page.keyboard.press('Escape'); await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(shots, 'tasks-peek-after-esc.png') })
    return { hov, items, panel, url1, url2: page.url() }
  })
})
