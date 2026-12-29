// UX test M, 2026-12-25: shell panels and the objective, key result and chat thread panels.
// Run: sh e2e/playwright/run.sh zz-uxM-shell -g seed | -g "measure" | -g clean
const fs = require('fs'), path = require('path')
const { test, go, tmp } = require('./helpers')
const DAY = '2026-12-25'
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/' + DAY + '-uxM')
const IDS = path.join(tmp, 'uxM-ids.json')
const CH = '01a2848c-9a02-7df1-9b36-2d8d6293b093', TH = '01a2ad92-13a1-7d81-aff1-6d61e6171260'
fs.mkdirSync(OUT, { recursive: true })
const ids = () => (fs.existsSync(IDS) ? JSON.parse(fs.readFileSync(IDS, 'utf8')) : {})
const out = {}
const log = (k, v) => { out[k] = v; console.log('M', k, JSON.stringify(v)); fs.writeFileSync(path.join(OUT, 'pw-results-' + (process.env.UXM_TAG || 'run') + '.json'), JSON.stringify(out, null, 1)) }

async function api(p, m, u, b) {
  for (let i = 0; i < 5; i++) {
    const r = await p.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const t = await res.text(); let j = null; try { j = JSON.parse(t) } catch {}
      return { status: res.status, json: j }
    }, [m, u, b])
    if ([429, 503].includes(r.status)) { await p.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
}

// finds the layer or panel to measure, then reads sizes, weights, motion, shadows, small controls and overflow
const MEASURE = (kind) => {
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 }
  const up = (e, ok) => { while (e && e !== document.body && !ok(e)) e = e.parentElement; return e && e !== document.body ? e : null }
  let root
  if (kind === 'main') root = document.querySelector('main') || document.body
  else if (kind === 'dialog') root = [...document.querySelectorAll('[role=dialog]')].filter(vis).pop()
  else if (kind === 'menu') root = [...document.querySelectorAll('[role=menu],[role=listbox]')].filter(vis).pop()
  else if (kind === 'panel') root = up([...document.querySelectorAll('button')].find((b) => ['Close panel', 'Close'].includes(b.getAttribute('aria-label')) || b.textContent.trim() === 'Back'), (e) => e.getBoundingClientRect().height > 300)
  else if (kind === 'peek') root = up([...document.querySelectorAll('button')].find((b) => /Open full page/.test(b.textContent + (b.getAttribute('aria-label') || ''))), (e) => e.getBoundingClientRect().height > 300)
  else if (kind === 'thread') root = up(document.querySelector('textarea[aria-label="Reply in thread"]'), (e) => e.getBoundingClientRect().width >= 380 && e.getBoundingClientRect().height > 400)
  if (!root) return { none: kind }
  const cs = (e) => getComputedStyle(e), R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
  const all = [root, ...root.querySelectorAll('*')].filter(vis)
  const tx = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
  const u = (a) => [...new Set(a)].sort((x, y) => parseFloat(x) - parseFloat(y))
  const touch = matchMedia('(pointer: coarse)').matches
  const lim = touch ? 44 : 28
  const ctl = [...root.querySelectorAll('button,[role=button],a[href],input,select,textarea,[role=tab],[role=menuitem],[role=option]')].filter(vis)
  const name = (b) => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || b.placeholder || b.value || '').trim()
  const f = (e) => cs(e)
  return {
    rect: R(root), touch,
    sizes: u(tx.map((e) => f(e).fontSize)), weights: u(tx.map((e) => f(e).fontWeight)),
    durs: u(all.flatMap((e) => [f(e).transitionDuration, f(e).animationDuration]).flatMap((s) => s.split(', ')).filter((s) => s !== '0s')),
    ease: u(all.flatMap((e) => f(e).transitionTimingFunction.split(/, (?=[a-z])/)).filter((s) => s !== 'ease')).slice(0, 4),
    shadows: u(all.map((e) => f(e).boxShadow).filter((s) => s !== 'none' && !/^rgba\(0, 0, 0, 0\)[^,]*(, rgba\(0, 0, 0, 0\)[^,]*)*$/.test(s))).map((s) => s.slice(0, 60)).slice(0, 4),
    thickBorders: all.filter((e) => ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(f(e)['border' + s + 'Width']) > 1 && f(e)['border' + s + 'Style'] !== 'none')).length,
    small: ctl.filter((b) => R(b)[2] < lim || R(b)[3] < lim).map((b) => [name(b).slice(0, 22), R(b)[2], R(b)[3]]).slice(0, 14),
    smallCount: ctl.filter((b) => R(b)[2] < lim || R(b)[3] < lim).length, controls: ctl.length,
    unnamed: ctl.filter((b) => !name(b)).length,
    overflow: [root.scrollWidth, root.clientWidth], docOverflow: [document.documentElement.scrollWidth, innerWidth],
    spinners: root.querySelectorAll('[class*=animate-spin]').length,
    heads: [...root.querySelectorAll('h1,h2,h3')].slice(0, 6).map((h) => [h.tagName, h.textContent.trim().slice(0, 26), f(h).fontSize, f(h).fontWeight]),
    label: root.getAttribute('aria-label'), modal: root.getAttribute('aria-modal'),
  }
}
const FOCUS = () => { const a = document.activeElement; const c = getComputedStyle(a); return { el: a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 24), outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor.slice(0, 24), shadow: c.boxShadow.slice(-48) } }

async function ctxFor(browser, w, h) {
  const touch = w < 500
  const c = await browser.newContext({ viewport: { width: w, height: h }, storageState: path.join(tmp, 'state.json'), hasTouch: touch, isMobile: touch })
  const p = await c.newPage()
  p.on('dialog', (d) => d.dismiss().catch(() => {}))
  return [c, p]
}
const step = async (k, fn) => { if (process.env.UXM_ONLY && !process.env.UXM_ONLY.split(',').some((o) => k.startsWith(o))) return; try { await fn() } catch (e) { log(k + ' ERROR', String(e.message).slice(0, 220)) } }

test.describe.configure({ mode: 'serial' })

test('seed', async ({ page }) => {
  test.setTimeout(600000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  await page.goto('/objectives', { waitUntil: 'load' })
  const ws = (await api(page, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  const A = `/ai/workspaces/${ws}`, q = Math.floor(new Date().getMonth() / 3) + 1
  const period = `${new Date().getFullYear()}-Q${q}`
  const mem = (await api(page, 'GET', `/api/v1/workspaces/${ws}/members?limit=200`)).json
  const m1 = (mem.items || mem).find((x) => (x.email || '').includes('member1'))
  const long = 'UX test ' + DAY + ' shell objective with a very long name that keeps going so the header and the breadcrumb must cut or wrap it'
  const obj = (await api(page, 'POST', `${A}/objectives`, { period, name: long, visible: 'everyone' })).json.id
  const k = async (name, target, extra) => (await api(page, 'POST', `${A}/objectives/${obj}/key-results`, { name, unit: 'number', how: 'typed', start: 0, target, owner_id: m1.user_id, ...extra })).json.id
  const k1 = await k('UX test ' + DAY + ' shell bookings online', 40)
  const k2 = await k('UX test ' + DAY + ' shell empty result', 20)
  const k3 = await k('UX test ' + DAY + ' shell key result with a very long name that must be cut by the panel title and the breadcrumb of the list row', 10)
  for (const [v, c] of [[8, 'on_track'], [19, 'on_track'], [23, 'at_risk']]) await api(page, 'POST', `${A}/key-results/${k1}/check-ins`, { value: v, confidence: c, note: 'UX test ' + DAY + ' shell note ' + v })
  fs.writeFileSync(IDS, JSON.stringify({ ws, A, period, obj, k1, k2, k3 }))
  log('seed', { period, obj, k1, k2, k3, owner: m1.user_id })
})

test('measure', async ({ browser }) => {
  test.setTimeout(3000000)
  const I = ids()
  const tag = process.env.UXM_TAG || 'run'
  for (const [w, h] of (process.env.UXM_W ? process.env.UXM_W.split(',').map((x) => [+x, +x === 390 ? 844 : +x === 1024 ? 768 : 900]) : [[1440, 900], [1024, 768], [390, 844]])) {
    const [ctx, p] = await ctxFor(browser, w, h)
    const shot = (n) => p.screenshot({ path: path.join(OUT, `pw-${n}-${w}.png`) })
    const esc = async (k, sel) => { await p.keyboard.press('Escape'); await p.waitForTimeout(700); log(`${k}-esc-${w}`, await p.evaluate(([s, f]) => ({ stillOpen: !!document.querySelector(s), focus: eval('(' + f + ')')() }), [sel, FOCUS.toString()])) }
    const tab = async (k, n) => { const r = []; for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); r.push(await p.evaluate(FOCUS)) } log(`${k}-tab-${w}`, r) }

    await step(`inbox-${w}`, async () => {
      await go(p, '/inbox'); await p.waitForTimeout(2500); await shot('inbox')
      log(`inbox-main-${w}`, await p.evaluate(MEASURE, 'main'))
      log(`inbox-rows-${w}`, await p.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => /Time to|propos/i.test(b.textContent)).slice(0, 6).map((b) => [Math.round(b.getBoundingClientRect().height), getComputedStyle(b).borderTopWidth, getComputedStyle(b).borderRadius, getComputedStyle(b).fontSize])))
      if (w === 1440) {
        const row = p.locator('main button', { hasText: /Time to check in/ }).first()
        const b0 = await row.evaluate((e) => getComputedStyle(e).backgroundColor)
        await row.hover(); await p.waitForTimeout(400)
        log('inbox-hover', { before: b0, after: await row.evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).cursor]) })
        await shot('inbox-hover')
        const keys = {}
        for (const k of ['j', 'j', 'k', 'x', '/', 'Escape', 'c', 'Escape', '?', 'Escape']) {
          await p.keyboard.press(k); await p.waitForTimeout(450)
          keys[k + keys.n] = await p.evaluate(() => ({ url: location.pathname + location.search, dlg: !!document.querySelector('[role=dialog]'), f: document.activeElement.tagName + ':' + (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').slice(0, 24), sel: (document.querySelector('[aria-selected=true],[aria-current=true],[data-selected=true],[data-active=true]') || {}).textContent?.slice(0, 30) }))
          keys.n = (keys.n || 0) + 1
        }
        log('inbox-keys', keys)
        await tab('inbox', 8)
      }
      // select the first row, then measure the proposal panel
      await p.locator('main button', { hasText: /Time to check in/ }).first().click().catch(() => {})
    })

    await step(`tickets-${w}`, async () => {
      await go(p, '/inbox'); await p.waitForTimeout(2000)
      await p.getByRole('tab', { name: /Tickets/ }).or(p.getByRole('button', { name: /^Tickets/ })).first().click(); await p.waitForTimeout(1200)
      await shot('tickets-list')
      log(`tickets-main-${w}`, await p.evaluate(MEASURE, 'main'))
      await p.locator('main').getByText(/UX test r2\d ticket/).first().click().catch(async () => p.locator('main button').filter({ hasText: /REQ-/ }).first().click())
      await p.waitForTimeout(1200); await shot('tickets-peek')
      log(`tickets-peek-${w}`, await p.evaluate(MEASURE, 'peek'))
      await esc('tickets-peek', '[aria-label="Open full page"],button:has(+ x)')
    })

    await step(`palette-${w}`, async () => {
      await go(p, '/objectives'); await p.waitForTimeout(2500)
      const t0 = Date.now()
      if (w >= 1024) await p.keyboard.press('Control+k'); else await p.getByRole('button', { name: /Search/ }).first().click()
      await p.locator('[role=dialog] input').first().waitFor({ timeout: 5000 }); log(`palette-open-ms-${w}`, Date.now() - t0)
      await p.waitForTimeout(500); await shot('palette-empty')
      log(`palette-${w}`, await p.evaluate(MEASURE, 'dialog'))
      log(`palette-items-${w}`, await p.evaluate(() => [...document.querySelectorAll('[role=dialog] [role=option]')].slice(0, 14).map((o) => [o.textContent.replace(/\s+/g, ' ').slice(0, 44), Math.round(o.getBoundingClientRect().height)])))
      await p.keyboard.type('pil'); await p.waitForTimeout(600); await shot('palette-pil')
      log(`palette-pil-${w}`, await p.evaluate(() => ({ groups: [...document.querySelectorAll('[role=dialog] [role=group],[role=dialog] [cmdk-group-heading]')].slice(0, 6).map((g) => g.textContent.slice(0, 30)), first: document.querySelector('[role=dialog] [role=option]')?.textContent.slice(0, 50), bold: document.querySelectorAll('[role=dialog] strong').length })))
      await esc('palette', '[role=dialog]')
    })

    if (w >= 1024) {
      await step(`help-${w}`, async () => {
        await p.keyboard.press('?'); await p.waitForTimeout(700); await shot('help'); log(`help-${w}`, await p.evaluate(MEASURE, 'dialog'))
        await tab('help', 4); await esc('help', '[role=dialog]')
      })
      await step(`bell-${w}`, async () => {
        await p.getByRole('button', { name: 'Activity' }).click(); await p.waitForTimeout(600); await shot('bell')
        log(`bell-${w}`, await p.evaluate(MEASURE, 'dialog')); await esc('bell', '[role=dialog]')
        if (await p.locator('[role=dialog]').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(700); log(`bell-esc2-${w}`, await p.locator('[role=dialog]').count()) }
      })
      await step(`wsswitch-${w}`, async () => {
        await p.getByRole('button', { name: /^Workspace:/ }).click(); await p.waitForTimeout(500); await shot('wsswitch')
        log(`wsswitch-${w}`, await p.evaluate(() => { const e = [...document.querySelectorAll('[role=dialog],[role=menu],[data-radix-popper-content-wrapper] > *')].pop(); if (!e) return null; const b = e.getBoundingClientRect(); return { role: e.getAttribute('role'), label: e.getAttribute('aria-label'), r: [b.x, b.y, b.width, b.height].map(Math.round), items: [...e.querySelectorAll('button,[role^=menuitem]')].map((i) => [i.textContent.trim().slice(0, 24), Math.round(i.getBoundingClientRect().height), i.getAttribute('aria-checked')]) } }))
        await p.keyboard.press('Escape'); await p.waitForTimeout(600)
      })
      await step(`usermenu-${w}`, async () => {
        await p.getByRole('button', { name: /^Account menu/ }).click(); await p.waitForTimeout(500); await shot('usermenu')
        log(`usermenu-${w}`, await p.evaluate(MEASURE, 'menu')); await esc('usermenu', '[role=menu]')
      })
    }

    if (w < 500) {
      await step(`phone-${w}`, async () => {
        await go(p, '/inbox'); await p.waitForTimeout(2500)
        log('phone-fixed', await p.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const c = getComputedStyle(e); return c.position === 'fixed' && e.getBoundingClientRect().width > 300 && e.getBoundingClientRect().top > innerHeight - 160 }).slice(0, 3).map((e) => ({ tag: e.tagName, h: Math.round(e.getBoundingClientRect().height), items: [...e.querySelectorAll('a,button')].map((a) => [(a.getAttribute('aria-label') || a.textContent).trim().slice(0, 14), Math.round(a.getBoundingClientRect().width), Math.round(a.getBoundingClientRect().height)]) }))))
        await shot('phone-nav')
        await p.getByRole('button', { name: /^More/ }).last().click(); await p.waitForTimeout(800); await shot('phone-more')
        log('phone-more', await p.evaluate(MEASURE, 'dialog'))
        log('phone-more-items', await p.evaluate(() => [...document.querySelectorAll('[role=dialog] a,[role=dialog] button')].map((a) => [(a.getAttribute('aria-label') || a.textContent).trim().slice(0, 18), Math.round(a.getBoundingClientRect().height)])))
        await esc('phone-more', '[role=dialog]')
      })
    }

    await step(`members-${w}`, async () => {
      await go(p, '/settings/members'); await p.waitForTimeout(2500); await shot('members')
      log(`members-main-${w}`, await p.evaluate(MEASURE, 'main'))
      log(`members-rows-${w}`, await p.evaluate(() => [...document.querySelectorAll('tbody tr')].map((t) => Math.round(t.getBoundingClientRect().height)).concat([document.querySelectorAll('button').length])))
      await p.getByRole('button', { name: /Open profile of Role Member One/ }).click().catch(() => p.getByText('Role Member One').first().click())
      await p.waitForTimeout(700); await shot('member-card'); log(`member-card-${w}`, await p.evaluate(MEASURE, 'dialog'))
      await esc('member-card', '[role=dialog]')
      await p.getByRole('button', { name: 'Manage' }).nth(2).click().catch(() => {}); await p.waitForTimeout(500); await shot('member-manage')
      log(`member-manage-${w}`, await p.evaluate(MEASURE, 'menu')); await esc('member-manage', '[role=menu]')
      await tab('members', 10)
    })

    await step(`settings-${w}`, async () => {
      const pages = ['general', 'privacy', 'models', 'email', 'templates', 'features', 'roles', 'task-fields', 'emoji', 'stickers', 'reports', 'storage', 'github', 'api', 'webhooks', 'custom-pages', 'import', 'export', 'danger']
      const res = {}
      for (const s of pages) {
        await p.goto('/settings/' + s, { waitUntil: 'load' }).catch(() => {})
        await p.waitForTimeout(1600)
        res[s] = await p.evaluate(MEASURE, 'main').then((m) => ({ sizes: m.sizes, weights: m.weights, durs: m.durs, shadows: m.shadows.length, thick: m.thickBorders, small: m.smallCount, unnamed: m.unnamed, of: m.overflow, doc: m.docOverflow, h: m.heads.slice(0, 2) })).catch((e) => ({ err: String(e).slice(0, 60) }))
        res[s].url = await p.evaluate(() => location.pathname)
        if (['general', 'api', 'danger', 'models', 'roles'].includes(s) || w === 390 && ['privacy', 'templates'].includes(s)) await shot('settings-' + s)
      }
      log(`settings-${w}`, res)
    })

    if (I.obj) {
      await step(`objective-${w}`, async () => {
        await go(p, `/objectives?period=${I.period}&objective=${I.obj}`); await p.waitForTimeout(3000); await shot('objective-panel')
        log(`objective-${w}`, await p.evaluate(MEASURE, 'panel'))
        log(`objective-head-${w}`, await p.evaluate(() => [...document.querySelectorAll('[aria-label="Close panel"]')].map((b) => b.getBoundingClientRect().height)))
        const sc = await p.evaluate(() => { const c = document.querySelector('[aria-label="Close panel"]'); let e = c; while (e && !(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (e) { e.scrollTop = 400 } return !!e })
        await p.waitForTimeout(500); await shot('objective-scrolled'); log(`objective-scroller-${w}`, sc)
        await tab('objective', 8)
        await esc('objective', '[aria-label="Close panel"]'); log(`objective-url-after-esc-${w}`, await p.evaluate(() => location.search))
      })
      await step(`kr-${w}`, async () => {
        await go(p, `/objectives?period=${I.period}&result=${I.k1}`); await p.waitForTimeout(3000); await shot('kr-panel')
        log(`kr-${w}`, await p.evaluate(MEASURE, 'panel'))
        await p.evaluate(() => { const c = document.querySelector('[aria-label="Close panel"]'); let e = c; while (e && !(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (e) e.scrollTop = 500 })
        await p.waitForTimeout(500); await shot('kr-scrolled')
        await tab('kr', 10)
        await esc('kr', '[aria-label="Close panel"]'); log(`kr-url-after-esc-${w}`, await p.evaluate(() => location.search))
        // long title and empty
        await go(p, `/objectives?period=${I.period}&result=${I.k3}`); await p.waitForTimeout(2500); await shot('kr-long'); log(`kr-long-${w}`, await p.evaluate(MEASURE, 'panel'))
        await go(p, `/objectives?period=${I.period}&result=${I.k2}`); await p.waitForTimeout(2500); await shot('kr-empty'); log(`kr-empty-${w}`, await p.evaluate(MEASURE, 'panel'))
      })
    }

    await step(`chat-${w}`, async () => {
      await go(p, `/chat/${CH}?thread=${TH}`); await p.waitForTimeout(3000); await shot('chat-thread')
      log(`chat-thread-${w}`, await p.evaluate(MEASURE, 'thread'))
      log(`chat-thread-parts-${w}`, await p.evaluate(() => { const t = document.querySelector('textarea[aria-label="Reply in thread"]'); const b = t.getBoundingClientRect(); return { ta: [Math.round(b.width), Math.round(b.height)], ph: t.placeholder, hint: !!document.body.innerText.match(/Enter to send/), chk: [...document.querySelectorAll('input[type=checkbox]')].map((c) => [c.getBoundingClientRect().width, c.getAttribute('aria-label') || c.parentElement.textContent.trim().slice(0, 30)]) } }))
      if (w === 1440) {
        const msg = p.locator('[class*="group/message"]').filter({ hasText: 'shell thread root' }).first()
        await msg.hover(); await p.waitForTimeout(500); await shot('chat-hover')
        log('chat-hover-actions', await msg.evaluate((m) => [...m.querySelectorAll('button')].map((b) => [b.getAttribute('aria-label'), Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height), getComputedStyle(b.parentElement).opacity])))
        await msg.getByRole('button', { name: 'Add reaction' }).click().catch(() => {}); await p.waitForTimeout(600); await shot('chat-reaction-picker')
        log('chat-picker', await p.evaluate(MEASURE, 'dialog')); await p.keyboard.press('Escape'); await p.waitForTimeout(400)
      }
      await tab('chat', 6)
    })
    await ctx.close()
  }
})

test('thread', async ({ page }) => {
  test.setTimeout(900000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/chat/${CH}?thread=${TH}`); await page.waitForTimeout(3000)
  const ta = page.locator('textarea[aria-label="Reply in thread"]')
  const hdr = () => page.evaluate(() => { const t = document.querySelector('textarea[aria-label="Reply in thread"]'); let p = t; while (p && !(p.getBoundingClientRect().width >= 380 && p.getBoundingClientRect().height > 400)) p = p.parentElement; const h = [...p.querySelectorAll('*')].find((e) => /^Thread$/.test(e.textContent.trim()) && e.children.length === 0); let bar = h; while (bar && bar.parentElement !== p && bar.getBoundingClientRect().height < 30) bar = bar.parentElement; const c = getComputedStyle(bar); const sc = [...p.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); return { bar: Math.round(bar.getBoundingClientRect().height), border: c.borderBottomWidth + ' ' + c.borderBottomColor, shadow: c.boxShadow.slice(0, 50), scrollTop: sc ? Math.round(sc.scrollTop) : null, scrollable: !!sc } })
  const t0 = Date.now()
  for (let i = 13; i <= 13 + (+process.env.UXM_N || 12); i++) { await ta.click(); await ta.fill('UX test ' + DAY + ' shell reply ' + i); await page.keyboard.press('Enter'); await page.waitForTimeout(350) }
  log('thread-12-enter-ms', Date.now() - t0)
  await page.waitForTimeout(800)
  log('thread-header-at-bottom', await hdr()); await page.screenshot({ path: path.join(OUT, 'pw-thread-long-bottom-1440.png') })
  await page.evaluate(() => { const t = document.querySelector('textarea[aria-label="Reply in thread"]'); let p = t; while (p && !(p.getBoundingClientRect().width >= 380 && p.getBoundingClientRect().height > 400)) p = p.parentElement; const sc = [...p.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (sc) sc.scrollTop = 0 })
  await page.waitForTimeout(500); log('thread-header-at-top', await hdr()); await page.screenshot({ path: path.join(OUT, 'pw-thread-long-top-1440.png') })
  // composer growth
  await ta.click()
  const h = []
  for (let n = 1; n <= 8; n++) { await ta.type('line ' + n); h.push(await ta.evaluate((e) => Math.round(e.getBoundingClientRect().height))); await page.keyboard.press('Shift+Enter') }
  log('thread-composer-heights', h); await page.screenshot({ path: path.join(OUT, 'pw-thread-composer-grown-1440.png') })
  await ta.fill('')
  // escape closes and returns focus
  await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  log('thread-esc', await page.evaluate(() => ({ url: location.search, focus: document.activeElement.tagName + ':' + (document.activeElement.textContent || '').slice(0, 30) })))
})

test('cleanchat', async ({ page }) => {
  test.setTimeout(900000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, `/chat/${CH}?thread=${TH}`); await page.waitForTimeout(3000)
  let n = 0
  const mine = () => page.locator('[class*="group/message"]').filter({ hasText: /UX test 2026-12-25 shell (reply|thread root)/ })
  for (let guard = 0; guard < 0; guard++) {
    // replies first (they sit in the thread panel), the root last
    const reply = page.locator('[class*="group/message"]').filter({ hasText: /UX test 2026-12-25 shell reply/ }).last()
    if (!(await reply.count())) break
    await reply.hover(); await reply.getByRole('button', { name: 'More actions' }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await page.waitForTimeout(500); n++
  }
  log('cleanchat-replies', n)
  await page.goto('http://localhost:5275/chat/'+CH); await page.waitForTimeout(3000); const root = page.locator('[class*="group/message"]').filter({ hasText: /UX test 2026-12-25 shell thread root/ }).first()
  if (await root.count()) { await root.hover(); await root.getByRole('button', { name: 'More actions' }).click(); await page.getByRole('menuitem', { name: 'Delete' }).click(); await page.getByRole('button', { name: 'Delete', exact: true }).click(); await page.waitForTimeout(800) }
  log('cleanchat-left', await mine().count())
})

test('clean', async ({ page }) => {
  test.setTimeout(600000)
  test.info().annotations.push({ type: 'expects-failed-requests' })
  const I = ids(); await page.goto('/objectives', { waitUntil: 'load' })
  const r = {}
  for (const k of ['k1', 'k2', 'k3']) if (I[k]) r[k] = (await api(page, 'DELETE', `${I.A}/key-results/${I[k]}`)).status
  if (I.obj) r.obj = (await api(page, 'DELETE', `${I.A}/objectives/${I.obj}`)).status
  log('clean', r)
})
