// UX test G part 2: phone 390, New task dialog, My tasks, Inbox, right click, comment hover. 25 Dec 2026.
const { test, go } = require('./helpers')
const fs = require('fs')
const path = require('path')

const PID = '01a2ac29-af2c-7370-9dc7-7235ae8b5e04'
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxG'
const res = {}
const log = (k, v) => { res[k] = v; fs.writeFileSync(path.join(process.env.TEMP || '.', 'uxG2-results.json'), JSON.stringify(res, null, 1)) }
const info = (page) => page.evaluate(() => {
  const s = document.querySelector('section[aria-label=Task]')
  if (!s) return null
  const r = s.getBoundingClientRect()
  const small = [...s.querySelectorAll('button,input,textarea,[role=checkbox]')].map((e) => { const b = e.getBoundingClientRect(); return [e.getAttribute('aria-label') || e.title || (e.innerText || '').slice(0, 16), Math.round(b.width), Math.round(b.height)] }).filter((x) => x[1] > 1 && (x[1] < 44 || x[2] < 44))
  const close = s.querySelector('button[aria-label="Close panel"]')?.getBoundingClientRect()
  return { x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), sw: [s.scrollWidth, s.clientWidth], close: close && [Math.round(close.width), Math.round(close.height)], small: small.slice(0, 14), smallCount: small.length, docSW: [document.documentElement.scrollWidth, innerWidth], fonts: [...new Set([...s.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontSize))] }
})
const shot = (page, n, w, full) => page.screenshot({ path: `${OUT}/pw-${n}-${w}.png`, fullPage: !!full }).catch(() => {})

test('uxG2 phone and extras', async ({ page }) => {
  test.setTimeout(900000)
  await page.goto('/login', { timeout: 120000 })
  await page.waitForTimeout(2500)
  // phone 390
  await page.setViewportSize({ width: 390, height: 844 })
  await go(page, `/projects/${PID}/work`)
  await page.getByText('No milestone', { exact: true }).first().click().catch(() => {})
  await page.waitForTimeout(500)
  await shot(page, 'work-list-expanded', 390, true)
  log('list390-rows', await page.evaluate(() => [...document.querySelectorAll('main [role=row],main li,main tr')].slice(0, 8).map((e) => [(e.innerText || '').slice(0, 30), Math.round(e.getBoundingClientRect().height)])))
  await page.getByText('UX test 2026-12-25 panels task A', { exact: true }).first().click()
  await page.locator('section[aria-label=Task]').waitFor({ timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(900)
  await shot(page, 'task-peek', 390)
  log('peek390', await info(page))
  await shot(page, 'task-peek-full', 390, true)
  // pickers on phone
  await page.keyboard.press('s')
  await page.waitForTimeout(600)
  await shot(page, 'status-picker', 390)
  log('picker390', await page.evaluate(() => { const m = document.querySelector('[role=listbox],[role=menu]'); if (!m) return null; const r = m.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), opts: [...m.querySelectorAll('[role=option],[role=menuitem],button')].slice(0, 4).map((o) => Math.round(o.getBoundingClientRect().height)) } }))
  await page.keyboard.press('Escape')
  // full page on phone
  await go(page, `/work/${PID}/01a2ac29-c943-7be3-a3e5-40c122ee5345`)
  await shot(page, 'task-fullpage', 390, true)
  log('full390', await page.evaluate(() => ({ mainSW: [document.querySelector('main').scrollWidth, document.querySelector('main').clientWidth], docSW: [document.documentElement.scrollWidth, innerWidth] })))
  await go(page, `/work/${PID}/01a2ac29-c9a7-7ee4-915f-42785ca8c071`)
  await shot(page, 'task-fullpage-long', 390, true)
  // board on phone
  await go(page, `/projects/${PID}/work`)
  await page.getByRole('button', { name: 'Board' }).first().click().catch(() => {})
  await page.waitForTimeout(800)
  await shot(page, 'board', 390)
  await page.getByRole('button', { name: 'Timeline' }).first().click().catch(() => {})
  await page.waitForTimeout(900)
  await shot(page, 'timeline', 390)

  // desktop extras
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/projects/${PID}/work`)
  await page.getByRole('button', { name: 'New task' }).first().click()
  await page.waitForTimeout(150)
  await page.keyboard.type('abcdefghij', { delay: 3 })
  await page.waitForTimeout(500)
  await shot(page, 'new-task-button-dialog', 1440)
  log('newtask-btn', await page.evaluate(() => {
    const d = document.querySelector('[role=dialog]') || document.querySelector('form')
    const r = d.getBoundingClientRect()
    const ins = [...d.querySelectorAll('input,textarea')].map((e) => [e.tagName, e.placeholder, (e.value || '').slice(0, 14)])
    const btn = [...d.querySelectorAll('button')].map((b) => [(b.getAttribute('aria-label') || b.innerText || '').trim().slice(0, 22), Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height), b.title])
    const a = document.activeElement
    return { role: d.getAttribute('role'), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), ins, btn, focus: a.tagName + ':' + (a.placeholder || a.getAttribute('aria-label') || ''), anim: getComputedStyle(d).animationName + ' ' + getComputedStyle(d).animationDuration, parentAnim: getComputedStyle(d.parentElement).animationDuration, dim: !!document.querySelector('[class*=backdrop],[class*=overlay]') }
  }))
  await page.keyboard.press('Control+Shift+Enter')
  await page.waitForTimeout(500)
  log('create-more-attempt', await page.evaluate(() => ({ dialogOpen: !!document.querySelector('[role=dialog]'), text: (document.querySelector('[role=dialog]')?.innerText || '').slice(0, 200) })))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  log('newtask-esc', await page.evaluate(() => ({ dialog: !!document.querySelector('[role=dialog]'), focus: document.activeElement.tagName + ':' + (document.activeElement.innerText || '').slice(0, 20) })))
  // right click row and ... menu
  await go(page, `/projects/${PID}/work`)
  await page.getByText('UX test 2026-12-25 panels sub 2', { exact: true }).first().click({ button: 'right' })
  await page.waitForTimeout(500)
  await shot(page, 'row-contextmenu', 1440)
  log('ctx', await page.evaluate(() => { const m = document.querySelector('[role=menu]'); return m && { w: Math.round(m.getBoundingClientRect().width), items: [...m.querySelectorAll('[role=menuitem]')].map((i) => i.innerText.replace(/\n/g, ' | ').slice(0, 40)) } }))
  await page.keyboard.press('Escape')
  // comment hover in panel
  await page.getByText('UX test 2026-12-25 panels task A', { exact: true }).first().click()
  await page.locator('section[aria-label=Task]').waitFor({ timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(600)
  const c = page.getByText('UX test 2026-12-25 panels comment one').first()
  await c.scrollIntoViewIfNeeded().catch(() => {})
  await c.hover()
  await page.waitForTimeout(400)
  await shot(page, 'comment-hover', 1440)
  log('comment-hover', await page.evaluate(() => [...document.querySelectorAll('section[aria-label=Task] button')].filter((b) => /edit|delete|reply|react/i.test((b.getAttribute('aria-label') || '') + b.innerText)).map((b) => [b.getAttribute('aria-label') || b.innerText, getComputedStyle(b).opacity, Math.round(b.getBoundingClientRect().width)])))
  // keys: J K inside list with panel closed
  await page.keyboard.press('Escape')
  await go(page, `/projects/${PID}/work`)
  await page.keyboard.press('j'); await page.keyboard.press('j')
  await shot(page, 'list-j-cursor', 1440)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(700)
  log('enter-opens', await info(page))
  await page.keyboard.press('Shift+/')
  await page.waitForTimeout(500)
  await shot(page, 'keys-help', 1440)
  log('help', await page.evaluate(() => (document.querySelector('[role=dialog]')?.innerText || '').slice(0, 500)))
  await page.keyboard.press('Escape')
  // My tasks and Inbox, panel
  await go(page, '/my-tasks')
  await page.waitForTimeout(800)
  await shot(page, 'mytasks', 1440)
  await page.getByText('PW sim Rate and availability sync', { exact: true }).first().click().catch(() => {})
  await page.waitForTimeout(1200)
  await shot(page, 'mytasks-peek', 1440)
  log('mytasks-peek', { url: page.url().slice(-80), info: await info(page) })
  await go(page, '/inbox')
  await page.waitForTimeout(1200)
  await shot(page, 'inbox', 1440)
  log('inbox', await page.evaluate(() => ({ tabs: [...document.querySelectorAll('[role=tab]')].map((t) => t.innerText.replace(/\n/g, ' ')), rows: document.querySelectorAll('main [role=row],main li').length })))
})
