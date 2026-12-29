// UX test M, 2026-12-25: what a role sees in the shell panels. Run: sh e2e/playwright/run.sh role member1 zz-uxM-roles
const fs = require('fs'), path = require('path')
const { test, signIn, go } = require('./helpers')
const DAY = '2026-12-25'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/' + DAY + '-uxM')
const I = JSON.parse(fs.readFileSync(path.join(require('os').tmpdir(), 'circleai-pw', 'uxM-ids.json'), 'utf8'))
const CH = '01a2848c-9a02-7df1-9b36-2d8d6293b093'
const TAG = process.env.UXM_ROLE || 'role'
test.use({ storageState: { cookies: [], origins: [] } })

test('roles', async ({ page }) => {
  test.setTimeout(900000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  const res = {}
  const save = () => fs.writeFileSync(path.join(OUT, `pw-roles-${TAG}.json`), JSON.stringify(res, null, 1))
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page); res.landing = new URL(page.url()).pathname + new URL(page.url()).search
  await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, `pw-role-${TAG}-landing-1440.png`) })
  const api = (u) => page.evaluate(async (u) => { const r = await fetch(u, { credentials: 'same-origin' }); return r.status }, u)
  const ws = await page.evaluate(async () => { const r = await fetch('/api/v1/workspaces', { credentials: 'same-origin' }); const j = r.ok ? await r.json() : []; return j[0] && j.find((w) => w.name === 'Harbor & Finch')?.id })
  res.ws = !!ws
  if (ws) {
    res.api = {}
    for (const [k, u] of [['members', `/api/v1/workspaces/${ws}/members?limit=5`], ['objectives', `/ai/workspaces/${ws}/objectives?period=${I.period}`], ['kr', `/ai/workspaces/${ws}/key-results/${I.k1}`], ['inbox', `/ai/workspaces/${ws}/inbox`], ['channel', `/api/v1/channels/${CH}`]]) res.api[k] = await api(u)
  }
  res.facts = await page.evaluate(async ([ws, period, k1]) => {
    const me = await (await fetch('/api/v1/auth/me', { credentials: 'same-origin' })).json().catch(() => ({}))
    const uid = (me.user || me).id
    const out = { meIsKrOwner: uid === '01a28287-5321-795e-b3d8-2139cd0769f5' }
    const m = await fetch(`/api/v1/workspaces/${ws}/members?limit=50`, { credentials: 'same-origin' }); out.membersStatus = m.status
    if (m.ok) { const j = await m.json(); const a = j.items || j; out.membersCount = a.length; out.membersFields = Object.keys(a[0] || {}).filter((k) => /email|name|role/.test(k)) }
    const o = await fetch(`/ai/workspaces/${ws}/objectives?period=${period}`, { credentials: 'same-origin' })
    if (o.ok) { const j = await o.json(); const k = j.objectives.flatMap((x) => x.key_results).find((x) => x.id === k1); out.k1 = k && { can_type: k.can_type, owner: k.owner && k.owner.name } }
    return out
  }, [ws, I.period, I.k1]).catch((e) => ({ err: String(e).slice(0, 100) }))
  const probe = (labels) => page.evaluate((labels) => { const o = {}; for (const l of labels) o[l] = [...document.querySelectorAll('button,a,[role=tab],[role=menuitem]')].filter((b) => (b.getAttribute('aria-label') || b.textContent).trim().startsWith(l) && b.getBoundingClientRect().width > 0).length; o.h1 = document.querySelector('h1')?.textContent.trim().slice(0, 30); o.url = location.pathname + location.search; o.title = document.title.slice(0, 40); return o }, labels)
  for (const [k, u, labels] of [
    ['inbox', '/inbox', ['To decide', 'Assigned', 'Mentions', 'Tickets', 'Applied by AI', 'Accept', 'Decline']],
    ['members', '/settings/members', ['Manage', 'Generate link', 'Send email', 'Add team', 'Open profile']],
    ['general', '/settings/general', ['Save', 'Delete', 'Leave workspace']],
    ['objective', `/objectives?period=${I.period}&objective=${I.obj}`, ['Close panel', 'More', 'Add a key result', 'Link', 'Comment']],
    ['kr', `/objectives?period=${I.period}&result=${I.k1}`, ['Close panel', 'More', 'Add a check-in', 'Owner', 'Due date', 'Target']],
    ['chat', `/chat/${CH}`, ['Reply in thread', 'More actions']],
  ]) {
    try {
      await go(page, u); await page.waitForTimeout(2800)
      await page.screenshot({ path: path.join(OUT, `pw-role-${TAG}-${k}-1440.png`) })
      res[k] = await probe(labels)
      if (k === 'objective' || k === 'kr') {
        const more = page.getByRole('button', { name: 'More', exact: true }).first()
        if (await more.count()) { await more.click(); await page.waitForTimeout(400); res[k].menu = await page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((i) => i.textContent.trim())); await page.keyboard.press('Escape') }
        const t = page.locator('h2').filter({ hasText: /UX test/ }).first()
        if (await t.count()) { await t.click(); await page.waitForTimeout(300); res[k].titleEditable = await page.evaluate(() => document.activeElement.tagName); await page.keyboard.press('Escape') }
      }
    } catch (e) { res[k] = { error: String(e.message).slice(0, 160) } }
    save()
  }
  try {
    await go(page, '/tasks'); await page.waitForTimeout(2800)
    const b = page.getByRole('button', { name: /Ask for help/ }).first()
    res.helpButton = await b.count()
    if (res.helpButton) {
      await b.click(); await page.waitForTimeout(900)
      await page.screenshot({ path: path.join(OUT, `pw-role-${TAG}-help-dialog-1440.png`) })
      res.help = await page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog]')].pop(); if (!d) return null; const r = d.getBoundingClientRect(); const u = (a) => [...new Set(a)].sort(); const tx = [...d.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())); return { rect: [r.x, r.y, r.width, r.height].map(Math.round), label: d.getAttribute('aria-label'), sizes: u(tx.map((e) => getComputedStyle(e).fontSize)), weights: u(tx.map((e) => getComputedStyle(e).fontWeight)), focus: document.activeElement.tagName + ':' + (document.activeElement.getAttribute('aria-label') || '').slice(0, 20), btns: [...d.querySelectorAll('button,input,textarea,[role=combobox]')].map((x) => [(x.getAttribute('aria-label') || x.textContent || x.placeholder).trim().slice(0, 20), Math.round(x.getBoundingClientRect().width), Math.round(x.getBoundingClientRect().height)]), overflowY: d.scrollHeight - d.clientHeight } })
      await page.keyboard.press('Escape'); await page.waitForTimeout(700)
      res.helpEsc = await page.evaluate(() => ({ open: !!document.querySelector('[role=dialog]'), focus: document.activeElement.tagName + ':' + (document.activeElement.textContent || '').trim().slice(0, 20) }))
    }
  } catch (e) { res.help = { error: String(e.message).slice(0, 160) } }
  save()
})
