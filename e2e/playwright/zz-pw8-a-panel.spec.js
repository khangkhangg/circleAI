// Build 1c8150a. Projects list and project panel (N6-04, N6-05, N6-05b, PD01, Esc).
const { area, R, S, go, shot, body, focusInfo } = require('./zz-pw8-lib')
const BASE = 'http://localhost:5275'
const probe = (p) => p.evaluate(() => {
  const root = document.querySelector('[role=dialog], aside[aria-label], [data-panel]') || document.querySelector('main')
  const bs = [...root.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0)
  const rect = (b) => { const r = b.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}` }
  const label = (b) => (b.getAttribute('aria-label') || b.textContent).trim().replace(/\s+/g, ' ').slice(0, 24)
  return {
    rank: bs.filter((b) => /rank/i.test(b.getAttribute('aria-label') || '') || /^[123]$/.test(b.textContent.trim())).map((b) => label(b) + ' ' + rect(b)),
    menu: bs.filter((b) => /^Actions for/.test(label(b))).map((b) => label(b) + ' ' + rect(b)),
    title: (() => { const h = root.querySelector('h1,h2,[contenteditable],input'); return h ? Math.round(h.getBoundingClientRect().height) : -1 })(),
    all: bs.slice(0, 14).map((b) => label(b) + ' ' + rect(b)),
  }
})
area('a-panel', ['admin', 'member1'], async (p, role) => {
  await go(p, '/projects')
  await shot(p, `a-list-${role}-${p.viewportSize().width}`)
  const w = p.viewportSize().width
  const rows = await p.evaluate(() => [...document.querySelectorAll('[data-project-row]')].slice(0, 5).map((r) => { const b = r.getBoundingClientRect(); return { h: Math.round(b.height), top: Math.round(b.top) } }))
  R(role, `N6-05 rows at ${w}`, rows.length ? (w === 390 ? (rows[0].h >= 40 && rows[0].top < 844 / 3 ? 'pass' : 'fail') : (rows[0].h <= 44 ? 'pass' : 'fail')) : 'not tested', JSON.stringify(rows))
  if (w === 390) {
    const f = await p.getByRole('button', { name: /^Filters/ }).count()
    R(role, 'N6-05 390 Filters button', f ? 'pass' : 'fail', `count=${f}`)
  }
  await go(p, `/projects?project=${S.pid}`)
  await shot(p, `a-panel-${role}-${w}`)
  const d = await probe(p)
  R(role, `Panel menu button at ${w}`, d.menu.length ? 'info' : 'not tested', d.menu.join(' | ') + ' ALL=' + d.all.join(' | '))
  if (d.menu.length) {
    await p.getByRole('button', { name: /^Actions for/ }).first().click().catch(() => {})
    await p.waitForTimeout(800)
    await shot(p, `a-menu-${role}-${w}`)
    const items = await p.getByRole('menuitem').allInnerTexts().catch(() => [])
    R(role, `N6-04 menu opens Archive and Delete at ${w}`, /archive/i.test(items.join()) && /delete/i.test(items.join()) ? 'pass' : 'fail', items.join(' | ').replace(/\s+/g, ' '))
    await p.keyboard.press('Escape')
  }
  if (w === 1440) {
    await p.setViewportSize({ width: 1440, height: 640 })
    await p.waitForTimeout(600)
    const t = await probe(p)
    await shot(p, `a-pd01-${role}`)
    R(role, 'PD01 title height at 640 px window', t.title >= 20 ? 'pass' : 'fail', `title=${t.title}`)
    await p.setViewportSize({ width: 1440, height: 900 })
    await p.keyboard.press('Escape'); await p.waitForTimeout(800)
    R(role, 'Esc once closes the panel', /project=/.test(p.url()) ? 'fail' : 'pass', p.url())
  }
}, { width: 1440, height: 900 })
