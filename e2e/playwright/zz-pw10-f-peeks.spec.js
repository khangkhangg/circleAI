// Read-only. UH04 (KR panel), UG15 (work list with peek), roadmap exploration for UG14.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('peeks', async ({ browser }) => {
  test.setTimeout(500_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (u) => p.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json(), u)
  const ws = (await api('/api/v1/workspaces')).find(w => w.name === 'Harbor & Finch').id
  const AI = `/ai/workspaces/${ws}`
  const wait = (n) => p.waitForTimeout(n)
  const idle = async () => { await p.waitForFunction(() => !document.querySelector('[class*=animate-pulse], [aria-busy=true]') && !/Loading/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {}); await wait(1500) }
  // UH04
  await p.goto(BASE + '/objectives'); await idle()
  await p.getByRole('button', { name: 'Tasks done in a milestone', exact: true }).first().click(); await wait(3000); await idle()
  await p.screenshot({ path: path.join(OUT, 'uh04-kr-panel-1440.png') })
  log('UH04', await p.evaluate(() => {
    let d = document.elementFromPoint(1200, 300); while (d && d.getBoundingClientRect().width < 380) d = d.parentElement; while (d && d.parentElement && d.parentElement.getBoundingClientRect().width < 700) d = d.parentElement; if (!d) return { none: true }
    const b = d.getBoundingClientRect()
    const scrollers = [...d.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map(e => ({ cls: String(e.className).slice(0, 50), top: e.scrollTop, sh: e.scrollHeight, ch: e.clientHeight }))
    const h = d.querySelector('h1,h2,h3,[contenteditable],input'); const hb = h && h.getBoundingClientRect()
    const ta = d.querySelector('textarea, [contenteditable=true]'); const tb = ta && ta.getBoundingClientRect()
    const pill = [...d.querySelectorAll('*')].filter(e => getComputedStyle(e).position === 'sticky' || getComputedStyle(e).position === 'fixed' || getComputedStyle(e).position === 'absolute').map(e => { const r = e.getBoundingClientRect(); return { tag: e.tagName, txt: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 30), y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width), pos: getComputedStyle(e).position } }).slice(0, 8)
    return { panel: { y: Math.round(b.y), h: Math.round(b.height), w: Math.round(b.width), bottom: Math.round(b.bottom) }, scrollers, headY: hb && Math.round(hb.y), headTxt: h && (h.value || h.textContent || '').slice(0, 30), composer: tb && { y: Math.round(tb.y), h: Math.round(tb.height) }, pinned: pill, text: d.innerText.replace(/\s+/g, ' ').slice(0, 400) }
  }))
  await p.evaluate(() => { let d = document.elementFromPoint(1200, 300); while (d && !(d.scrollHeight > d.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(d).overflowY))) d = d.parentElement; if (d) d.scrollTop = 9999 }); await wait(800)
  await p.screenshot({ path: path.join(OUT, 'uh04-kr-panel-scrolled.png') })
  await p.keyboard.press('Escape'); await wait(800)
  // UG15 work list with peek
  const P = await api(`/api/v1/workspaces/${ws}/projects?limit=200`)
  const arr = P.items || P.projects || P
  const hp = arr.find(x => x.name === 'PW sim Hotel PMS') || arr.find(x => /^PW sim/.test(x.name))
  log('PROJECT', hp && hp.name)
  await p.goto(`${BASE}/projects/${hp.id}/work?view=list`); await idle()
  await p.screenshot({ path: path.join(OUT, 'ug15-work-list-nopeek.png') })
  const row = p.getByText('PW sim Create a booking', { exact: true }).first()
  await row.click(); await wait(3500); await idle()
  await p.screenshot({ path: path.join(OUT, 'ug15-work-list-peek-1440.png') })
  log('UG15', await p.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
    const main = document.querySelector('main'); const lis = [...document.querySelectorAll('main [role=row], main li, main [data-task-row], main [data-testid*=row]')].slice(0, 3).map(r)
    const tb = [...document.querySelectorAll('main button, main [role=tab]')].filter(e => e.getBoundingClientRect().top < 200 && e.getBoundingClientRect().width > 0).map(e => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 14) + '@' + Math.round(e.getBoundingClientRect().x) + ',' + Math.round(e.getBoundingClientRect().y) + ',' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))
    const lists = [...document.querySelectorAll('main *')].filter(e => (e.getAttribute('role') === 'table' || e.getAttribute('role') === 'grid' || e.tagName === 'TABLE' || e.tagName === 'UL') && e.getBoundingClientRect().width > 300).map(r).slice(0, 3)
    return { main: main && r(main), rows: lis, lists, toolbar: tb.slice(0, 16), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }
  }))
  await p.keyboard.press('Escape'); await wait(800)
  // roadmap for features
  await p.goto(`${BASE}/projects/${hp.id}/roadmap`); await idle()
  await p.screenshot({ path: path.join(OUT, 'explore-roadmap.png') })
  log('ROADMAP', await p.evaluate(() => [...document.querySelectorAll('main button, main a')].map(e => (e.getAttribute('aria-label') || e.innerText).trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean).slice(0, 40)))
  await ctx.close()
})
