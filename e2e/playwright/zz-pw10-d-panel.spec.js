// UF02: own project + tasks named PW test 2026-12-26, archived/deleted at the end.
const { test, signInAs } = require('./helpers')
const path = require('path')
const BASE = process.env.PW_BASE || 'http://localhost:5275'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw10')
const log = (k, v) => console.log('M', k, typeof v === 'string' ? v : JSON.stringify(v))
test.use({ storageState: { cookies: [], origins: [] } })
test('uf14', async ({ browser }) => {
  test.setTimeout(400_000)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage(); await signInAs(p, 'owner')
  const api = (m, u, b) => p.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {} return { s: r.status, j, t: t.slice(0, 200) } }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).j.find(w => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`
  const me = (await api('GET', '/api/v1/auth/me')).j
  const pr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: 'PW test 2026-12-26 uf14', key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-26', access: 'workspace', guests: false, ai: 'off' })
  const pid = pr.j.id, tasks = []
  try {
    const st = (await api('GET', `${B}/projects/${pid}/statuses`)).j; const stid = (st.items || st)[0].id
    const mk = async (title, due, est) => { const r = await api('POST', `${B}/tasks`, { project_id: pid, status_id: stid, title: 'PW test 2026-12-26 ' + title, assignee_ids: [me.id], due_at: due + 'T12:00:00Z', estimate: est }); if (r.j && r.j.id) tasks.push(r.j.id); return r.s }
        await mk('a very long task title that cannot fit on one line of the member panel so it must wrap to two lines', '2026-12-01', 3)
    await mk('second long title for the week that is also well past forty characters in length', '2026-12-27', 2)
    await mk('third long title for next week with many words so the clamp can be seen working', '2027-01-04', 5)
    const open = async (w, h, tag) => {
      await p.setViewportSize({ width: w, height: h })
      await p.goto(`${BASE}/workload?project=${pid}`)
      await p.waitForFunction(() => document.querySelector('button[data-member]'), null, { timeout: 60000 }).catch(() => {})
      await p.waitForTimeout(1500)
      await p.locator('button[data-member]').first().click()
      await p.waitForFunction(() => { const d = document.querySelector('[role=dialog], [class*="w-panel"], aside'); return d && !d.querySelector('[class*=animate-pulse], [class*=skeleton]') && d.innerText.length > 80 }, null, { timeout: 60000 }).catch(() => {})
      await p.waitForTimeout(1500)
      await p.screenshot({ path: path.join(OUT, `uf14-panel-${tag}.png`) })
      log('PANEL ' + tag, await p.evaluate(() => {
        const d = document.querySelector('[role=dialog], [class*="w-panel"], aside'); if (!d) return { none: true }
        const lh = (e) => parseFloat(getComputedStyle(e).lineHeight) || 16
        const titles = [...d.querySelectorAll('[class*=line-clamp]')].map(e => ({ t: e.textContent.trim().slice(0, 30), cls: e.className.match(/line-clamp-\d/)?.[0], lines: Math.round(e.getBoundingClientRect().height / lh(e)) }))
        const ins = [...d.querySelectorAll('input')].map(i => ({ type: i.type, bw: getComputedStyle(i).borderTopWidth, bc: getComputedStyle(i).borderTopColor }))
        const moves = [...d.querySelectorAll('button')].filter(x => /Move to/.test(x.innerText)).map(x => ({ t: x.innerText.trim().slice(0, 25), op: getComputedStyle(x).opacity }))
        return { w: Math.round(d.getBoundingClientRect().width), titles, nIn: ins.length, ins: ins.slice(0, 4), nMove: moves.length, moves: moves.slice(0, 4), heads: [...d.querySelectorAll('h2,h3,h4,[class*=uppercase]')].map(h => h.textContent.trim().slice(0, 30)).slice(0, 8), dates: (d.innerText.match(/\b20\d\d-\d\d-\d\d\b|\b\d{1,2} [A-Z][a-z]{2}\b/g) || []).slice(0, 10), text: d.innerText.replace(/\s+/g, ' ').slice(0, 500) }
      }))
    }
    await open(1440, 900, '1440'); await open(1024, 800, '1024'); await open(390, 844, '390')
    await p.setViewportSize({ width: 1440, height: 900 })
    await p.goto(`${BASE}/workload?project=${pid}`); await p.waitForTimeout(3000)
    await p.locator('button[data-member]').first().click(); await p.waitForTimeout(5000)
    const act = p.getByRole('button', { name: /^Actions for / }).first()
    if (await act.count()) { await act.click().catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: path.join(OUT, 'uf15-row-menu.png') }); log('UF15_menu', await p.getByRole('menuitem').allInnerTexts().catch(() => [])); await p.keyboard.press('Escape') } else log('UF15_menu', 'no Actions button')
  } finally {
    for (const id of tasks) await api('DELETE', `${B}/tasks/${id}`).catch(() => {})
    const d = await api('PATCH', `${AI}/projects/${pid}/archive`, {})
    log('CLEANUP', { tasks: tasks.length, archive: d.s })
  }
  await ctx.close()
})
