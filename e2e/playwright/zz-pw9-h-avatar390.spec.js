// Build acb713c. Owner avatar on a board card at 390: hit area by elementFromPoint.
const { area, R, S, go, shot } = require('./zz-pw9-lib')
area('h-avatar390', ['admin'], async (p, role) => {
  await go(p, `/projects/${S.pid}/work?view=board`, 2500)
  const av = p.locator('button[aria-label^="Owner:"], button[aria-label^="No owner, assign"]').first()
  const hit = await av.evaluate((e) => {
    const r = e.getBoundingClientRect(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2
    return { box: `${Math.round(r.width)}x${Math.round(r.height)}`, pts: [[-21, 0], [21, 0], [0, -21], [0, 21]].map(([dx, dy]) => { const t = document.elementFromPoint(cx + dx, cy + dy); return !!(t && t.closest('button[aria-label^="Owner:"], button[aria-label^="No owner"]')) }) }
  })
  await shot(p, 'h-avatar-390')
  R(role, 'avatar hit 21px from centre at 390', hit.pts.every(Boolean) ? 'pass' : 'fail', JSON.stringify(hit))
}, { width: 390, height: 844 })
