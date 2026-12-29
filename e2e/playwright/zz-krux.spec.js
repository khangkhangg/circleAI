const { test, go } = require('./helpers')
const fs = require('fs')

const out = 'docs/build/shots-pi/2026-12-17-kr-ux'
fs.mkdirSync(out, { recursive: true })
const log = (name, value) => fs.writeFileSync(`${out}/${name}.json`, JSON.stringify(value, null, 1))
const shot = (page, name, full = false) => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 70, fullPage: full })

// runs in the page: sizes, edges, scroll and motion numbers for the Objectives page
const measure = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right) } }
  const css = (e) => { const c = getComputedStyle(e); return { size: c.fontSize, weight: c.fontWeight, color: c.color, family: c.fontFamily.slice(0, 20) } }
  const main = document.querySelector('main') ?? document.body
  const sizes = {}, dur = {}, radius = {}
  for (const e of main.querySelectorAll('*')) {
    if (!vis(e)) continue
    const c = getComputedStyle(e)
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) sizes[c.fontSize] = (sizes[c.fontSize] ?? 0) + 1
    for (const d of [c.transitionDuration, c.animationDuration]) for (const v of d.split(',')) dur[v.trim()] = (dur[v.trim()] ?? 0) + 1
    radius[c.borderRadius] = (radius[c.borderRadius] ?? 0) + 1
  }
  const h1 = main.querySelector('h1'), h2 = main.querySelector('section h2')
  const sec = main.querySelector('section[aria-label]:not([aria-label^="Where"])')
  const names = [...main.querySelectorAll('button')].filter((b) => /^(People hired|Interviews held|Tasks done in)/.test(b.textContent.trim()))
  const more = [...main.querySelectorAll('button[aria-label^="More for"]')].filter(vis)
  const add = [...main.querySelectorAll('button[aria-label^="Add to"]')].filter(vis)
  const avatars = [...main.querySelectorAll('*')].filter((e) => vis(e) && e.children.length === 0 && /^[A-Z]{2}$/.test(e.textContent.trim()) && e.getBoundingClientRect().width < 50)
  const small = [...document.querySelectorAll('button, a, input, [role=switch], [role=combobox]')].filter(vis).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width < 44 || r.height < 44)
  const sw = Object.fromEntries([...document.querySelectorAll('main, [role=dialog], section[aria-label="Key result"], section[aria-label="Objective"], [aria-label="Key result"], [aria-label="Objective"]')].map((e) => [e.tagName + ':' + (e.getAttribute('aria-label') ?? ''), [e.scrollWidth, e.clientWidth]]))
  const accent = [...main.querySelectorAll('a, button')].filter((e) => vis(e) && e.getBoundingClientRect().top < 1800 && (getComputedStyle(e).textDecorationLine.includes('underline') || /rgb\((37|29|59|47), /.test(getComputedStyle(e).color))).length
  return {
    vw: innerWidth, docScroll: [document.documentElement.scrollWidth, document.documentElement.clientWidth], scroll: sw,
    h1: h1 && { text: h1.textContent.slice(0, 50), ...css(h1), ...box(h1) },
    h2: h2 && { ...css(h2), ...box(h2) },
    objectiveTitle: sec && sec.querySelector('h2 button') && { ...css(sec.querySelector('h2 button')) },
    rowName: names[0] && { ...css(names[0]), ...box(names[0]) },
    fontSizes: sizes, durations: dur, radii: radius,
    moreAtRest: more.length, addAtRest: add.length, accentAtRest: accent,
    moreRight: more.slice(0, 6).map((e) => box(e).r), moreSize: more[0] && box(more[0]),
    addSize: add[0] && box(add[0]),
    avatarX: avatars.slice(0, 8).map((e) => [e.textContent, box(e).x, box(e).r]),
    nameX: names.slice(0, 6).map((e) => box(e).x),
    smallTargets: small.length, smallSample: small.slice(0, 12).map(({ e, r }) => `${e.tagName}:${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 24)}:${Math.round(r.width)}x${Math.round(r.height)}`),
    sections: [...main.querySelectorAll('section[aria-label]')].slice(0, 5).map((s) => box(s)),
    rowsPerSection: [...main.querySelectorAll('section[aria-label]')].slice(0, 6).map((s) => s.querySelectorAll('button[aria-label^="More for"]').length),
    pageHeight: main.scrollHeight,
  }
}

for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
  test(`kr-ux visual ${w}`, async ({ page }) => {
    test.setTimeout(600000)
    await page.setViewportSize({ width: w, height: h })
    await go(page, '/objectives')
    await page.waitForTimeout(1500)
    await shot(page, `objectives-${w}-first`)
    const m = { rest: await page.evaluate(measure) }
    // whole scroll area in one picture
    const big = await page.evaluate(() => (document.querySelector('main')?.scrollHeight ?? 3000))
    await page.setViewportSize({ width: w, height: Math.min(big + 120, 4200) })
    await page.waitForTimeout(500)
    await shot(page, `objectives-${w}-whole`)
    await page.setViewportSize({ width: w, height: h })
    // open one typed key result with history
    await page.getByRole('button', { name: 'PW sim Booking conversion in percent' }).first().click()
    await page.waitForTimeout(800)
    await shot(page, `kr-panel-${w}`)
    m.panel = await page.evaluate(measure)
    m.panelBox = await page.evaluate(() => { const p = document.querySelector('[aria-label="Key result"]'); const r = p?.getBoundingClientRect(); return r && { x: r.x, w: r.width, h: r.height, scroll: [p.scrollWidth, p.clientWidth] } })
    m.panelRows = await page.evaluate(() => { const p = document.querySelector('[aria-label="Key result"]'); return [...p.querySelectorAll('label, input, button, [role=combobox], h2, h3, p')].filter((e) => e.getBoundingClientRect().width).map((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return `${e.tagName}|${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 28)}|x${Math.round(r.x)} y${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}|${c.fontSize}/${c.fontWeight}` }) })
    await page.evaluate(() => document.querySelector('[aria-label="Key result"]')?.scrollTo(0, 99999))
    await shot(page, `kr-panel-${w}-bottom`)
    log(`measure-${w}`, m)
  })
}

// ---- part 2: every action, on data named "UX test 2026-12-17 ..." only ----
const U = 'UX test 2026-12-17'
const notes = []
const step = async (name, fn) => { const t = Date.now(); try { const v = await fn(); notes.push({ name, ms: Date.now() - t, v }) } catch (e) { notes.push({ name, ms: Date.now() - t, error: String(e.message).split('\n')[0].slice(0, 200) }) } }
const focusInfo = (page) => page.evaluate(() => { const e = document.activeElement; if (!e) return null; const c = getComputedStyle(e); return { tag: e.tagName, name: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40), outline: c.outlineWidth + ' ' + c.outlineStyle + ' ' + c.outlineColor, shadow: c.boxShadow.replace(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px,? ?/g, '').slice(0, 120) } })
test.use({ actionTimeout: 10000 })
const panelOf = (page) => page.locator('[aria-label="Key result"], [aria-label="Objective"]').last()

test('kr-ux actions', async ({ page }) => {
  test.setTimeout(900000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/objectives')
  await page.waitForTimeout(1500)

  await step('tab order and focus ring', async () => {
    const seq = []
    await page.locator('body').click({ position: { x: 700, y: 5 } })
    for (let i = 0; i < 45; i++) { await page.keyboard.press('Tab'); seq.push(await focusInfo(page)) }
    await shot(page, 'k01-tab-focus')
    return seq.map((s) => s && `${s.tag}|${s.name}|${s.outline}|${s.shadow}`)
  })

  await step('contrast pairs', () => page.evaluate(() => {
    const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
    const rgb = (s) => (s.match(/[\d.]+/g) ?? []).map(Number)
    const bgOf = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.9) return c.slice(0, 3) } return [255, 255, 255] }
    const seen = {}
    for (const e of document.querySelectorAll('body *')) {
      if (e.closest('nav') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
      const fg = rgb(getComputedStyle(e).color).slice(0, 3), bg = bgOf(e)
      const key = fg.join() + '/' + bg.join()
      if (seen[key]) continue
      const a = lum(fg), b = lum(bg)
      seen[key] = { sample: e.textContent.trim().slice(0, 30), size: getComputedStyle(e).fontSize, ratio: +(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)) }
    }
    return Object.values(seen).sort((x, y) => x.ratio - y.ratio).slice(0, 8)
  }))

  await step('reduced motion durations', async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await go(page, '/objectives')
    const d = await page.evaluate(() => { const s = {}; for (const e of document.querySelectorAll('*')) { const c = getComputedStyle(e); for (const v of (c.transitionDuration + ',' + c.animationDuration).split(',')) s[v.trim()] = (s[v.trim()] ?? 0) + 1 } return s })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    return d
  })

  await step('hover row', async () => {
    const row = page.locator('section[aria-label="Verify test objective"] [aria-label^="More for Tasks done in a milestone"]').first()
    const before = await row.evaluate((e) => { const r = e.closest('div[class*="border-b"]'); return r && getComputedStyle(r).backgroundColor })
    await row.hover()
    await shot(page, 'k02-hover-row')
    const after = await row.evaluate((e) => { const r = e.closest('div[class*="border-b"]'); return r && getComputedStyle(r).backgroundColor })
    const nm = page.getByRole('button', { name: 'Tasks done in a project' }).first()
    const cursor = await nm.evaluate((e) => getComputedStyle(e).cursor)
    return { before, after, cursor }
  })

  await step('new objective: Esc cancels', async () => {
    await page.getByRole('button', { name: 'New objective' }).first().click()
    const f = await focusInfo(page)
    await shot(page, 'k03-new-objective-form')
    await page.keyboard.press('Escape')
    return { focusOnOpen: f, formGone: await page.getByLabel('Objective name').count() === 0 }
  })

  await step('new objective: create with Enter', async () => {
    if (await page.getByRole('region', { name: `${U} objective`, exact: true }).count()) return 'exists'
    await page.getByRole('button', { name: 'New objective' }).first().click()
    await page.getByLabel('Objective name').fill(`${U} objective`)
    const t = Date.now()
    await page.keyboard.press('Enter')
    await page.getByRole('region', { name: `${U} objective` }).waitFor({ timeout: 10000 })
    const ms = Date.now() - t
    await page.waitForTimeout(600)
    await shot(page, 'k04-objective-created')
    return { ms, panelOpen: await page.getByRole('region', { name: 'Objective', exact: true }).count(), focus: await focusInfo(page) }
  })

  await step('objective panel full', async () => {
    if (!(await page.getByRole('region', { name: 'Objective', exact: true }).count())) { await page.getByRole('button', { name: `More for ${U} objective` }).click(); await page.getByRole('menuitem', { name: 'Details' }).click(); await page.waitForTimeout(800) }
    await shot(page, 'k04b-objective-panel')
    const p = page.getByRole('region', { name: 'Objective', exact: true }).last()
    return p.evaluate((e) => ({ scroll: [e.scrollWidth, e.clientWidth, e.scrollHeight], text: e.innerText.slice(0, 200), toggles: e.querySelectorAll('[role=switch]').length, h2: e.querySelector('h2')?.textContent ?? 'none', hasComments: /comment/i.test(e.innerText) }))
  })

  await step('rename objective inline in panel (blur saves)', async () => {
    const inp = page.getByRole('region', { name: 'Objective', exact: true }).last().getByLabel('Name')
    await inp.fill(`${U} objective renamed`)
    await page.locator('h1').click()
    await page.waitForTimeout(1200)
    await shot(page, 'k05-objective-renamed')
    return { sectionRenamed: await page.getByRole('region', { name: `${U} objective renamed` }).count() }
  })

  await step('Esc on panel', async () => {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
    return { panelOpen: await page.getByRole('region', { name: 'Objective', exact: true }).count(), focus: await focusInfo(page) }
  })

  await step('add key result with plus', async () => {
    const t = Date.now()
    await page.getByRole('button', { name: `Add to ${U} objective renamed` }).click()
    await page.getByRole('region', { name: 'Key result', exact: true }).waitFor({ timeout: 10000 })
    const ms = Date.now() - t
    await page.waitForTimeout(500)
    await shot(page, 'k06-new-key-result')
    return { ms, focus: await focusInfo(page), title: await page.getByRole('region', { name: 'Key result', exact: true }).locator('h2').innerText() }
  })

  await step('edit key result fields, Enter in Name saves?', async () => {
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    await p.getByLabel('Name').fill(`${U} Bookings by phone`)
    await p.getByLabel('Start').fill('0')
    await p.getByLabel('Target').fill('40')
    await p.getByLabel('Name').press('Enter')
    await page.waitForTimeout(1500)
    await shot(page, 'k07-kr-enter-in-name')
    return { rowSaved: await page.getByRole('button', { name: `${U} Bookings by phone` }).count(), heading: await p.locator('h2').innerText(), toasts: await page.locator('[data-sonner-toast]').allInnerTexts() }
  })

  await step('unit select options', async () => {
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    await p.getByRole('combobox', { name: 'Unit' }).click()
    const opts = await page.getByRole('option').allInnerTexts()
    await shot(page, 'k08-unit-menu')
    await page.keyboard.press('Escape')
    return opts
  })

  await step('due date picker', async () => {
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    await p.getByRole('button', { name: 'Due date' }).click()
    await page.waitForTimeout(400)
    await shot(page, 'k09-due-date')
    const txt = await page.locator('[role=dialog], [role=listbox], [data-radix-popper-content-wrapper]').last().innerText().catch(() => 'none')
    await page.keyboard.press('Escape')
    return { txt: txt.slice(0, 200) }
  })

  await step('check-in: type value, Enter', async () => {
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    await p.getByLabel('New value').fill('12')
    const t = Date.now()
    await p.getByLabel('New value').press('Enter')
    await page.getByText(/is now 12/).first().waitFor({ timeout: 10000 })
    const ms = Date.now() - t
    await shot(page, 'k10-checkin-toast')
    return { ms, toast: await page.locator('[data-sonner-toast]').allInnerTexts(), history: await p.locator('h3').allInnerTexts(), valueField: await p.getByLabel('New value').inputValue() }
  })

  await step('check-in toast Undo', async () => {
    await page.getByRole('button', { name: 'Undo' }).first().click()
    await page.waitForTimeout(1200)
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    return { history: await p.innerText().then((t) => t.slice(t.indexOf('Pace') > 0 ? 0 : 0, 400)) }
  })

  await step('check-in with note, via bottom Save only', async () => {
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    await p.getByLabel('New value').fill('18')
    await p.getByRole('textbox', { name: 'Note, optional' }).click()
    await page.keyboard.type('Called three clinics')
    await shot(page, 'k11-checkin-typed')
    const btns = await p.getByRole('button').allInnerTexts()
    await p.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(1500)
    await shot(page, 'k12-checkin-saved')
    return { btns, toast: await page.locator('[data-sonner-toast]').allInnerTexts(), history: await p.locator('p.text-sm').allInnerTexts() }
  })

  await step('row inline edit: click Actual', async () => {
    await page.keyboard.press('Escape')
    const cell = page.getByRole('button', { name: new RegExp(`Actual value of ${U} Bookings by phone`) })
    const label = await cell.getAttribute('aria-label')
    await cell.click()
    await page.waitForTimeout(400)
    const f = await focusInfo(page)
    await shot(page, 'k13-row-edit')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    const afterEsc = await page.locator(`input[aria-label="${U} Bookings by phone"]`).count()
    return { label, focusOnOpen: f, inputAfterEsc: afterEsc }
  })

  await step('row inline edit: type and blur', async () => {
    const cell = page.getByRole('button', { name: new RegExp(`Actual value of ${U} Bookings by phone`) })
    await cell.click()
    await page.keyboard.type('21')
    await page.locator('h1').click()
    await page.waitForTimeout(1200)
    return { toast: await page.locator('[data-sonner-toast]').allInnerTexts(), rowText: await page.getByRole('region', { name: `${U} objective renamed` }).innerText() }
  })

  await step('row menu by keyboard', async () => {
    const m = page.getByRole('button', { name: `More for ${U} Bookings by phone` })
    await m.focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    const items = await page.getByRole('menuitem').allInnerTexts()
    await shot(page, 'k14-row-menu')
    await page.keyboard.press('ArrowDown')
    const f1 = await focusInfo(page)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    return { items, firstFocus: f1, focusAfterEsc: await focusInfo(page) }
  })

  await step('right click row', async () => {
    await page.getByRole('button', { name: `${U} Bookings by phone`, exact: true }).first().click({ button: 'right' })
    await page.waitForTimeout(300)
    const n = await page.getByRole('menuitem').count()
    await page.keyboard.press('Escape')
    return { menuItems: n }
  })

  await step('long and Vietnamese names', async () => {
    await page.getByRole('button', { name: `Add to ${U} objective renamed` }).click()
    await page.getByRole('region', { name: 'Key result', exact: true }).waitFor()
    const p = page.getByRole('region', { name: 'Key result', exact: true }).last()
    await p.getByLabel('Name').fill(`${U} Đặt lịch khám cho bệnh nhân mới qua điện thoại và ứng dụng di động trong vòng 24 giờ kể từ khi đăng ký tài khoản`)
    await p.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(1500)
    await shot(page, 'k15-long-name-1440')
    const r = await page.getByRole('region', { name: `${U} objective renamed` }).evaluate((s) => [...s.querySelectorAll('button')].filter((b) => /Đặt lịch/.test(b.textContent)).map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, sw: b.scrollWidth, cw: b.clientWidth, ws: getComputedStyle(b).whiteSpace, ov: getComputedStyle(b).textOverflow, title: b.title } }))
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(600)
    await shot(page, 'k16-long-name-390-panel')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Close panel' }).click().catch(() => {})
    await page.waitForTimeout(400)
    await page.getByRole('region', { name: `${U} objective renamed` }).scrollIntoViewIfNeeded()
    await shot(page, 'k17-long-name-390-list')
    const sw = await page.evaluate(() => [...document.querySelectorAll('main, section')].map((e) => [e.getAttribute('aria-label'), e.scrollWidth, e.clientWidth]).filter(([, a, b]) => a > b).slice(0, 5))
    await page.setViewportSize({ width: 1440, height: 900 })
    return { r, overflow390: sw }
  })

  await step('search finds Vietnamese', async () => {
    await page.keyboard.press('Control+k')
    await page.waitForTimeout(300)
    await page.keyboard.type('Đặt lịch')
    await page.waitForTimeout(1500)
    await shot(page, 'k18-search-viet')
    const t = await page.locator('[role=dialog]').last().innerText().catch(() => '')
    await page.keyboard.press('Escape')
    return t.slice(0, 300)
  })

  await step('delete key result by menu, Undo toast', async () => {
    await page.reload()
    await page.waitForTimeout(1500)
    const m = page.getByRole('button', { name: `More for ${U} Bookings by phone` })
    await m.click()
    await page.getByRole('menuitem', { name: /Delete key result/ }).click()
    const t = Date.now()
    await page.getByRole('button', { name: `${U} Bookings by phone`, exact: true }).waitFor({ state: 'detached', timeout: 5000 })
    const gone = Date.now() - t
    await shot(page, 'k19-delete-toast')
    const toast = await page.locator('[data-sonner-toast]').allInnerTexts()
    await page.getByRole('button', { name: 'Undo' }).first().click()
    await page.getByRole('button', { name: `${U} Bookings by phone`, exact: true }).waitFor({ timeout: 8000 })
    return { goneMs: gone, toast, restored: true }
  })

  await step('Ctrl+Z after delete', async () => {
    await page.getByRole('button', { name: `More for ${U} Bookings by phone` }).click()
    await page.getByRole('menuitem', { name: /Delete key result/ }).click()
    await page.waitForTimeout(800)
    await page.locator('body').click({ position: { x: 700, y: 5 } })
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(1500)
    return { backWithCtrlZ: await page.getByRole('button', { name: `${U} Bookings by phone`, exact: true }).count() }
  })

  await step('shortcut keys on page', async () => {
    const res = {}
    for (const k of ['?', 'c', 'n', 'j', 'x']) { await page.locator('body').click({ position: { x: 700, y: 5 } }); await page.keyboard.press(k); await page.waitForTimeout(400); res[k] = { dialogs: await page.locator('[role=dialog]').count(), focus: (await focusInfo(page))?.name }; await page.keyboard.press('Escape') }
    return res
  })

  await step('slow network skeleton', async () => {
    await page.route('**/planning/**objectives**', async (r) => { await new Promise((x) => setTimeout(x, 3000)); await r.continue() })
    await page.goto('/objectives')
    await page.waitForTimeout(150)
    await shot(page, 'k20-skeleton-150ms')
    await page.waitForTimeout(1000)
    await shot(page, 'k21-skeleton-1s')
    await page.waitForTimeout(3000)
    await page.unroute('**/planning/**objectives**')
  })

  await step('error state', async () => {
    await page.route('**/planning/**objectives**', (r) => r.abort())
    await page.goto('/objectives')
    await page.waitForTimeout(3500)
    await shot(page, 'k22-error')
    const txt = await page.locator('main').innerText()
    await page.unroute('**/planning/**objectives**')
    return txt.slice(0, 300)
  })

  await step('empty period', async () => {
    await go(page, '/objectives?period=2030-Q1')
    await page.waitForTimeout(1200)
    await shot(page, 'k23-empty-period')
    return (await page.locator('main').innerText()).slice(0, 400)
  })

  await step('period list', async () => {
    await go(page, '/objectives')
    await page.getByRole('combobox', { name: 'Period' }).click()
    const o = await page.getByRole('option').allInnerTexts()
    await page.keyboard.press('Escape')
    return o
  })

  await step('close quarter dialog', async () => {
    await page.getByRole('button', { name: 'Close' }).first().click()
    await page.waitForTimeout(500)
    await shot(page, 'k24-close-quarter')
    const t = await page.locator('[role=dialog]').innerText().catch(() => 'none')
    await page.keyboard.press('Escape')
    return t.slice(0, 300)
  })

  // cleanup: delete every objective named UX test 2026-12-17 ...
  await step('cleanup', async () => {
    await go(page, '/objectives')
    let n = 0
    for (let i = 0; i < 5; i++) {
      const sec = page.locator(`section[aria-label^="${U}"]`).first()
      if (!(await sec.count())) break
      await sec.getByRole('button', { name: /^More for UX test/ }).first().click()
      await page.getByRole('menuitem', { name: 'Delete objective' }).click()
      await page.waitForTimeout(1200)
      n++
    }
    await page.waitForTimeout(500)
    return { deleted: n, left: await page.locator(`section[aria-label^="${U}"]`).count() }
  })

  log('actions', notes)
})

// ---- part 3: follow-up probes ----
test('kr-ux probes', async ({ page }) => {
  test.setTimeout(600000)
  const P = `${U} probe`
  const found = []
  const t3 = async (name, fn) => { const t = Date.now(); try { found.push({ name, ms: Date.now() - t, v: await fn() }) } catch (e) { found.push({ name, ms: Date.now() - t, error: String(e.message).split('\n')[0].slice(0, 160) }) } }
  const api = []
  page.on('response', (r) => { if (/\/(ai|planning)\/.*(objectives|key-results|check-ins)/.test(r.url())) { const t = r.request().timing(); api.push(`${r.request().method()} ${r.url().replace(/.*\/workspaces\/[^/]+/, '')} ${r.status()} ${Math.round(t.responseEnd)}ms`) } })
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page, '/objectives')
  await page.waitForTimeout(1000)
  const reg = (n) => page.getByRole('region', { name: n, exact: true })
  const kr = () => page.getByRole('region', { name: 'Key result', exact: true })

  await t3('landmarks', () => page.evaluate(() => ({ main: document.querySelectorAll('main, [role=main]').length, hash: document.getElementById('main')?.tagName, h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.slice(0, 30)) })))

  await t3('create objective: feedback while waiting', async () => {
    await page.getByRole('button', { name: 'New objective' }).first().click()
    await page.getByLabel('Objective name').fill(P)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    await shot(page, 'p01-after-enter-300ms')
    const early = await reg(P).count()
    await reg(P).waitFor({ timeout: 15000 })
    await page.waitForTimeout(800)
    await shot(page, 'p02-after-created')
    return { visibleAt300ms: early, panelOpen: await page.getByRole('region', { name: 'Objective', exact: true }).count(), formStillThere: await page.getByLabel('Objective name').count(), scrollY: await page.evaluate(() => document.querySelector('main')?.scrollTop ?? document.scrollingElement.scrollTop), inView: await reg(P).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight }) }
  })

  await t3('add key result and open', async () => {
    await reg(P).scrollIntoViewIfNeeded()
    const t = Date.now()
    await page.getByRole('button', { name: `Add to ${P}` }).click()
    await kr().waitFor({ timeout: 20000 })
    return { ms: Date.now() - t, focus: await focusInfo(page) }
  })

  await t3('long Vietnamese name, Save button', async () => {
    const long = `${U} Đặt lịch khám cho bệnh nhân mới qua điện thoại và ứng dụng di động trong vòng 24 giờ kể từ khi đăng ký tài khoản`
    await kr().getByLabel('Name').fill(long)
    await kr().getByLabel('Target').fill('40')
    await kr().getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(2500)
    await shot(page, 'p03-long-name-1440')
    const row = await page.getByRole('button', { name: long, exact: true }).first().evaluate((b) => { const r = b.getBoundingClientRect(); const c = getComputedStyle(b); return { w: Math.round(r.width), h: Math.round(r.height), ws: c.whiteSpace, ov: c.textOverflow, title: b.title, sw: b.scrollWidth, cw: b.clientWidth } }).catch((e) => 'row not found')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(800)
    await shot(page, 'p04-long-name-390-panel')
    const panel = await kr().evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth, h2: e.querySelector('h2')?.getBoundingClientRect().height }))
    await page.getByRole('button', { name: 'Close panel' }).click()
    await page.waitForTimeout(500)
    await page.getByRole('button', { name: long, exact: true }).first().scrollIntoViewIfNeeded()
    await shot(page, 'p05-long-name-390-list')
    const over = await page.evaluate(() => [...document.querySelectorAll('section')].map((s) => [s.getAttribute('aria-label'), s.scrollWidth, s.clientWidth]).filter(([, a, b]) => a > b).slice(0, 4))
    const rect = await page.getByRole('button', { name: long, exact: true }).first().evaluate((b) => { const r = b.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height) } })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.waitForTimeout(500)
    return { row, panel, over, rect }
  })

  await t3('inline edit: Enter saves, blur?', async () => {
    const cell = page.getByRole('button', { name: new RegExp(`Actual value of ${U} Đặt lịch`) })
    await cell.click()
    await page.keyboard.type('21')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(2500)
    const afterEnter = await reg(P).innerText()
    await shot(page, 'p06-inline-after-enter')
    await page.getByRole('button', { name: new RegExp(`Actual value of ${U} Đặt lịch`) }).click()
    await page.keyboard.type('22')
    await page.locator('h1').click()
    await page.waitForTimeout(2500)
    const afterBlur = await reg(P).innerText()
    const stillEditing = await page.locator('input[aria-label^="UX test 2026-12-17 Đặt"]').count()
    return { afterEnter: afterEnter.slice(0, 160), afterBlur: afterBlur.slice(0, 160), stillEditing, toasts: await page.locator('[data-sonner-toast]').allInnerTexts() }
  })

  await t3('delete, Undo, delete again, Ctrl+Z, toasts', async () => {
    const m = () => page.getByRole('button', { name: new RegExp(`More for ${U} Đặt lịch`) })
    await m().click(); await page.getByRole('menuitem', { name: /Delete key result/ }).click()
    await page.waitForTimeout(600)
    await shot(page, 'p07-delete-toast')
    await page.getByRole('button', { name: 'Undo' }).first().click()
    await page.waitForTimeout(2000)
    await m().click(); await page.getByRole('menuitem', { name: /Delete key result/ }).click()
    await page.waitForTimeout(600)
    await page.locator('body').click({ position: { x: 700, y: 5 } })
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(2500)
    await shot(page, 'p08-after-ctrl-z')
    return { toasts: await page.locator('[data-sonner-toast]').allInnerTexts(), back: await m().count(), api: api.slice(-8) }
  })

  await t3('error state text', async () => {
    await page.route('**/*objectives?period*', (r) => r.abort())
    await page.goto('/objectives')
    await page.waitForTimeout(9000)
    await shot(page, 'p09-error')
    const txt = await page.locator('body').innerText()
    await page.unroute('**/*objectives?period*')
    return txt.slice(txt.indexOf('Objectives') > 0 ? 0 : 0).replace(/\n+/g, ' | ').slice(-400)
  })

  await t3('closed quarter dialog', async () => {
    await go(page, '/objectives?period=2026-Q3')
    await page.waitForTimeout(1200)
    await shot(page, 'p10-q3-2026')
    const b = page.getByRole('button', { name: /^Close/ }).first()
    if (!(await b.count())) return 'no close button: ' + (await page.locator('h1').innerText())
    await b.click()
    await page.waitForTimeout(600)
    await shot(page, 'p11-close-quarter-dialog')
    const t = await page.getByRole('dialog').innerText().catch(() => 'no dialog')
    await page.keyboard.press('Escape')
    return t.slice(0, 500)
  })

  await t3('shortcut list', async () => {
    await go(page, '/objectives')
    await page.locator('body').click({ position: { x: 700, y: 5 } })
    await page.keyboard.press('?')
    await page.waitForTimeout(500)
    await shot(page, 'p12-keys-dialog')
    const t = await page.getByRole('dialog').innerText().catch(() => 'none')
    await page.keyboard.press('Escape')
    return t.replace(/\n+/g, ' | ').slice(0, 600)
  })

  await t3('cleanup', async () => {
    await go(page, '/objectives')
    let n = 0
    for (let i = 0; i < 5; i++) {
      const sec = page.locator(`section[aria-label^="${U}"]`).first()
      if (!(await sec.count())) break
      await sec.getByRole('button', { name: /^More for UX test/ }).first().click()
      await page.getByRole('menuitem', { name: 'Delete objective' }).click()
      await page.waitForTimeout(1500)
      n++
    }
    return { deleted: n, left: await page.locator(`section[aria-label^="${U}"]`).count(), api: api.slice(-6) }
  })
  log('probes', found)
})
