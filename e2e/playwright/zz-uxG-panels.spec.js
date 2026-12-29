// UX test G, work and task panels, 25 Dec 2026. Read only except one label and one dialog opened and closed.
const { test, signIn, go } = require('./helpers')
const fs = require('fs')
const path = require('path')

const PID = '01a2ac29-af2c-7370-9dc7-7235ae8b5e04'
const A = '01a2ac29-c943-7be3-a3e5-40c122ee5345'
const LONG = '01a2ac29-c9a7-7ee4-915f-42785ca8c071'
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxG'
const res = {}
const log = (k, v) => { res[k] = v; fs.writeFileSync(path.join(process.env.TEMP || '.', 'uxG-results.json'), JSON.stringify(res, null, 1)) }

const panelInfo = (page) => page.evaluate(() => {
  const s = document.querySelector('section[aria-label=Task]')
  if (!s) return null
  const r = s.getBoundingClientRect()
  const cs = (e) => getComputedStyle(e)
  const small = [...s.querySelectorAll('button,input,textarea,[role=checkbox]')].map((e) => { const b = e.getBoundingClientRect(); return [e.getAttribute('aria-label') || e.title || e.innerText.slice(0, 18), Math.round(b.width), Math.round(b.height)] }).filter((x) => x[1] > 1 && (x[1] < 44 || x[2] < 44))
  const close = s.querySelector('button[aria-label="Close panel"]')?.getBoundingClientRect()
  const over = [...s.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().right > r.right + 1).map((b) => b.getAttribute('aria-label')).slice(0, 8)
  const prow = s.querySelector('button[aria-label=Status]')?.getBoundingClientRect()
  return { x: Math.round(r.x), w: Math.round(r.width), sw: [s.scrollWidth, s.clientWidth], close: close && [Math.round(close.width), Math.round(close.height)], smallCount: small.length, small: small.slice(0, 12), overflowRightButtons: over, anim: cs(s.parentElement).animationName + ' ' + cs(s.parentElement).animationDuration, statusRow: prow && Math.round(prow.height), mainSW: [document.querySelector('main').scrollWidth, document.querySelector('main').clientWidth], docSW: [document.documentElement.scrollWidth, innerWidth], vw: innerWidth }
})

test('uxG panels owner', async ({ page }) => {
  test.setTimeout(900000)
  await page.goto('/login', { timeout: 120000 })
  await page.waitForTimeout(3000)
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page)
  for (const w of [1440, 1024, 390]) {
    const H = w === 390 ? 844 : w === 1024 ? 768 : 900
    await page.setViewportSize({ width: w, height: H })
    const shot = (n, full) => page.screenshot({ path: `${OUT}/pw-${n}-${w}.png`, fullPage: !!full }).catch(() => {})
    // 1 list and peek
    await go(page, `/projects/${PID}/work`)
    await shot('work-list')
    log(`list-${w}`, await page.evaluate(() => ({ mainSW: [document.querySelector('main').scrollWidth, document.querySelector('main').clientWidth], rows: [...document.querySelectorAll('main [role=row],main li,main tr')].slice(0, 8).map((e) => Math.round(e.getBoundingClientRect().height)) })))
    await page.getByText('UX test 2026-12-25 panels task A', { exact: true }).first().click()
    await page.locator('section[aria-label=Task]').waitFor({ timeout: 20000 }).catch(() => {})
    await page.waitForTimeout(800)
    await shot('task-peek')
    log(`peek-${w}`, await panelInfo(page))
    // tab order
    await page.locator('section[aria-label=Task] textarea').first().focus().catch(() => {})
    const order = []
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press('Tab')
      order.push(await page.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return [a.tagName, (a.getAttribute('aria-label') || a.innerText || a.placeholder || '').trim().slice(0, 22), c.outlineStyle + ' ' + c.outlineWidth, c.boxShadow.slice(0, 30)] }))
    }
    log(`tab-${w}`, order)
    await shot('task-peek-focus')
    // esc closes panel
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)
    log(`esc-${w}`, await page.evaluate(() => ({ panelOpen: !!document.querySelector('section[aria-label=Task]'), url: location.pathname + location.search, focus: document.activeElement.tagName + ':' + (document.activeElement.innerText || '').slice(0, 25) })))
    // hover row
    if (w === 1440) {
      const row = page.getByText('UX test 2026-12-25 panels sub 1', { exact: true }).first()
      await row.hover()
      await shot('row-hover')
      log('rest-vs-hover', await page.evaluate(() => [...document.querySelectorAll('main button[aria-label^="More"]')].slice(0, 6).map((b) => [b.getAttribute('aria-label').slice(0, 30), getComputedStyle(b).opacity, Math.round(b.getBoundingClientRect().width)])))
    }
    // 2 full page of long title
    await go(page, `/work/${PID}/${LONG}`)
    await shot('task-fullpage-long', true)
    log(`full-${w}`, await page.evaluate(() => ({ mainSW: [document.querySelector('main').scrollWidth, document.querySelector('main').clientWidth], h1: [...document.querySelectorAll('h1,textarea')].slice(0, 2).map((e) => [e.tagName, e.getBoundingClientRect().height, getComputedStyle(e).fontSize]), crumb: document.querySelector('nav,header')?.innerText.slice(0, 120) })))
    // 3 long title in peek
    await go(page, `/projects/${PID}/work`)
    await page.getByText(/panels a deliberat/).first().click()
    await page.locator('section[aria-label=Task]').waitFor({ timeout: 20000 }).catch(() => {})
    await page.waitForTimeout(600)
    await shot('task-peek-long')
    log(`peeklong-${w}`, await panelInfo(page))
    // 4 board and timeline
    await go(page, `/projects/${PID}/work?view=board`)
    await page.getByRole('button', { name: 'Board' }).first().click().catch(() => {})
    await page.waitForTimeout(700)
    await shot('board')
    const card = page.getByText('UX test 2026-12-25 panels task A', { exact: true }).first()
    await card.click().catch(() => {})
    await page.waitForTimeout(900)
    await shot('board-peek')
    log(`boardpeek-${w}`, await panelInfo(page))
    await go(page, `/projects/${PID}/work`)
    await page.getByRole('button', { name: 'Timeline' }).first().click().catch(() => {})
    await page.waitForTimeout(900)
    await shot('timeline')
    // 5 New task dialog and key C
    await go(page, `/projects/${PID}/work`)
    await page.keyboard.press('c')
    await page.keyboard.type('abcdefghij', { delay: 5 })
    await page.waitForTimeout(500)
    await shot('new-task-dialog')
    log(`newtask-${w}`, await page.evaluate(() => {
      const d = document.querySelector('[role=dialog]')
      if (!d) return null
      const r = d.getBoundingClientRect()
      const ins = [...d.querySelectorAll('input,textarea')].map((e) => [e.tagName, e.placeholder, (e.value || '').slice(0, 12)])
      const btn = [...d.querySelectorAll('button')].map((b) => [(b.getAttribute('aria-label') || b.innerText || '').trim().slice(0, 22), Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height), b.title])
      return { w: Math.round(r.width), h: Math.round(r.height), sw: [d.scrollWidth, d.clientWidth], ins, btn, anim: getComputedStyle(d).animationDuration, dim: !!document.querySelector('[class*=backdrop],[class*=overlay],[data-overlay]') }
    }))
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    log(`newtask-esc-${w}`, await page.evaluate(() => ({ dialog: !!document.querySelector('[role=dialog]'), focus: document.activeElement.tagName + ':' + (document.activeElement.innerText || '').slice(0, 20) })))
  }
})
