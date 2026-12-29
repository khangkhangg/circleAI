// Neo sweep 27 Dec round 3 (Playwright because Neo cannot save pictures to disk). Own data only: "UX test 2026-12-27 ...".
const fs = require('fs'); const path = require('path')
const { test, signInAs } = require('./helpers')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-sweep3'); fs.mkdirSync(OUT, { recursive: true })
const log = (k, v) => console.log('M ' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)))
test.use({ storageState: { cookies: [], origins: [] } })

const PID = '01a27d96-efa7-77c6-ac49-232ec9338b76'
const mk = async (browser, w = 1440, h = 900) => { const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); await signInAs(p, 'owner'); return p }
const tools = (p) => {
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') })
  const idle = () => p.waitForFunction(() => !document.querySelector('[class*="animate-pulse"],[aria-busy=true]') && !/Loading/.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {})
  const go = async (u, n) => { await p.goto(BASE + u, { waitUntil: 'load', timeout: 120000 }).catch(() => {}); await idle(); await p.waitForTimeout(1500); if (n) await shot(n) }
  return { shot, idle, go }
}
test('sweep3-b', async ({ browser }) => {
  test.setTimeout(800_000)
  const p = await mk(browser); const { shot, idle, go } = tools(p)
  await go('/objectives', 'b01-objectives')
  log('counts', await p.evaluate(() => ({ obj: document.querySelectorAll('[data-objective]').length, kr: document.querySelectorAll('[data-result]').length, h: [...document.querySelectorAll('[data-objective] h2,[data-objective] h3,[data-objective] header')].slice(0, 3).map(e => e.textContent.trim().slice(0, 40)) })))
  const kr = p.locator('[data-result]').first()
  await kr.click().catch(e => log('krclick', String(e).slice(0, 100))); await idle(); await p.waitForTimeout(1500); await shot('b02-kr-panel')
  log('url', p.url())
  log('panel', await p.evaluate(() => { const d = document.querySelector('[role=dialog],aside,[data-panel]'); const b = d && d.getBoundingClientRect(); return { w: b && b.width, txt: d && d.innerText.slice(0, 500) } }))
  await p.keyboard.press('Escape'); await p.waitForTimeout(800); log('afterEsc', p.url()); await shot('b03-after-esc')
  const oh = p.locator('[data-objective]').first().locator('button,a').first()
  log('ohead', await oh.innerText().catch(() => ''))
  await oh.click().catch(() => {}); await idle(); await p.waitForTimeout(1500); await shot('b04-objective-panel'); log('url2', p.url())
  log('panel2', await p.evaluate(() => { const d = document.querySelector('[role=dialog],aside,[data-panel]'); return d && d.innerText.slice(0, 700) }))
})

test('sweep3-c', async ({ browser }) => {
  test.setTimeout(800_000)
  const p = await mk(browser); const { shot, idle, go } = tools(p)
  const panel = () => p.evaluate(() => { const d = document.querySelector('[role=dialog]') || [...document.querySelectorAll('aside,section')].find(e => e.getBoundingClientRect().x > 900 && e.getBoundingClientRect().height > 400); if (!d) return null; const b = d.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), txt: d.innerText.replace(/\n+/g, ' | ').slice(0, 600) } })
  // objective panel: title text click
  await go('/objectives')
  await p.evaluate(() => { window.__ls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value }).observe({ type: 'layout-shift', buffered: false }) })
  await p.getByText('PW seed objective two', { exact: true }).first().click(); await idle(); await p.waitForTimeout(1500); await shot('c01-objective-panel')
  log('UJ panel', await panel()); log('UI13 layout shift', await p.evaluate(() => window.__ls)); log('url', p.url())
  log('UJ more', await p.getByRole('button', { name: 'More' }).count())
  const more = p.getByRole('button', { name: 'More' }).last(); await more.click().catch(() => {}); await p.waitForTimeout(600); await shot('c02-objective-more'); log('UI07 menu', await p.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map(e => e.textContent.trim().slice(0, 40))))
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForTimeout(600)
  // key result panel: more menu, keys
  await p.locator('text=Tasks done in a milestone').first().click(); await idle(); await p.waitForTimeout(1200)
  log('UH06 title', await p.evaluate(() => { const h = [...document.querySelectorAll('h1,h2')].find(e => e.textContent.includes('Tasks done in a milestone') && e.getBoundingClientRect().x > 900); if (!h) return null; const c = getComputedStyle(h); return { fs: c.fontSize, fw: c.fontWeight, clamp: c.webkitLineClamp, h: h.getBoundingClientRect().height } }))
  await p.getByRole('button', { name: 'More' }).last().click().catch(() => {}); await p.waitForTimeout(600); await shot('c03-kr-more'); log('UI07 kr menu', await p.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map(e => e.textContent.trim().slice(0, 40))))
  await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  log('UI18 opacity', await p.evaluate(() => { const els = [...document.querySelectorAll('*')].filter(e => /How it is set|Project|Milestone/.test(e.textContent) && e.children.length === 0 && e.getBoundingClientRect().x > 1000); return els.slice(0, 4).map(e => [e.textContent.trim(), getComputedStyle(e).opacity, getComputedStyle(e).color]) }))
  log('UI05 chips', await p.evaluate(() => [...document.querySelectorAll('span,div')].filter(e => /^(At risk|On track|Behind|Not started|Done)$/.test(e.textContent.trim()) && e.getBoundingClientRect().x > 1000).slice(0, 3).map(e => [e.textContent, Math.round(e.getBoundingClientRect().height)])))
  await p.keyboard.press('Escape')
  // 390 objectives
  await p.setViewportSize({ width: 390, height: 844 }); await go('/objectives', 'c04-objectives-390')
  log('390 scroll', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]))
  await p.locator('text=Tasks done in a milestone').first().click().catch(() => {}); await idle(); await p.waitForTimeout(1200); await shot('c05-kr-panel-390')
  log('UH08 390', await p.evaluate(() => [...document.querySelectorAll('[role=dialog] button, aside button')].slice(0, 6).map(b => [(b.getAttribute('aria-label') || b.textContent).trim().slice(0, 16), Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)])))
  log('UH09 touch', await p.evaluate(() => [...document.querySelectorAll('[role=dialog] button, aside button')].slice(0, 6).map(b => getComputedStyle(b).opacity)))
})

test('sweep3-d', async ({ browser }) => {
  test.setTimeout(800_000)
  const p = await mk(browser); const { shot, idle, go } = tools(p)
  const W = '/projects/' + PID + '/work'
  const dlg = () => p.evaluate(() => { const d = document.querySelector('[role=dialog],[role=menu],[role=listbox]'); return d ? d.innerText.replace(/\n+/g, ' | ').slice(0, 500) : null })
  await go(W + '?view=list', 'd01-list')
  log('load pills', await p.evaluate(() => document.body.innerText.match(/not counted[^\n]*/g)))
  // task peek
  const row = p.locator('[role=row][data-task-id]').first()
  log('rows', await p.locator('[role=row][data-task-id]').count())
  await row.click(); await idle(); await p.waitForTimeout(1500); await shot('d02-peek'); log('url', p.url())
  log('peek heads/btns', await p.evaluate(() => ({ btn: [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().x > 950 && b.getBoundingClientRect().width > 0).map(b => (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 22)).slice(0, 25), crumb: [...document.querySelectorAll('nav[aria-label*=read],nav')].filter(n => n.getBoundingClientRect().x > 950).map(n => [n.innerText.slice(0, 80), Math.round(n.getBoundingClientRect().height)]) })))
  log('UG19 label dot', await p.evaluate(() => [...document.querySelectorAll('[class*=ColorDot],[class*=rounded-full]')].filter(e => e.getBoundingClientRect().x > 950 && e.getBoundingClientRect().width < 14).length))
  await p.getByRole('button', { name: /^More$|Options/ }).last().click().catch(() => {}); await p.waitForTimeout(500); await shot('d03-peek-more'); log('UG17 more', await p.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map(e => e.textContent.trim().slice(0, 30))))
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  await p.keyboard.press('Escape'); await p.waitForTimeout(800)
  log('UG03 focus after Esc', await p.evaluate(() => { const a = document.activeElement; return a && [a.tagName, a.getAttribute('role'), a.getAttribute('data-task-id')] }))
  // Display
  await p.getByRole('button', { name: 'Display' }).click(); await p.waitForTimeout(800); await shot('d04-display'); log('display', await dlg())
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  // Who
  await p.getByRole('button', { name: /Who/ }).click(); await p.waitForTimeout(800); await shot('d05-who'); log('who', await dlg())
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  // Group by
  await p.getByRole('button', { name: /Group by/ }).click(); await p.waitForTimeout(800); await shot('d06-groupby'); log('group', await dlg())
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  // new task dialog via c
  await p.locator('body').click({ position: { x: 700, y: 60 } }).catch(() => {}); await p.keyboard.press('c'); await p.waitForTimeout(1000); await shot('d07-newtask'); log('newtask', await dlg())
  await p.keyboard.press('Escape'); await p.waitForTimeout(500)
  // board
  await go(W + '?view=board', 'd08-board')
  log('board', await p.evaluate(() => ({ lanes: [...document.querySelectorAll('[data-lane],[aria-label*=lane]')].length, sw: [document.documentElement.scrollWidth, innerWidth], toolbarH: Math.round((document.querySelector('main')||document.body).querySelector('button').getBoundingClientRect().height) })))
  await go(W + '?view=timeline', 'd09-timeline')
  log('timeline bars', await p.locator('[data-task-id]').count())
  await p.locator('[data-task-id]').first().click().catch(e => log('tlclick', String(e).slice(0, 80))); await idle(); await p.waitForTimeout(1200); await shot('d10-timeline-peek'); log('UH16 url', p.url())
  // 390
  await p.setViewportSize({ width: 390, height: 844 })
  await go(W + '?view=board', 'd11-board-390'); log('390 board', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]))
  await go(W + '?view=list', 'd12-list-390'); log('390 list', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]))
})

test('sweep3-e', async ({ browser }) => {
  test.setTimeout(800_000)
  const p = await mk(browser); const { shot, idle, go } = tools(p)
  const api = (m, u, b) => p.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { status: r.status, json: j } }, [m, u, b])
  const WS = (await api('GET', '/api/v1/workspaces')).json; const ws = (WS.items || WS)[0].id
  const d = await api('POST', `/api/v1/workspaces/${ws}/pages`, { title: 'UX test 2026-12-27 doc' }); const id = d.json && d.json.id; log('doc', [d.status, id])
  try {
    await go('/docs/' + id, 'e01-doc')
    log('UL18 title', await p.evaluate(() => { const t = document.querySelector('h1,[data-title],textarea'); const c = t && getComputedStyle(t); return t && [t.tagName, c.fontSize, c.fontWeight, Math.round(t.getBoundingClientRect().height)] }))
    log('UL19 tiny text', await p.evaluate(() => [...new Set([...document.querySelectorAll('main *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => getComputedStyle(e).fontSize))]))
    log('UL15 chips', await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => /template|More/i.test(b.textContent)).map(b => b.textContent.trim().slice(0, 25))))
    await p.locator('.ProseMirror, [contenteditable=true]').first().click().catch(() => {}); await p.keyboard.type('/'); await p.waitForTimeout(900); await shot('e02-slash')
    log('UL14 slash', await p.evaluate(() => { const m = document.querySelector('.bn-suggestion-menu'); if (!m) return null; const b = m.getBoundingClientRect(); const c = getComputedStyle(m); return { w: Math.round(b.width), h: Math.round(b.height), maxH: c.maxHeight, ov: c.overflowY } }))
    await p.keyboard.press('Escape'); await p.keyboard.press('Backspace')
    await p.getByRole('button', { name: /Page options|More/ }).first().click().catch(() => {}); await p.waitForTimeout(600); await shot('e03-docmenu'); log('UL10 menu', await p.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map(e => e.textContent.trim().slice(0, 30))))
    await p.keyboard.press('Escape')
    log('UL16 picker', await p.evaluate(() => !!document.querySelector('[role=dialog]')))
    // 390
    await p.setViewportSize({ width: 390, height: 844 }); await go('/docs/' + id, 'e04-doc-390')
    log('UL18 390 title', await p.evaluate(() => { const t = document.querySelector('h1,textarea,[data-title]'); const c = t && getComputedStyle(t); return t && [c.fontSize, Math.round(t.getBoundingClientRect().height)] }))
    log('390 sw', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]))
    await p.locator('.ProseMirror, [contenteditable=true]').first().click().catch(() => {}); await p.keyboard.type('/'); await p.waitForTimeout(900); await shot('e05-slash-390')
    log('UL14 390', await p.evaluate(() => { const m = document.querySelector('.bn-suggestion-menu'); if (!m) return null; const b = m.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height), vw: innerWidth } }))
    // doc table sideways (UL13)
    await p.keyboard.press('Escape')
  } finally { if (id) log('del', (await api('DELETE', `/api/v1/workspaces/${ws}/pages/${id}`)).status) }
  // docs list 1440/390
  await p.setViewportSize({ width: 1440, height: 900 }); await go('/docs', 'e06-docs')
  log('docs h', await p.evaluate(() => [...document.querySelectorAll('h1,h2')].map(h => [h.textContent.trim().slice(0, 20), getComputedStyle(h).fontSize, getComputedStyle(h).fontWeight])))
  log('docs 10px', await p.evaluate(() => [...document.querySelectorAll('main *')].filter(e => getComputedStyle(e).fontSize === '10px' && e.textContent.trim()).length))
  await p.getByRole('button', { name: 'New from template' }).click().catch(() => {}); await p.waitForTimeout(900); await shot('e07-template'); log('UL16 tpl', await p.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d && [Math.round(d.getBoundingClientRect().width), d.innerText.replace(/\n+/g, ' | ').slice(0, 300)] }))
})

test('sweep3-f', async ({ browser }) => {
  test.setTimeout(800_000)
  const p = await mk(browser); const { shot, idle, go } = tools(p)
  const H = '/projects/' + PID
  const pages = [['f01-home', H + '/home'], ['f02-roadmap', H + '/roadmap'], ['f03-decisions', H + '/decisions'], ['f04-context', H + '/context'], ['f05-activity', H + '/activity'], ['f06-mytasks', '/my-tasks'], ['f07-inbox', '/inbox'], ['f08-insights', '/insights'], ['f09-views', '/views'], ['f10-projects', '/projects']]
  for (const w of [1440, 390]) {
    await p.setViewportSize({ width: w, height: w === 390 ? 844 : 900 })
    for (const [n, u] of pages) { await go(u, n + '-' + w); log(n + ' ' + w, await p.evaluate(() => ({ sw: [document.documentElement.scrollWidth, innerWidth], h1: [...document.querySelectorAll('h1')].map(h => [h.textContent.trim().slice(0, 25), getComputedStyle(h).fontSize]).slice(0, 2), tiny: [...document.querySelectorAll('main *')].filter(e => parseFloat(getComputedStyle(e).fontSize) < 12 && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).length }))) }
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  // chat channel
  await go('/chat', null)
  const ch = await p.evaluate(() => [...document.querySelectorAll('a[href^="/chat/"]')].map(a => a.getAttribute('href')).find(h => /threads|unreads/.test(h) === false)); log('chan', ch)
  if (ch) { await go(ch, 'f11-chat'); log('chat', await p.evaluate(() => ({ sw: [document.documentElement.scrollWidth, innerWidth], msgs: document.querySelectorAll('[data-message-id],[role=article]').length, head: (document.querySelector('main')||document.body).innerText.slice(0, 200).replace(/\n+/g, ' | ') }))) }
})

test('sweep3-g', async ({ browser }) => {
  test.setTimeout(800_000)
  const p = await mk(browser); const { shot, idle, go } = tools(p)
  const pn = () => p.evaluate(() => { const d = document.querySelector('[role=dialog]') || [...document.querySelectorAll('aside,section,div')].find(e => { const b = e.getBoundingClientRect(); return b.x > 900 && b.x < 1010 && b.height > 600 }); if (!d) return null; return { w: Math.round(d.getBoundingClientRect().width), txt: d.innerText.replace(/\n+/g, ' | ').slice(0, 900) } })
  // objective panel via Details
  await go('/objectives')
  await p.locator('[data-objective]').nth(1).hover().catch(() => {})
  await p.getByRole('button', { name: 'More' }).nth(1).click({ force: true }).catch(e => log('more', String(e).slice(0, 80))); await p.waitForTimeout(500)
  await p.getByRole('menuitem', { name: 'Details' }).click().catch(e => log('details', String(e).slice(0, 80))); await idle(); await p.waitForTimeout(1500); await shot('g01-objective-details'); log('UJ panel', await pn()); log('url', p.url())
  await p.keyboard.press('Escape'); await p.waitForTimeout(500)
  // projects page panel
  await go('/projects', 'g02-projects')
  log('proj rows', await p.evaluate(() => [...document.querySelectorAll('[data-project-row]')].slice(0, 4).map(r => r.innerText.replace(/\n+/g, ' | ').slice(0, 120))))
  await p.locator('[data-project-row]').first().click().catch(e => log('prow', String(e).slice(0, 80))); await idle(); await p.waitForTimeout(1500); await shot('g03-project-panel'); log('PD panel', await pn()); log('url', p.url())
  // timeline click via force
  await go('/projects/' + PID + '/work?view=timeline', 'g04-timeline')
  const bars = await p.evaluate(() => [...document.querySelectorAll('[data-task-id]')].slice(0, 3).map(e => { const b = e.getBoundingClientRect(); return [e.tagName, Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), getComputedStyle(e).pointerEvents] })); log('bars', bars)
  const b0 = bars[0]; if (b0) { await p.mouse.click(b0[1] + Math.min(b0[3] / 2, 40), b0[2] + b0[4] / 2); await idle(); await p.waitForTimeout(1200); await shot('g05-timeline-click'); log('UH16 url', p.url()) }
})
