const { area, R, S, N, api, go, shot, body } = require('./zz-pw7-lib')
const { test } = require('./zz-pw7-lib')
area('c-work', ['admin', 'member1', 'guest'], async (p, role) => {
  await go(p, `/projects/${S.pid}/work?view=board`)
  await shot(p, `c-work-${role}`)
  const path = new URL(p.url()).pathname
  const has = (await body(p)).includes(N('task one'))
  R(role, 'Work board shows the test task', 'info', `visible=${has} url=${path}`)
  if (!has) { R(role, 'Work board checks', 'not tested', 'board not shown to this role, sent to ' + path); return }
  const strip = await p.evaluate(() => { const e = [...document.querySelectorAll('main *')].find((x) => x.children.length === 0 && /^Load this week$/.test(x.textContent.trim())); return e ? e.parentElement.innerText.replace(/\s+/g, ' ') : 'none' })
  R(role, 'Load strip', 'info', strip || 'none')
  const mine = p.getByRole('button', { name: /^Mine\b/ }).first()
  const hasMine = await mine.count()
  if (hasMine) {
    await mine.click(); await p.waitForTimeout(1200); await shot(p, `c-mine-click-${role}`)
    const pressed = await mine.getAttribute('aria-pressed'); const afterClick = (await body(p)).includes(N('task one'))
    await mine.click(); await p.waitForTimeout(800)
    R(role, 'Mine button filters', 'info', `pressed=${pressed} taskStillShown=${afterClick} (task one is owned by member1)`)
  } else R(role, 'Mine button present', 'fail', 'no button named Mine')
  await p.locator('main').first().click({ position: { x: 5, y: 5 } }).catch(() => {})
  await p.keyboard.press('m'); await p.waitForTimeout(1200); await shot(p, `c-mkey-${role}`)
  R(role, 'M key toggles Mine', 'info', `url=${new URL(p.url()).search} taskShown=${(await body(p)).includes(N('task one'))}`)
  if (hasMine) { const pr = await mine.getAttribute('aria-pressed'); if (pr === 'true') await p.keyboard.press('m') }
  const avatar = p.locator('button[aria-label^="Owner:"], button[aria-label="No owner, assign"]').first()
  R(role, 'Assign avatar on a card', (await avatar.count()) ? 'pass' : 'fail', (await avatar.count()) ? await avatar.getAttribute('aria-label') : 'none found')
  if (role === 'admin') {
    await p.waitForTimeout(500)
    const n = await p.evaluate(() => document.querySelectorAll('main').length)
    R(role, 'Load strip shows numbers', /\d+ ?\/ ?\d+/.test(strip) ? 'pass' : 'fail', strip)
  } else if (role === 'member1') R(role, 'Load strip: own numbers, no teammate numbers', /18 ?\/ ?10/.test(strip) && !/2 ?\/ ?10/.test(strip) ? 'pass' : 'fail', strip + ' (teammate Role Member Two owns task two, 2 pts)')
  if (role !== 'guest' && (await avatar.count())) {
    await avatar.click(); await p.waitForTimeout(1200); await shot(p, `c-picker-${role}`)
    const opts = await p.evaluate(() => [...document.querySelectorAll('[role=option]')].map((o) => o.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)))
    R(role, 'Clicking the avatar opens the assign picker', opts.length ? 'pass' : 'fail', opts.length ? opts.join(' | ') : 'nothing opened after click, no console error')
    if (role === 'member1') {
      const words = opts.filter((o) => /\b(Free|Near capacity|Over)\b/.test(o)).length
      const nums = opts.filter((o) => /\d+ ?(pts|points|h)\b/.test(o)).length
      R(role, 'Teammates shown as words (Free, Near capacity, Over)', !opts.length ? 'not tested' : words > 0 ? 'pass' : 'fail', `word rows=${words} number rows=${nums}`)
      const target = p.locator('[role=option]').filter({ hasText: /Role Admin/ }).first()
      if (await target.count()) {
        await target.click(); await p.waitForTimeout(1500)
        const t = await api(p, 'GET', `${S.B}/tasks/${S.tid}`)
        R(role, 'Member re-assigns a task', (t.j.assignee_ids || []).length && !(t.j.assignee_ids || []).includes(S.m1) ? 'pass' : 'fail', `assignees=${JSON.stringify(t.j.assignee_ids)} status=${t.s}`)
        await api(p, 'PATCH', `${S.B}/tasks/${S.tid}`, { assignee_ids: [S.m1], expected_version: t.j.version }).catch(() => {})
      } else R(role, 'Member re-assigns a task', 'not tested', 'no option Role Admin')
    } else await p.keyboard.press('Escape')
  } else if (role === 'guest') R(role, 'Guest cannot assign', (await avatar.count()) ? 'fail' : 'pass', 'no avatar control')
})
