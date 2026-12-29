// Build acb713c. Doc title at 390: size and lines for a 100 character title.
const { area, R, S, api, shot } = require('./zz-pw9-lib')
area('i-doc390', ['admin'], async (p, role) => {
  const t = 'PW test 2026-12-26 a long document title that must wrap on a phone screen with more words to reach 100'.slice(0, 100)
  const d = await api(p, 'POST', `${S.B}/pages`, { title: t })
  await p.goto(`http://localhost:5275/docs/${d.j.id}`, { waitUntil: 'load', timeout: 120000 }).catch(() => {})
  await p.waitForTimeout(4000)
  const m = await p.evaluate(() => [...document.querySelectorAll('h1,textarea,input,[contenteditable=true],[role=textbox]')].map((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return `${e.tagName}${e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label') + ']' : ''} fs=${cs.fontSize} lh=${cs.lineHeight} w=${Math.round(r.width)} h=${Math.round(r.height)} len=${(e.value || e.textContent || '').length}` }))
  const ox = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  await shot(p, 'i-doc-title-100')
  R(role, 'doc title', 'info', JSON.stringify(m) + ' pageOverflowX=' + ox)
  await api(p, 'DELETE', `${S.B}/pages/${d.j.id}`)
}, { width: 390, height: 844 })
