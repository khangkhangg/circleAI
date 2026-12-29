const { area, R, go, shot, body, focusInfo } = require('./zz-pw7-lib')
area('d-workload', ['admin', 'member1', 'guest'], async (p, role) => {
  await go(p, '/workload')
  await shot(p, `d-workload-${role}`)
  const t = await body(p)
  R(role, 'Workload page', 'info', `url=${new URL(p.url()).pathname} text=${t.slice(0, 260)}`)
  const names = await p.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => b.offsetParent && /Role|Maya/.test(b.textContent)).map((b) => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)))
  R(role, 'Workload people rows', 'info', names.join(' | ') || 'none')
  if (role === 'member1') R(role, 'Member is refused with a message (not own-load view)', /do not have access/i.test(t) && new URL(p.url()).pathname === '/workload' ? 'pass' : 'fail', 'brief expected own load only; the page refuses members and points to My tasks')
  if (role === 'guest') R(role, 'Guest refused with a message', /not allowed|permission|no access|can.t|cannot|refus|only/i.test(t) && new URL(p.url()).pathname === '/workload' ? 'pass' : 'fail', `url=${new URL(p.url()).pathname} (a redirect without a message is a fail)`)
  const b = p.getByRole('button', { name: /Role|Maya/ }).first()
  if (role !== 'guest' && (await b.count())) { await b.click().catch(() => {}); await p.waitForTimeout(1500); await shot(p, `d-panel-${role}`); await p.keyboard.press('Escape'); await p.waitForTimeout(800); R(role, 'Esc on workload panel', 'info', 'focus=' + (await focusInfo(p))) }
})
