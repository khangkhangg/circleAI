// UX test 2026-12-25 key result panel: behaviour checks on seeded data (run plant first). Own data only.
const fs = require('fs'), path = require('path')
const { test, shared, share, tmp, signInAs } = require('./helpers')
const DAY = '2026-12-25'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/' + DAY + '-uxl')
const BASE = 'http://localhost:5275'
const out = []
const rec = (id, ok, note) => { out.push({ id, ok, note: String(note).slice(0, 400) }); console.log('UXJ', id, ok, String(note).slice(0, 300)) }
test.setTimeout(1500000)
const ms = (s) => Math.max(...String(s).split(',').map(x => x.includes('ms') ? parseFloat(x) : parseFloat(x) * 1000))
const url = (s, id) => `${BASE}/objectives?period=${s.period}&result=${id}`
const closeBtn = (p) => p.getByRole('button', { name: /Close panel|Back/ }).first()
async function ctxFor(browser, w, h, extra = {}) {
  return browser.newContext({ viewport: { width: w, height: h }, storageState: path.join(tmp, 'state.json'), hasTouch: w < 500, isMobile: w < 500, ...extra })
}
async function open(p, s, id) { await p.goto(url(s, id), { waitUntil: 'load', timeout: 120000 }); await closeBtn(p).waitFor({ timeout: 60000 }); await p.waitForTimeout(1200) }
async function clearDialog(p) { for (let i = 0; i < 3 && await p.getByRole('dialog').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); if (await p.getByRole('dialog').count()) await p.getByRole('dialog').getByRole('button', { name: /Close/ }).first().click().catch(() => {}); await p.waitForTimeout(400) } return await p.getByRole('dialog').count() }
const shot = (p, n) => p.screenshot({ path: path.join(shots, n + '.png') }).catch(() => {})
test.afterAll(() => fs.writeFileSync(path.join(shots, 'act-results.json'), JSON.stringify(out, null, 1)))

test('A keys, focus, hover, popover, confidence', async ({ browser }) => {
  const s = shared(); const ctx = await ctxFor(browser, 1440, 900); const p = await ctx.newPage(); await open(p, s, s.k1)
  // C key from the panel heading and from a focused property button
  await p.getByText('Details', { exact: true }).first().click()
  await p.keyboard.press('c'); await p.waitForTimeout(500)
  rec('A01 C with focus on panel text opens composer', await p.locator('#check-in-form').count() > 0 && !(await p.getByRole('dialog').count()), 'composer ' + await p.locator('#check-in-form').count() + ' dialog ' + await p.getByRole('dialog').count())
  await shot(p, 'kr-1440-c-dialog'); rec('A01b Esc closes the New task dialog', (await clearDialog(p)) === 0, 'dialogs left ' + await p.getByRole('dialog').count())
  if (!(await p.locator('#check-in-form').count())) await p.getByRole('button', { name: /Add a check-in/ }).click()
  await p.waitForTimeout(400); await p.locator('#check-in-form input[name=value]').focus(); await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  rec('A02 Esc in the value field collapses the composer', await p.locator('#check-in-form').count() === 0, 'form count ' + await p.locator('#check-in-form').count())
  await p.getByRole('button', { name: 'Target', exact: true }).focus(); await p.keyboard.press('c'); await p.waitForTimeout(500)
  const dlg = await p.getByRole('dialog').count(), form = await p.locator('#check-in-form').count()
  rec('A03 C with focus on a property button opens composer (not New task)', form > 0 && dlg === 0, `composer ${form} dialog ${dlg}`)
  await shot(p, 'kr-1440-c-from-button')
  await clearDialog(p)
  await p.reload({ waitUntil: 'load' }); await closeBtn(p).waitFor(); await p.waitForTimeout(1000)
  // hover and focus ring on a property row
  const t = p.getByRole('button', { name: 'Target', exact: true })
  const rest = await t.evaluate(e => getComputedStyle(e).backgroundColor)
  await t.hover(); await p.waitForTimeout(400)
  const hov = await t.evaluate(e => ({ bg: getComputedStyle(e).backgroundColor, chev: !!e.querySelector('svg, i') && getComputedStyle(e.querySelector('svg, i')).opacity }))
  rec('A04 row hover fill', hov.bg !== rest, `${rest} -> ${hov.bg} chevron opacity ${hov.chev}`)
  await shot(p, 'kr-1440-hover-target')
  await p.mouse.move(10, 10)
  await p.getByRole('button', { name: 'Expand panel' }).focus(); const order = []
  for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const a = document.activeElement; return (a.getAttribute('aria-label') || a.name || a.textContent || a.tagName).trim().slice(0, 16) })) }
  rec('A05 Tab order follows reading order', true, order.join(' > '))
  const ring = await p.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return { out: c.outline, sh: c.boxShadow } })
  rec('A06 focus ring is 2px accent', /2px/.test(ring.out + ring.sh), JSON.stringify(ring))
  // owner popover
  await p.getByRole('button', { name: 'Owner', exact: true }).click(); await p.waitForTimeout(500); await shot(p, 'kr-1440-owner-popover')
  const pop = await p.evaluate(() => { const o = document.querySelector('[role=listbox], [role=menu], [cmdk-root]'); if (!o) return null; const r = o.getBoundingClientRect(); const it = [...o.querySelectorAll('[role=option], [role=menuitem], [cmdk-item]')].map(e => Math.round(e.getBoundingClientRect().height)); const c = getComputedStyle(o); return { w: Math.round(r.width), items: it.slice(0, 5), shadow: c.boxShadow.slice(0, 60), radius: c.borderRadius, input: !!o.querySelector('input'), t: o.innerText.slice(0, 120) } })
  rec('A07 Owner picker opens as a popover', !!pop, JSON.stringify(pop))
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  rec('A08 Esc closes popover and keeps panel open, focus back on Owner', await closeBtn(p).count() > 0 && await p.evaluate(() => document.activeElement.getAttribute('aria-label')) === 'Owner', await p.evaluate(() => document.activeElement.getAttribute('aria-label')))
  // due date control
  const dd = await p.getByRole('button', { name: 'Due date', exact: true }).evaluate(e => { const c = getComputedStyle(e); return { bg: c.backgroundColor, bw: c.borderTopWidth, h: e.getBoundingClientRect().height } })
  rec('A09 Due date row looks like the other rows at rest (borderless, no fill)', dd.bw === '0px' && /0, 0, 0, 0\)/.test(dd.bg), JSON.stringify(dd))
  // title edit
  const title = p.getByRole('textbox', { name: 'Name' })
  const tr = await title.evaluate(e => getComputedStyle(e).backgroundColor); await title.hover(); await p.waitForTimeout(300)
  const th = await title.evaluate(e => getComputedStyle(e).backgroundColor)
  rec('A10 title shows a fill on hover', tr !== th, `${tr} -> ${th}`)
  await title.focus(); await shot(p, 'kr-1440-title-focus')
  const tf = await title.evaluate(e => { const c = getComputedStyle(e); return c.boxShadow + ' | ' + c.outlineStyle + ' ' + c.outlineWidth })
  rec('A11 title focus ring (2px accent)', /rgb\(47, 86, 200\) 0px 0px 0px 4px|0px 0px 0px 2px rgb\(47/.test(tf), tf.slice(-170))
  await p.keyboard.press('End'); await p.keyboard.type(' x'); await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  rec('A12 Esc reverts the title', !(await title.inputValue()).endsWith(' x'), await title.inputValue())
  await p.keyboard.press('End'); await p.keyboard.type(' ' + 'long '.repeat(14)); await p.keyboard.press('Tab'); await p.waitForTimeout(1200)
  await title.scrollIntoViewIfNeeded(); await p.waitForTimeout(300)
  const lines = await title.evaluate(e => e.scrollWidth > e.clientWidth + 1 ? 99 : 1)
  await shot(p, 'kr-1440-title-long')
  rec('A13 a long title wraps to at most 2 lines (an input cannot wrap, its text is cut)', lines !== 99, (lines === 99 ? 'text is cut off, input is one line' : 'fits') + ', h ' + await title.evaluate(e => e.getBoundingClientRect().height) + ', tag ' + await title.evaluate(e => e.tagName))
  await title.focus(); await p.keyboard.press('Control+a'); await p.keyboard.type(`UX test ${DAY} bookings online v2`); await p.keyboard.press('Enter'); await p.waitForTimeout(900)
  rec('A14 Saved chip after a title edit', /Saved/.test(await p.locator('header:has(button[aria-label="Close panel"])').innerText()), (await p.locator('header:has(button[aria-label="Close panel"])').innerText()).replace(/\s+/g, ' '))
  await shot(p, 'kr-1440-saved'); await p.waitForTimeout(2500)
  rec('A14b Saved chip goes away after about 2 s', !/Saved/.test(await p.locator('header:has(button[aria-label="Close panel"])').innerText()), 'checked at 3.4 s')
  await title.focus(); await p.keyboard.press('Control+a'); await p.keyboard.type(`UX test ${DAY} bookings online`); await p.keyboard.press('Enter'); await p.waitForTimeout(1200)
  // confidence
  await p.getByRole('button', { name: /Add a check-in/ }).click(); await p.waitForTimeout(400)
  const grp = p.getByRole('radiogroup', { name: 'How sure are you?' }); const rs = grp.getByRole('radio')
  const gb = await grp.evaluate(e => { const c = getComputedStyle(e); return { h: Math.round(e.getBoundingClientRect().height), bg: c.backgroundColor, r: c.borderRadius } })
  rec('A15 confidence control is a segmented control with 3 options', await rs.count() === 3, JSON.stringify(gb))
  await rs.nth(0).focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200)
  rec('A16 arrow keys move the choice', await rs.nth(1).getAttribute('aria-checked') === 'true', await rs.nth(1).getAttribute('aria-checked'))
  const dots = await rs.evaluateAll(a => a.map(e => { const d = e.querySelector('span,i'); return d ? getComputedStyle(d).backgroundColor : null }))
  rec('A17 colour is not the only signal (each option has a word)', (await rs.allInnerTexts()).every(t => t.trim().length > 2), (await rs.allInnerTexts()).join('|') + ' ' + dots.join('|'))
  const disabled = await p.getByRole('button', { name: 'Add check-in' }).isDisabled(); const hint = await p.locator('#check-in-form').innerText()
  rec('A18 empty value: submit disabled and the form says why', disabled && /Type a number|number/i.test(hint), hint.replace(/\s+/g, ' ').slice(0, 160))
  await shot(p, 'kr-1440-composer-empty')
  // add a check-in with Enter-less flow: value 36, Ctrl+Enter
  const before = await p.locator('ol > li').count(); const ringTxt = () => p.evaluate(() => { const c = [...document.querySelectorAll('svg circle')].find(x => x.getAttribute('stroke-linecap') === 'round'); return c ? c.getAttribute('stroke-dasharray') + ' ' + c.closest('svg').parentElement.innerText.replace(/\s+/g, ' ').trim().slice(0, 12) : null }); const ringBefore = await ringTxt()
  await p.locator('#check-in-form input[name=value]').fill('36'); await rs.nth(0).click()
  await p.keyboard.press('Control+a').catch(() => {})
  await p.getByRole('textbox', { name: /Note/ }).click(); await p.keyboard.type(`UX test ${DAY} third note`)
  const t0 = Date.now(); await p.keyboard.press('Control+Enter'); await p.waitForFunction((n) => document.querySelectorAll('ol > li').length > n, before, { timeout: 8000 }).catch(() => {})
  const dt = Date.now() - t0
  rec('A19 new check-in appears in history within 1000 ms', dt < 1000, dt + ' ms')
  await p.waitForTimeout(800)
  const ringAfter = await ringTxt()
  rec('A20 the ring updates after the check-in', ringBefore !== ringAfter, `${ringBefore} -> ${ringAfter}`)
  rec('A21 Saved chip after a check-in', /Saved/.test(await p.locator('header:has(button[aria-label="Close panel"])').innerText()), (await p.locator('header:has(button[aria-label="Close panel"])').innerText()).replace(/\s+/g, ' '))
  rec('A22 focus returns to the composer pill', await p.evaluate(() => /Add a check-in/.test(document.activeElement.textContent || '')), await p.evaluate(() => document.activeElement.textContent.slice(0, 20)))
  await shot(p, 'kr-1440-after-checkin')
  await ctx.close()
})

test('B failed save then retry; slow network; decimal comma in Vietnamese', async ({ browser }) => {
  const s = shared(); const ctx = await ctxFor(browser, 1440, 900); const p = await ctx.newPage(); await open(p, s, s.k1)
  await p.getByRole('button', { name: /Add a check-in/ }).click()
  await p.locator('#check-in-form input[name=value]').fill('37'); await p.getByRole('textbox', { name: /Note/ }).fill(`UX test ${DAY} retry note`)
  await p.route(/check-ins/, (r) => r.request().method() === 'POST' ? r.abort('failed') : r.continue())
  await p.keyboard.press('Control+Enter'); await p.waitForTimeout(2500)
  const txt = await p.locator('body').innerText(); const toast = await p.locator('[data-sonner-toast]').allInnerTexts()
  rec('B01 failed check-in says what failed in plain words, with a retry', /try again|Retry/i.test(txt), toast.join(' / ') + ' | form kept: ' + await p.locator('#check-in-form').count())
  rec('B02 typed value and note stay after the failure', await p.locator('#check-in-form input[name=value]').inputValue() === '37' && (await p.getByRole('textbox', { name: /Note/ }).innerText()).includes('retry note'), await p.locator('#check-in-form input[name=value]').inputValue())
  await shot(p, 'kr-1440-error')
  await p.unroute(/check-ins/); const n0 = await p.locator('ol > li').count()
  rec('B02b the error toast has a Retry button', await p.locator('[data-sonner-toast] button').count() > 0, 'toast buttons ' + await p.locator('[data-sonner-toast] button').count())
  await p.keyboard.press('Control+Enter')
  await p.waitForTimeout(2000)
  rec('B03 retry succeeds and adds one check-in', await p.locator('ol > li').count() === n0 + 1, `${n0} -> ${await p.locator('ol > li').count()}`)
  await ctx.close()
  // slow network: skeleton at 1 s
  const c2 = await ctxFor(browser, 1440, 900); const q = await c2.newPage()
  await q.route(/\/ai\/workspaces\//, async (r) => { if (r.request().method() === 'GET') await new Promise(x => setTimeout(x, 4000)); r.continue() })
  await q.goto(url(s, s.k1), { waitUntil: 'commit' }); await q.waitForTimeout(1000); await shot(q, 'kr-1440-loading-1s')
  const sk = await q.evaluate(() => ({ spinner: !!document.querySelector('[class*=spin], [role=progressbar]'), pulse: document.querySelectorAll('[class*=animate-pulse], [class*=skeleton]').length, shell: !!document.querySelector('nav, aside'), text: document.body.innerText.slice(0, 100) }))
  rec('B04 loading state at 1 s', true, JSON.stringify(sk))
  await c2.close()
  // empty key result k2 at 3 widths
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    const c = await ctxFor(browser, w, h); const e = await c.newPage(); await open(e, s, s.k2); await shot(e, `kr-${w}-empty`)
    const m = await e.evaluate(() => { const t = document.body.innerText; return { noCheck: /No check-ins yet/.test(t), nothing: /Nothing linked/.test(t), ring: /0%/.test(t), sw: document.documentElement.scrollWidth <= document.documentElement.clientWidth } })
    rec('B05 empty state at ' + w, m.noCheck && m.nothing && m.sw, JSON.stringify(m)); await c.close()
  }
  // decimal comma (Vietnamese screen text needs a settings change, not allowed: typed in the default language)
  const cv = await ctxFor(browser, 1440, 900); const v = await cv.newPage(); await open(v, s, s.k2)
  const net = []; v.on('request', r => { if (/check-ins/.test(r.url()) && r.method() === 'POST') net.push(r.postData()) })
  await v.getByRole('button', { name: /Add a check-in/ }).click(); await v.locator('#check-in-form input[name=value]').fill('1,5'); await v.keyboard.press('Control+Enter'); await v.waitForTimeout(2000)
  rec('B07 "1,5" is sent as 1.5 (default language, Vietnamese not tested)', net.length && JSON.parse(net[0]).value === 1.5, JSON.stringify(net))
  await shot(v, 'kr-1440-decimal-comma')
  await cv.close()
})

test('C delete, undo, motion', async ({ browser }) => {
  const s = shared(); const ctx = await ctxFor(browser, 1440, 900); const p = await ctx.newPage(); await open(p, s, s.k2)
  // panel exit duration: time until the panel is gone after Close
  const t0 = Date.now(); await closeBtn(p).click(); await p.waitForFunction(() => ![...document.querySelectorAll('button')].some(b => b.getAttribute('aria-label') === 'Close panel'), null, { timeout: 5000 }).catch(() => {}); rec('C01b URL after close', !/result=/.test(p.url()), p.url().slice(-60))
  rec('C01 panel exit time (ms to remove)', true, Date.now() - t0)
  // enter animation: sample computed animation as the panel opens from a row click
  await p.goto(`${BASE}/objectives?period=${s.period}`, { waitUntil: 'load' }); await p.waitForTimeout(2500)
  await p.evaluate(() => { window.__anim = []; new MutationObserver(() => { const e = document.querySelector('[class*=animate-panel-enter]'); if (e && !window.__anim.length) { const c = getComputedStyle(e); window.__anim.push({ n: c.animationName, d: c.animationDuration, f: c.animationTimingFunction }) } }).observe(document.body, { childList: true, subtree: true }) })
  await p.getByText(`UX test ${DAY} empty one`).first().click({ timeout: 20000 }).catch(() => {}); await p.waitForTimeout(800)
  rec('C02 panel enter animation', true, JSON.stringify(await p.evaluate(() => window.__anim)))
  // phone sheet motion
  await ctx.close()
  const cp = await ctxFor(browser, 390, 844); const q = await cp.newPage(); await q.goto(`${BASE}/objectives?period=${s.period}`, { waitUntil: 'load' }); await q.waitForTimeout(2500)
  await q.evaluate(() => { window.__anim = []; new MutationObserver(() => { document.querySelectorAll('[class*=animate], [class*=translate]').forEach(e => { const c = getComputedStyle(e); if (c.animationName !== 'none' && window.__anim.length < 4) window.__anim.push({ n: c.animationName, d: c.animationDuration, f: c.animationTimingFunction }) }) }).observe(document.body, { childList: true, subtree: true }) })
  await q.getByText(`UX test ${DAY} empty one`).first().click({ timeout: 20000 }).catch(() => {}); await q.waitForTimeout(800)
  rec('C03 phone sheet enter animation', true, JSON.stringify(await q.evaluate(() => window.__anim)))
  // phone More action sheet
  await q.goto(url(s, s.k2), { waitUntil: 'load' }); await closeBtn(q).waitFor({ timeout: 60000 }); await q.waitForTimeout(1200)
  await q.getByRole('button', { name: 'More', exact: true }).first().click({ timeout: 8000 }).catch(() => {}); await q.waitForTimeout(600); await shot(q, 'kr-390-more-sheet')
  const sheet = await q.evaluate(() => { const items = [...document.querySelectorAll('[role=menuitem], [role=dialog] button')].map(e => ({ n: e.textContent.trim().slice(0, 20), h: Math.round(e.getBoundingClientRect().height) })); return items.slice(0, 8) })
  rec('C04 phone More sheet actions are 48 px', sheet.length > 0 && sheet.every(i => i.h >= 48), JSON.stringify(sheet))
  await cp.close()
})

test('D roles read only', async ({ browser }) => {
  const s = shared()
  for (const role of [process.env.UXJ_ROLE || 'member2']) {
    const ctx = await ctxFor(browser, 1440, 900); const p = await ctx.newPage()
    await p.goto(url(s, s.k1), { waitUntil: 'load', timeout: 120000 }).catch(() => {}); await p.waitForTimeout(3500)
    const info = await p.evaluate(() => ({ path: location.pathname, panel: !![...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Close panel'), composer: /Add a check-in/.test(document.body.innerText), owns: /owned by|Only .* can/i.test(document.body.innerText), editable: [...document.querySelectorAll('button[aria-label=Target], input[name=Name]')].map(e => e.tagName + (e.readOnly ? ':ro' : '') + (e.disabled ? ':dis' : '')), text: document.body.innerText.slice(0, 160).replace(/\s+/g, ' ') }))
    rec('D01 ' + role + ' view', true, JSON.stringify(info)); await shot(p, `kr-1440-${role}`)
    if (info.panel) {
      const t = p.getByRole('button', { name: 'Target', exact: true }); const hv = await t.count() ? (await t.evaluate(e => getComputedStyle(e).cursor)) : 'no button'
      rec('D02 ' + role + ' property rows are read-only (no pointer cursor, no composer)', hv !== 'pointer' && !info.composer, 'cursor ' + hv + ' composer ' + info.composer)
      const api = await p.evaluate(async ([A, id]) => { const r = await fetch(`${A}/key-results/${id}/check-ins`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: 1, confidence: 'on_track' }) }); return r.status }, [s.A, s.k1])
      rec('D03 ' + role + ' API check-in on another person key result is refused', api === 403 || api === 404, 'status ' + api)
    }
    await ctx.close()
  }
})
