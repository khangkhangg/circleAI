const { area, R, S, N, go, shot, body, focusInfo } = require('./zz-pw7-lib')
area('b-panel', ['admin', 'member1', 'guest'], async (p, role) => {
  await go(p, '/projects')
  await shot(p, `b-projects-${role}`)
  const txt = await body(p)
  R(role, 'Projects list shows own test project', 'info', `visible=${txt.includes(N('project'))} url=${new URL(p.url()).pathname}`)
  await go(p, `/projects?project=${S.pid}`)
  await shot(p, `b-panel-${role}`)
  const d = await p.evaluate(() => {
    const el = document.querySelector('[role=dialog], aside[aria-label], [data-panel]') || document.querySelector('main')
    const bs = [...el.querySelectorAll('button')]
    return { inputs: el.querySelectorAll('input:not([type=search]), textarea, [contenteditable=true]').length, del: bs.filter((b) => /delete/i.test(b.textContent + (b.getAttribute('aria-label') || ''))).length, edit: bs.filter((b) => /^(edit|archive|rename)/i.test((b.getAttribute('aria-label') || b.textContent).trim())).map((b) => b.textContent.trim().slice(0, 16)) }
  })
  R(role, 'Project panel by URL', 'info', `url=${new URL(p.url()).pathname}${new URL(p.url()).search} ${JSON.stringify(d)} head=${(await body(p)).slice(0, 120)}`)
  if (role === 'guest') R(role, 'Guest project panel read-only, no Delete', new URL(p.url()).pathname.startsWith('/projects') ? (d.del === 0 && d.inputs === 0 ? 'pass' : 'fail') : 'not tested', 'guest is sent to ' + new URL(p.url()).pathname)
  else R(role, 'No Delete button on the panel', d.del === 0 ? 'pass' : 'fail', `delete buttons=${d.del}`)
  await p.keyboard.press('Escape')
  await p.waitForTimeout(900)
  const f1 = await focusInfo(p)
  await shot(p, `b-esc-url-${role}`)
  R(role, 'Esc from panel opened by URL returns focus to the row', role === 'guest' && !p.url().includes('/projects') ? 'not tested' : /data-project-row/.test(f1) ? 'pass' : 'fail', `url=${new URL(p.url()).pathname}${new URL(p.url()).search} focus=${f1}`)
  // opened by click on the row
  await go(p, '/projects', 3000)
  const row = p.locator('main').getByText(N('project')).first()
  if (await row.count()) {
    await row.click().catch(() => {})
    await p.waitForTimeout(1500)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(900)
    const f2 = await focusInfo(p)
    R(role, 'Esc from panel opened by click returns focus to the row', /data-project-row/.test(f2) ? 'pass' : 'fail', `focus=${f2}`)
  } else R(role, 'Esc from panel opened by click returns focus to the row', 'not tested', 'test project not visible to this role')
})
