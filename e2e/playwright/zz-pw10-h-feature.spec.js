// Read-only. UH04 on a typed key result, UG15 toolbar and names with peek, UG14 feature panel.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('peeks2', async ({ browser }) => {
  test.setTimeout(500_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (u) => p.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json(), u)
  const ws = (await api('/api/v1/workspaces')).find(w => w.name === 'Harbor & Finch').id
  const wait = (n) => p.waitForTimeout(n)
  const idle = async () => { await p.waitForFunction(() => !document.querySelector('[class*=animate-pulse], [aria-busy=true]') && !/Loading/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {}); await wait(1500) }
  const panelInfo = () => p.evaluate(() => {
    let d = document.elementFromPoint(1200, 300); while (d && d.getBoundingClientRect().width < 380) d = d.parentElement; while (d && d.parentElement && d.parentElement.getBoundingClientRect().width < 700) d = d.parentElement
    const b = d.getBoundingClientRect()
    const sc = [...d.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map(e => ({ top: e.scrollTop, sh: e.scrollHeight, ch: e.clientHeight }))
    const fixed = [...d.querySelectorAll('*')].filter(e => ['sticky', 'fixed'].includes(getComputedStyle(e).position)).map(e => { const r = e.getBoundingClientRect(); return { txt: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 40), y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width), pos: getComputedStyle(e).position } })
    const ta = [...d.querySelectorAll('textarea, input, [contenteditable=true]')].map(e => { const r = e.getBoundingClientRect(); return { t: e.tagName, ph: (e.placeholder || e.getAttribute('aria-label') || '').slice(0, 30), y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width) } })
    const sel = [...d.querySelectorAll('select, [role=combobox], button[aria-haspopup]')].map(e => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 20))
    const heads = [...d.querySelectorAll('h1,h2,h3,h4,[class*=uppercase],[class*=font-medium]')].map(h => h.textContent.trim().replace(/\s+/g, ' ').slice(0, 28) + '@' + Math.round(h.getBoundingClientRect().y)).slice(0, 18)
    return { y: Math.round(b.y), h: Math.round(b.height), w: Math.round(b.width), sc, fixed: fixed.slice(0, 6), inputs: ta.slice(0, 8), sel, heads, text: d.innerText.replace(/\s+/g, ' ').slice(0, 700) }
  })
  // UG15 / UG14
  const P = await api(`/api/v1/workspaces/${ws}/projects?limit=200`); const arr = P.items || P.projects || P
  const hp = arr.find(x => x.name === 'PW sim Hotel PMS')
  await p.goto(`${BASE}/projects/${hp.id}/work?view=list`); await idle()
  const feat = p.getByText('PW sim Reservations', { exact: true }).first()
  log('FEATURE_row', await feat.count())
  await feat.click(); await wait(3000); await idle()
  await p.screenshot({ path: path.join(OUT, 'ug14-feature-panel-1440.png') })
  log('UG14_feature', await panelInfo())
  await p.evaluate(() => { let d = document.elementFromPoint(1200, 300); while (d && !(d.scrollHeight > d.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(d).overflowY))) d = d.parentElement; if (d) d.scrollTop = 9999 }); await wait(800)
  await p.screenshot({ path: path.join(OUT, 'ug14-feature-panel-scrolled.png') })
  await p.keyboard.press('Escape'); await wait(800)
  await p.getByText('PW sim Create a booking', { exact: true }).first().click(); await wait(3000); await idle()
  log('UG14_task', await panelInfo())
  await p.evaluate(() => { let d = document.elementFromPoint(1200, 300); while (d && !(d.scrollHeight > d.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(d).overflowY))) d = d.parentElement; if (d) d.scrollTop = 9999 }); await wait(800)
  await p.screenshot({ path: path.join(OUT, 'ug14-task-peek-scrolled.png') })
  await ctx.close()
})
