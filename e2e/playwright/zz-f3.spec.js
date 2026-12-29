const { test, go, shared } = require('./helpers')
const fs = require('fs')
const log = (k, v) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/f3.txt', `## ${k}\n${typeof v === 'string' ? v : JSON.stringify(v)}\n`)
const find = (page) => page.evaluate(async (ws) => {
  const j = await (await fetch(`/api/v1/workspaces/${ws}/projects?limit=100`, { credentials: 'include' })).json()
  return j.items.find((x) => /Meridian/.test(x.name)).id
}, shared().canvas.workspace)
test('home heading gaps', async ({ page }) => {
  test.setTimeout(300000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/projects'); await page.waitForTimeout(3000)
  const id = await find(page)
  await page.goto(`/projects/${id}/home`, { waitUntil: 'commit' }).catch(() => {})
  await page.waitForTimeout(20000)
  log('home gaps', await page.evaluate(() => {
    const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top * 10) / 10, Math.round(b.bottom * 10) / 10] }
    const D = (e) => { const c = getComputedStyle(e); return { tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 110), top: R(e)[0], bottom: R(e)[1], mt: c.marginTop, mb: c.marginBottom, pt: c.paddingTop, pb: c.paddingBottom, gap: c.rowGap, disp: c.display } }
    const h = [...document.querySelectorAll('h2,h3')].find((e) => /Objectives/.test(e.textContent))
    if (!h) return 'no heading'
    const chain = []; for (let e = h; e && e.tagName !== 'BODY'; e = e.parentElement) { chain.push(D(e)); if (e.tagName === 'MAIN') break }
    const sec = h.closest('section')
    const prev = sec?.previousElementSibling
    const row = sec && [...sec.querySelectorAll('[role=row],li,div')].find((e) => e !== h && !e.contains(h) && !h.parentElement.contains(e) && e.getBoundingClientRect().height >= 30 && e.getBoundingClientRect().top > h.getBoundingClientRect().bottom - 1)
    return { chain, prevSection: prev && D(prev), section: sec && D(sec), firstRow: row && D(row), parentOfSections: sec && D(sec.parentElement), prevLastChild: prev && prev.lastElementChild && D(prev.lastElementChild) }
  }))
  await page.goto(`/projects/${id}/roadmap`, { waitUntil: 'commit' }).catch(() => {})
  const api = []
  page.on('response', async (r) => { if (/\/api\/v1\//.test(r.url()) && r.request().method() === 'GET') { try { api.push({ url: r.url().replace(/^.*\/api\/v1/, ''), j: await r.json() }) } catch {} } })
  await page.reload({ waitUntil: 'commit' }).catch(() => {})
  await page.waitForTimeout(25000)
  log('roadmap rows M3', await page.evaluate(() => {
    const m = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^M3 Booking flow/.test(e.textContent.trim()))
    const out = { milestoneNodes: m.length, rows: [] }
    const seen = new Set()
    for (const e of [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /Verify test feature|M3/.test(e.textContent))) {
      const r = e.getBoundingClientRect()
      out.rows.push({ text: e.textContent.trim().slice(0, 80), x: Math.round(r.x), y: Math.round(r.y), cls: String(e.className).slice(0, 80), parent: String(e.parentElement.className).slice(0, 80), ptag: e.parentElement.tagName.toLowerCase(), row: String(e.closest('[role=row],li,[data-row],div[class*=row]')?.className || '').slice(0, 80) })
    }
    return out
  }))
  const hits = []
  const walk = (o, u) => { if (Array.isArray(o)) o.forEach((x) => walk(x, u)); else if (o && typeof o === 'object') { if (/Verify test feature 3/.test(o.title || o.name || '')) hits.push({ u, id: o.id, title: o.title || o.name, kind: o.kind || o.type, parent: o.parent_id || o.parent_task_id || o.feature_id, ms: o.milestone_id, ver: o.version }); Object.values(o).forEach((x) => walk(x, u)) } }
  api.forEach((a) => walk(a.j, a.url))
  log('api hits', hits)
  log('api urls', api.map((a) => a.url.slice(0, 90)))
  const ms = []; const w2 = (o) => { if (Array.isArray(o)) o.forEach(w2); else if (o && typeof o === 'object') { if (/M3 Booking/.test(o.name || o.title || '')) ms.push({ id: o.id, name: o.name || o.title }); Object.values(o).forEach(w2) } }
  api.forEach((a) => w2(a.j)); log('M3 objs', ms)
  const m3 = ms[0]?.id
  if (m3) { const all = []; const w3 = (o) => { if (Array.isArray(o)) o.forEach(w3); else if (o && typeof o === 'object') { if ((o.milestone_id === m3) && o.id) all.push({ id: o.id, title: o.title || o.name, kind: o.kind || o.type, parent: o.parent_id || o.parent_task_id || o.feature_id }); Object.values(o).forEach(w3) } }; api.forEach((a) => w3(a.j)); const u = new Map(all.map((x) => [x.id, x])); log('under M3', [...u.values()]) }
})
