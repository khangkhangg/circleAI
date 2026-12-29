// Read-only. Fix checks for UF12, UF13 on /workload.
const { test, signInAs } = require('./helpers')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('fix', async ({ browser }) => {
  test.setTimeout(500_000)
  for (const [w, panel] of [[390, false], [1024, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, storageState: { cookies: [], origins: [] } })
    const p = await ctx.newPage(); await signInAs(p, 'owner')
    await p.goto(BASE + '/workload')
    await p.waitForFunction(() => !/Loading/.test(document.body.innerText) && document.querySelector('ul[aria-label="Team load"]'), null, { timeout: 60000 })
    if (panel) { await p.locator('button[data-member]').first().click(); await p.waitForTimeout(2500) }
    log('ROW' + w, await p.evaluate(() => { const li = document.querySelector('ul[aria-label="Team load"] > li'); return { h: Math.round(li.getBoundingClientRect().height), y: Math.round(li.getBoundingClientRect().y), kids: [...li.children].map(c => c.tagName + ':' + Math.round(c.getBoundingClientRect().height) + ':' + getComputedStyle(c).display), pad: getComputedStyle(li).paddingTop, w: li.getBoundingClientRect().width } }))
    await p.screenshot({ path: require('path').join(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10', 'fix-q-' + w + '.png') })
    await ctx.close()
  }

})
test('fix2', async ({ browser }) => {
  test.setTimeout(500_000)
  const OUT = require('path').join(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  for (const path of process.env.VW ? [] : ['/settings/features', '/settings/members']) {
    await p.goto(BASE + path); await p.waitForTimeout(4000)
    log('UM14 ' + path, await p.evaluate(() => [...document.querySelectorAll('a,button,[role=button]')].map(e => { const b = e.getBoundingClientRect(); return { l: (e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 26), w: Math.round(b.width), h: Math.round(b.height) } }).filter(x => x.w > 0 && (x.w < 44 || x.h < 44)).slice(0, 12)))
  }
  await ctx.close()
  const c2 = await browser.newContext({ viewport: { width: Number(process.env.VW || 1440), height: 900 }, storageState: { cookies: [], origins: [] } })
  const q = await c2.newPage(); await signInAs(q, 'owner')
  const api = (u) => q.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json(), u)
  const ws = (await api('/api/v1/workspaces')).find(w => w.name === 'Harbor & Finch').id
  const P = await api(`/api/v1/workspaces/${ws}/projects?limit=200`); const arr = P.items || P.projects || P
  const hp = arr.find(x => x.name === 'PW sim Hotel PMS')
  await q.goto(`${BASE}/projects/${hp.id}/work?view=list`); await q.waitForTimeout(5000)
  await q.getByText('PW sim Create a booking', { exact: true }).first().click(); await q.waitForTimeout(3000)
  log('UG15', await q.evaluate(() => { const l = document.querySelector('.work-list'); const f = [...document.querySelectorAll('.work-list [class*=grid-cols]')].slice(0, 3).map(e => { const b = e.getBoundingClientRect(); return { w: Math.round(b.width), cells: [...e.children].map(c => { const r = c.getBoundingClientRect(); return (c.innerText || '').trim().slice(0, 14) + '@' + Math.round(r.width) + ':' + (c.scrollWidth > c.clientWidth + 1 ? 'CLIP' : 'ok') }) } }); return { listW: l && Math.round(l.getBoundingClientRect().width), f } }))
  await q.screenshot({ path: require('path').join(OUT, 'fix-q-ug15.png') })
  await q.keyboard.press('Escape'); await q.waitForTimeout(600)
  await q.getByText('PW sim Reservations', { exact: true }).first().click(); await q.waitForTimeout(3500)
  log('UG14', await q.evaluate(() => [...document.querySelectorAll('h2,h3')].map(h => h.textContent.trim().slice(0, 20) + '@' + Math.round(h.getBoundingClientRect().y))))
  await q.screenshot({ path: require('path').join(OUT, 'fix-q-ug14.png') })
  await c2.close()
})
