// Build 1c8150a. Guest and member refusal pages, Mine key per role (Roles, Mine rows).
const { area, R, S, N, go, shot, body } = require('./zz-pw9-lib')
area('c-roles', ['admin', 'member1', 'guest'], async (p, role) => {
  for (const [n, u] of [['workload', '/workload'], ['projects', '/projects'], ['panel', `/projects?project=${S.pid}`]]) {
    await go(p, u, 2500)
    await shot(p, `c-${n}-${role}`)
    const path = new URL(p.url()).pathname + new URL(p.url()).search
    const t = (await body(p)).slice(0, 220)
    const refused = /not available|only|can.t|cannot|don.t have|owners and admins|no access/i.test(t)
    if (n === 'workload' && role !== 'admin') R(role, 'Workload refusal is a page, not a redirect', path.startsWith('/workload') && refused ? 'pass' : 'fail', `${path} :: ${t}`)
    else if (n !== 'workload' && role === 'guest') R(role, `Guest on ${n}`, path.startsWith('/projects') ? 'pass' : 'fail', `${path} :: ${t}`)
    else R(role, `${n} loads`, 'info', `${path} :: ${t.slice(0, 120)}`)
    if (n === 'workload' && role === 'member1') R(role, 'Member refusal has a My tasks button', (await p.getByRole('button', { name: /My tasks/ }).count()) + (await p.getByRole('link', { name: /My tasks/ }).count()) ? 'pass' : 'fail')
  }
  if (role === 'guest') return
  await go(p, `/projects/${S.pid}/work?view=board`)
  const has = async () => (await body(p)).includes(N('task one'))
  await p.keyboard.press('m'); await p.waitForTimeout(1200)
  const after = await has()
  await shot(p, `c-mine-${role}`)
  R(role, 'M key Mine: own task kept for member, hidden for admin', role === 'admin' ? (!after ? 'pass' : 'fail') : (after ? 'pass' : 'fail'), `task one visible=${after}`)
}, { width: 1440, height: 900 })
