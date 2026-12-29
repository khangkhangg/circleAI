// Read-only except one doc named PW test 2026-12-26, deleted at the end. Build f703ff4.
const { test, signInAs } = require('./helpers')
const path = require('path')
const fs = require('fs')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw11')
fs.mkdirSync(OUT, { recursive: true })
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })

test('pw11', async ({ browser }) => {
  test.setTimeout(500_000)
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await signInAs(p, 'owner')
  const api = (m, u, b) => p.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json() } catch {} return { s: r.status, j } }, [m, u, b])
  const idle = async () => { await p.waitForFunction(() => !document.querySelector('[class*="animate-pulse"],[aria-busy=true]') && !/Loading/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1500) }
  const go = async (u) => { await p.goto(BASE + u, { waitUntil: 'load', timeout: 120000 }).catch(() => {}); await idle() }
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') })
  const wss = (await api('GET', '/api/v1/workspaces')).j
  const wsList = wss.items || wss
  const ws1 = wsList[0].id
  const hf = wsList.find(w => w.name === 'Harbor & Finch') || wsList[0]
  const P = (await api('GET', `/api/v1/workspaces/${hf.id}/projects?limit=200`)).j
  const hp = (P.items || P.projects || P).find(x => x.name === 'PW sim Hotel PMS')
  log('HP', { ws1, hf: hf.id, hp: hp && hp.id })

  // 1 projects list at 390
  await go('/projects')
  await p.waitForSelector('[data-project-row]',{timeout:60000}).catch(()=>{})
  await p.waitForTimeout(1500)
  await shot('projects-390')
  log('P1_projects390', await p.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-project-row]')].slice(0, 4).map(r => { const b = r.getBoundingClientRect(); return { y: b.y, h: b.height } })
    const hdr = [...document.querySelectorAll('[role=columnheader],thead')].filter(e => e.getBoundingClientRect().height > 0).length
    return { rows, visibleHeaders: hdr, sw: document.documentElement.scrollWidth }
  }))

  // 6 work list at 390
  if (hp) {
    await go(`/projects/${hp.id}/work?view=list`)
    await shot('worklist-390')
    log('P6_worklist390', await p.evaluate(() => {
      const rows = [...document.querySelectorAll('[role=row][data-task-id]')].slice(0, 3).map(r => { const b = r.getBoundingClientRect(); return { y: b.y, h: b.height } })
      const f = [...document.querySelectorAll('button')].filter(b => /^Filters/.test((b.getAttribute('aria-label') || b.innerText || '').trim()) && b.getBoundingClientRect().width > 0).map(b => { const r = b.getBoundingClientRect(); return { y: r.y, w: r.width, h: r.height } })
      return { rows, filters: f }
    }))
  }

  // 3 + 4 doc title and template picker at 390
  const long100 = ('PW test 2026-12-26 ' + 'long document title that must wrap onto lines '.repeat(3)).slice(0, 100)
  const d = await api('POST', `/api/v1/workspaces/${ws1}/pages`, { title: long100 })
  const id = d.j && d.j.id
  log('DOC', { s: d.s, id, len: long100.length })
  if (id) {
    await go(`/docs/${id}`)
    await p.waitForTimeout(3000)
    await shot('doc-title-100-390')
    log('P3_title', await p.evaluate((t) => {
      const els = [...document.querySelectorAll('h1,textarea,input,[contenteditable=true]')].filter(e => (e.value || e.textContent || '').includes(t.slice(0, 30)))
      return els.map(e => { const cs = getComputedStyle(e); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2; const r = e.getBoundingClientRect(); const full = (e.value || e.textContent).length; return { tag: e.tagName, fs: cs.fontSize, lh: cs.lineHeight, h: Math.round(r.height), lines: Math.round((e.scrollHeight || r.height) / lh), len: full, pageOverflowX: document.documentElement.scrollWidth > innerWidth, clipped: e.scrollWidth > e.clientWidth + 1 } })
    }, long100))
    await p.getByRole('button', { name: /More templates/ }).first().click().catch(() => {})
    await p.waitForTimeout(1200)
    await shot('template-picker-390')
    log('P4_picker', await p.locator('[role=dialog]').first().boundingBox().catch(() => null))
    await p.keyboard.press('Escape')
    await api('DELETE', `/api/v1/workspaces/${ws1}/pages/${id}`)
  }

  // 7 work list at 1440 with peek open
  await p.setViewportSize({ width: 1440, height: 900 })
  if (hp) {
    await go(`/projects/${hp.id}/work?view=list`)
    const feat = p.getByText('PW sim Reservations', { exact: true }).first()
    log('P7_feature_row', await feat.count())
    const probe = () => p.evaluate(() => {
      const list = document.querySelector('[role=table]') || document.querySelector('main')
      const lr = list.getBoundingClientRect()
      const rows = [...document.querySelectorAll('[role=row]')].filter(r => r.getBoundingClientRect().width > 0)
      const btns = [...document.querySelectorAll('main button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && /^\+$|^Add/.test((b.getAttribute('aria-label') || b.innerText || '').trim()) }).slice(0, 12).map(b => { const r = b.getBoundingClientRect(); return { n: (b.getAttribute('aria-label') || b.innerText).trim().slice(0, 24), right: Math.round(r.right), y: Math.round(r.y) } })
      const names = [...document.querySelectorAll('[role=row]')].slice(0, 40).filter(r => /PW sim Reservations/.test(r.innerText)).map(r => { const s = [...r.querySelectorAll('span,div,a')].find(e => e.children.length === 0 && /PW sim Reservations/.test(e.textContent)); const b = s && s.getBoundingClientRect(); return b && { w: Math.round(b.width), trunc: s.scrollWidth > s.clientWidth + 1, text: s.textContent.slice(0, 30) } })
      const aside = [...document.querySelectorAll('[role=dialog],aside')].map(a => a.getBoundingClientRect()).filter(r => r.width > 300 && r.width < 700).map(r => ({ left: Math.round(r.left), w: Math.round(r.width) }))
      return { listRight: Math.round(lr.right), listLeft: Math.round(lr.left), btns, names, aside, nrows: rows.length, sw: document.documentElement.scrollWidth }
    })
    log('P7_nopeek', await probe())
    await shot('worklist-1440-nopeek')
    await p.getByText('PW sim Create a booking', { exact: true }).first().click().catch(() => {})
    await p.waitForTimeout(3000)
    await idle()
    await shot('worklist-1440-peek')
    log('P7_peek', await probe())
  }

  // 8 workload 1024 with member panel
  await p.setViewportSize({ width: 1024, height: 800 })
  await go('/workload')
  await p.waitForSelector('ul[aria-label="Team load"] li',{timeout:60000}).catch(()=>{})
  await p.waitForTimeout(1500)
  const geo = () => p.evaluate(() => {
    const ul = document.querySelector('ul[aria-label="Team load"]')
    const lis = ul ? [...ul.children].map(r => r.getBoundingClientRect()) : []
    const wraps = ul ? [...ul.querySelectorAll('li span')].filter(s => s.scrollHeight > s.clientHeight + 2 || s.getBoundingClientRect().height > 28).map(s => s.textContent.trim().slice(0, 30)).slice(0, 3) : []
    return { n: lis.length, h: lis.slice(0, 6).map(r => Math.round(r.height)), w: lis[0] && Math.round(lis[0].width), ulW: ul && Math.round(ul.getBoundingClientRect().width), tallSpans: wraps, sw: document.documentElement.scrollWidth }
  })
  log('P8_nopanel', await geo())
  await shot('workload-1024-nopanel')
  await p.locator('button[data-member]').first().click().catch(() => {})
  await p.waitForTimeout(2500)
  await shot('workload-1024-panel')
  log('P8_panel', await geo())
  await ctx.close()
})
