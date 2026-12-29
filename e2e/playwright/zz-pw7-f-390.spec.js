const { area, R, S, go, shot } = require('./zz-pw7-lib')
area('f-390', ['admin', 'member1', 'guest'], async (p, role) => {
  for (const [n, u] of [['inbox', '/inbox'], ['projects', '/projects'], ['work', `/projects/${S.pid}/work`], ['workload', '/workload']]) {
    await go(p, u)
    await shot(p, `f-m390-${n}-${role}`)
    const small = await p.evaluate(() => [...document.querySelectorAll('a, button, [role=button], [role=tab], [role=menuitem], input, select')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && (r.height < 44 || r.width < 44) }).map((e) => `${(e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 18)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`))
    const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
    R(role, `390 ${n}`, small.length ? 'fail' : 'pass', `smaller than 44: ${small.length} overflowX=${over} ${small.slice(0, 6).join(' | ')} url=${new URL(p.url()).pathname}`)
  }
}, { width: 390, height: 844 })
