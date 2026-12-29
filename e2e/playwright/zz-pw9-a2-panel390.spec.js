// Build 1c8150a. Projects list and project panel (N6-04, N6-05, N6-05b, PD01, Esc).
const { area, R, S, go, shot, body, focusInfo } = require('./zz-pw9-lib')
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
area('a-panel-390', ['admin', 'member1'], async (p, role) => {
  const w = 390
  await go(p, '/projects')
  await shot(p, `a-list-${role}-390`)
  const rows = await p.evaluate(() => [...document.querySelectorAll('[data-project-row]')].slice(0, 3).map((r) => { const b = r.getBoundingClientRect(); return { h: Math.round(b.height), top: Math.round(b.top) } }))
  R(role, 'N6-05 390 rows >=40 px and first row in top third', rows.length && rows[0].h >= 40 && rows[0].top < 281 ? 'pass' : (rows.length ? 'fail' : 'not tested'), JSON.stringify(rows))
  const f = await p.getByRole('button', { name: /^Filters/ }).count()
  R(role, 'N6-05 390 Filters button', f ? 'pass' : 'fail', `count=${f}`)
  await go(p, `/projects?project=${S.pid}`)
  await shot(p, `a-panel-${role}-390`)
  const d = await probe(p)
  R(role, 'N6-05b rank buttons >=44 at 390', d.rank.length ? (d.rank.every((x) => { const [a, b] = x.split(' ').pop().split('x'); return +a >= 44 && +b >= 44 }) ? 'pass' : 'fail') : 'not tested', d.rank.join(' | '))
  R(role, 'N6-04 panel header buttons at 390', 'info', 'menu=' + d.menu.join(' | ') + ' ALL=' + d.all.join(' | '))
}, { width: 390, height: 844 })
