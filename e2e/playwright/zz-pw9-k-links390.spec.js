// Build acb713c. /docs Trash link and /settings heading link sizes at 390.
const { area, R, go, shot } = require('./zz-pw9-lib')
const m = (p, re) => p.evaluate((s) => [...document.querySelectorAll('a,button')].filter((e) => new RegExp(s, 'i').test((e.getAttribute('aria-label') || e.textContent).trim()) && e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(); return `${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24)} ${Math.round(r.width)}x${Math.round(r.height)}` }), re)
area('k-links390', ['admin'], async (p, role) => {
  await go(p, '/docs', 2500); await shot(p, 'k-docs')
  const t = await m(p, '^Trash')
  R(role, '/docs Trash link at 390', t.length && t.every((x) => { const [a, b] = x.split(' ').pop().split('x'); return +a >= 44 && +b >= 44 }) ? 'pass' : 'fail', t.join(' | '))
  await go(p, '/settings', 2500); await shot(p, 'k-settings')
  const h = await p.evaluate(() => [...document.querySelectorAll('h1,h2')].filter((e) => /settings/i.test(e.textContent)).map((e) => { const a = e.closest('a') || e.querySelector('a'); const r = (a || e).getBoundingClientRect(); return `${e.tagName} ${e.textContent.trim().slice(0, 20)} link=${!!a} ${Math.round(r.width)}x${Math.round(r.height)}` }))
  const l = await m(p, '^Settings')
  R(role, '/settings heading link at 390', 'info', h.join(' | ') + ' ## ' + l.join(' | '))
}, { width: 390, height: 844 })
