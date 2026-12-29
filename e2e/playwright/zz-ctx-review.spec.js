// Read-only review of Context, Decisions and Note screens. Own data is named "UX test 2026-12-26 ctx" and removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)

const BASE = 'http://localhost:5275'
const P = '01a27d96-efa7-77c6-ac49-232ec9338b76'
const NOTE = '83349172-f665-4719-a70a-953633339b00'
const N = (s) => `UX test 2026-12-26 ctx ${s}`
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-ctx')
fs.mkdirSync(shots, { recursive: true })
const out = []
const rec = (k, v) => { out.push({ k, v }); console.log('CTX', k, JSON.stringify(v).slice(0, 700)) }

async function api(page, method, url, body) {
  return page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j }
  }, [method, url, body])
}

// Measures everything inside a root: sizes, weights, durations, small controls, unnamed buttons, native selects, red items.
const measure = (page, sel) => page.evaluate((s) => {
  const root = document.querySelector(s) || document.body
  const sizes = {}, weights = {}, durs = {}, small = [], unnamed = [], selects = [], radii = {}, shadows = new Set(), rings = []
  for (const el of root.querySelectorAll('*')) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      sizes[cs.fontSize] = (sizes[cs.fontSize] || 0) + 1; weights[cs.fontWeight] = (weights[cs.fontWeight] || 0) + 1
    }
    for (const d of cs.transitionDuration.split(',')) if (d.trim() !== '0s') durs[d.trim()] = (durs[d.trim()] || 0) + 1
    radii[cs.borderRadius] = (radii[cs.borderRadius] || 0) + 1
    if (cs.boxShadow !== 'none') shadows.add(cs.boxShadow.slice(0, 40))
    if (el.matches('button,a,[role=button],[role=menuitem]')) {
      const name = (el.getAttribute('aria-label') || el.textContent || '').trim()
      if (r.width < 44 || r.height < 32) small.push(`${name.slice(0, 20) || '(icon)'} ${Math.round(r.width)}x${Math.round(r.height)}`)
      if (!name && !el.getAttribute('title')) unnamed.push(el.outerHTML.slice(0, 80))
    }
    if (el.tagName === 'SELECT') selects.push(el.getAttribute('name') || el.id)
  }
  return { w: root.getBoundingClientRect().width, scroll: [root.scrollWidth, root.clientWidth], sizes, weights, durs, small: small.slice(0, 14), unnamed: unnamed.slice(0, 5), selects, radii, shadows: [...shadows] }
}, sel)

test('review', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  const o = await ctx.newPage()
  const errors = []
  o.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
  await signInAs(o, 'owner')
  const wss = (await api(o, 'GET', '/api/v1/workspaces')).json
  let ws = null
  for (const w of wss) { if ((await api(o, 'GET', `/ai/workspaces/${w.id}/projects/${P}/context`)).status === 200) { ws = w.id; break } }
  rec('workspace', { found: !!ws })
  const made = { ctx: [], dec: [] }
  const shot = (n) => o.screenshot({ path: path.join(shots, n + '.png') }).catch(() => {})
  try {
    // seed own data
    const c = await api(o, 'POST', `/ai/workspaces/${ws}/projects/${P}/context`, { section: 'rules', text: N('rule: Clients get a reply in 2 days.') })
    rec('seed context', c.status); if (c.json?.id) made.ctx.push(c.json.id)
    const d = await api(o, 'POST', `/ai/workspaces/${ws}/projects/${P}/decisions`, { title: N('decision'), why: 'seed', why_json: [{ type: 'bulletListItem', content: 'seed' }] })
    rec('seed decision', d.status); if (d.json?.id) made.dec.push(d.json.id)

    // 1. Context list and entry panel at 1440
    await o.goto(`${BASE}/projects/${P}/context`); await o.waitForTimeout(3500)
    await shot('ctx-1440-list')
    rec('ctx list', await measure(o, 'main'))
    const row = o.getByRole('button', { name: /UX test 2026-12-26 ctx/ }).first()
    rec('ctx row visible', await row.count())
    await row.click().catch(() => {}); await o.waitForTimeout(1000)
    await shot('ctx-1440-panel')
    const panel = o.locator('[aria-label="Context entry"], [data-panel], aside').last()
    rec('ctx panel', await measure(o, '[aria-label="Context entry"]'))
    rec('ctx panel crumb/pin/nofm', await o.evaluate(() => { const p = document.querySelector('[aria-label="Context entry"]'); return p ? { hasBreadcrumb: !!p.querySelector('nav,[aria-label*=readcrumb]'), expandBtn: !!p.querySelector('[aria-label="Expand panel"]'), closeLabel: [...p.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent).trim()).slice(0, 8), headerH: p.firstElementChild?.getBoundingClientRect().height } : null }))
    rec('ctx delete button style', await o.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /^Remove$/.test(x.textContent.trim())); if (!b) return null; const cs = getComputedStyle(b); return { color: cs.color, hasIcon: !!b.querySelector('svg') } }))
    await o.keyboard.press('Escape'); await o.waitForTimeout(600)
    rec('ctx Escape closes panel', (await o.locator('[aria-label="Context entry"]').count()) === 0)

    // Add dialog
    await o.getByRole('button', { name: /Add context/ }).first().click().catch(() => {}); await o.waitForTimeout(800)
    await shot('ctx-1440-add-dialog')
    rec('ctx add dialog', await measure(o, '[role=dialog]'))
    rec('ctx dialog first focus', await o.evaluate(() => document.activeElement?.tagName + ' ' + (document.activeElement?.getAttribute('aria-label') || document.activeElement?.id || '')))
    await o.keyboard.press('Escape'); await o.waitForTimeout(400)

    // Edit dialog and delete with undo
    await row.click().catch(() => {}); await o.waitForTimeout(700)
    await o.getByRole('button', { name: 'Edit', exact: true }).first().click().catch(() => {}); await o.waitForTimeout(800)
    await shot('ctx-1440-edit-dialog')
    await o.keyboard.press('Escape'); await o.waitForTimeout(400)
    await o.getByRole('button', { name: 'Remove', exact: true }).first().click().catch(() => {}); await o.waitForTimeout(500)
    await shot('ctx-1440-after-remove-toast')
    rec('ctx remove toast has Undo', await o.getByText('Undo').count())
    await o.getByText('Undo').first().click().catch(() => {}); await o.waitForTimeout(800)

    // 1024 and 390 for context panel
    for (const [w, h] of [[1024, 768], [390, 844]]) {
      await o.setViewportSize({ width: w, height: h })
      await o.goto(`${BASE}/projects/${P}/context`); await o.waitForTimeout(3000)
      await o.getByRole('button', { name: /UX test 2026-12-26 ctx/ }).first().click().catch(() => {}); await o.waitForTimeout(900)
      await shot(`ctx-${w}-panel`)
      rec(`ctx panel ${w}`, await measure(o, '[aria-label="Context entry"]'))
      rec(`ctx page overflow ${w}`, await o.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]))
    }

    // 2. Decisions
    await o.setViewportSize({ width: 1440, height: 900 })
    await o.goto(`${BASE}/projects/${P}/decisions`); await o.waitForTimeout(3500)
    await shot('dec-1440-list')
    rec('dec list', await measure(o, 'main'))
    await o.getByRole('button', { name: /UX test 2026-12-26 ctx decision/ }).first().click().catch(() => {}); await o.waitForTimeout(1000)
    await shot('dec-1440-panel')
    rec('dec panel', await measure(o, '[aria-label="Decision"]'))
    rec('dec panel header', await o.evaluate(() => { const p = document.querySelector('[aria-label="Decision"]'); return p ? { buttons: [...p.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent).trim()).slice(0, 10), titleSize: getComputedStyle(p.querySelector('input')||p).fontSize, propertyRows: p.querySelectorAll('[class*=panel-label]').length } : null }))
    await o.locator('[aria-label="Decision actions"]').first().click().catch(() => {}); await o.waitForTimeout(500)
    await shot('dec-1440-menu')
    rec('dec menu items', await o.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((m) => ({ t: m.textContent.trim(), color: getComputedStyle(m).color, icon: !!m.querySelector('svg'), h: Math.round(m.getBoundingClientRect().height) }))))
    await o.keyboard.press('Escape'); await o.waitForTimeout(300)
    await o.keyboard.press('Escape'); await o.waitForTimeout(600)
    rec('dec Escape closes panel', (await o.locator('[aria-label="Decision"]').count()) === 0)
    await o.getByRole('button', { name: /Add decision/ }).first().click().catch(() => {}); await o.waitForTimeout(900)
    await shot('dec-1440-add')
    rec('dec add panel', await measure(o, '[aria-label="Add decision"]'))
    await o.keyboard.press('Escape'); await o.waitForTimeout(400)
    for (const [w, h] of [[1024, 768], [390, 844]]) {
      await o.setViewportSize({ width: w, height: h })
      await o.goto(`${BASE}/projects/${P}/decisions`); await o.waitForTimeout(3000)
      await o.getByRole('button', { name: /UX test 2026-12-26 ctx decision/ }).first().click().catch(() => {}); await o.waitForTimeout(900)
      await shot(`dec-${w}-panel`)
      rec(`dec panel ${w}`, await measure(o, '[aria-label="Decision"]'))
      rec(`dec page overflow ${w}`, await o.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]))
    }

    // 3. Note page (read only)
    for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
      await o.setViewportSize({ width: w, height: h })
      await o.goto(`${BASE}/notes/${NOTE}?project=${P}`); await o.waitForTimeout(4000)
      await shot(`note-${w}`)
      rec(`note ${w}`, await measure(o, 'main'))
      rec(`note overflow ${w}`, await o.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]))
      if (w === 1440) await o.evaluate(() => document.querySelector('main')?.scrollTo(0, 99999)).then(() => o.waitForTimeout(400)).then(() => shot('note-1440-bottom'))
      if (w === 1440) rec('note composer/emoji', await o.evaluate(() => ({ textarea: document.querySelectorAll('textarea').length, emojiText: /:\)/.test(document.body.innerText), commentWord: /comment/i.test(document.body.innerText) })))
    }
  } finally {
    await o.setViewportSize({ width: 1440, height: 900 })
    for (const id of made.ctx) await api(o, 'DELETE', `/ai/workspaces/${ws}/projects/${P}/context/${id}`).catch(() => {})
    for (const id of made.dec) await api(o, 'DELETE', `/ai/workspaces/${ws}/decisions/${id}`).catch(() => {})
    // leftovers from Undo or retries
    const left = await api(o, 'GET', `/ai/workspaces/${ws}/projects/${P}/context`)
    for (const e of left.json?.entries || []) if (e.versions?.[0]?.text?.startsWith('UX test 2026-12-26 ctx')) await api(o, 'DELETE', `/ai/workspaces/${ws}/projects/${P}/context/${e.id}`)
    rec('console errors', errors.slice(0, 8))
    fs.writeFileSync(path.join(shots, 'results.json'), JSON.stringify(out, null, 2))
  }
})
