// Objectives header and row columns line up. Read only. Run: sh e2e/playwright/run.sh zz-objectives-align
const fs = require('fs')
const path = require('path')
const { test, expect } = require('./helpers')

const out = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-objectives')

for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
  test('objectives columns ' + w, async ({ page }) => {
    fs.mkdirSync(out, { recursive: true })
    await page.setViewportSize({ width: w, height: h })
    await page.goto('http://localhost:5275/objectives', { timeout: 120000 })
    await page.getByRole('heading').first().waitFor({ timeout: 90000 })
    await page.locator('[data-objective]').first().waitFor({ timeout: 90000 })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: path.join(out, `align-${w}.png`) })
    const info = await page.evaluate(() => {
      const x = (e) => Math.round(e.getBoundingClientRect().x)
      const r = (e) => Math.round(e.getBoundingClientRect().right)
      const cols = {}
      document.querySelectorAll('[data-col]').forEach((e) => {
        if (!e.checkVisibility() || !e.getBoundingClientRect().width) return
        const k = e.dataset.col
        const kind = e.closest('[data-head]') ? 'head' : e.closest('[data-result]') ? 'result' : 'objective'
        ;((cols[k] ??= {})[kind] ??= []).push([x(e), r(e)])
      })
      const spread = {}
      for (const k in cols) {
        const left = Object.values(cols[k]).flat().map((p) => p[0])
        const right = Object.values(cols[k]).flat().map((p) => p[1])
        spread[k] = { left: Math.max(...left) - Math.min(...left), right: Math.max(...right) - Math.min(...right) }
      }
      const rows = [...document.querySelectorAll('[data-result]')].slice(0, 6)
      const heights = rows.map((e) => Math.round(e.getBoundingClientRect().height))
      const firstY = Math.round(document.querySelector('[data-result]')?.getBoundingClientRect().y ?? 0)
      return { spread, cols, heights, firstY, scroll: [document.documentElement.scrollWidth, document.documentElement.clientWidth] }
    })
    fs.writeFileSync(path.join(out, `align-${w}.json`), JSON.stringify(info, null, 1))
    // the same column starts at one x (within 1 px) on the header, objective rows and key result rows
    if (w >= 1024) for (const k in info.spread) if (k !== 'setby') expect.soft(info.spread[k].left, `${k} left edge at ${w}`).toBeLessThanOrEqual(1)
    if (w === 1440) expect.soft(info.firstY, 'first key result row starts at y 200 or less').toBeLessThanOrEqual(200)
    expect.soft(info.scroll[0], 'no sideways scroll').toBeLessThanOrEqual(info.scroll[1])
  })
}

// Audit of C01 to C93 that the Pi build lets us measure. Writes audit-1440.json. Only "UX test" data is made, and it is deleted.
test('objectives audit 1440', async ({ page }) => {
  test.setTimeout(300000)
  fs.mkdirSync(out, { recursive: true })
  const r = {}
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:5275/objectives', { timeout: 120000 })
  await page.locator('[data-objective]').first().waitFor({ timeout: 90000 })
  await page.waitForTimeout(1500)
  const step = async (name, fn) => { try { r[name] = await fn() } catch (e) { r[name] = 'ERROR ' + String(e.message).slice(0, 160) } }
  await step('static', () => page.evaluate(() => {
    const main = document.querySelector('main') || document.body
    const all = [...main.querySelectorAll('*')].filter((e) => e.checkVisibility())
    const uniq = (f) => [...new Set(all.map(f))]
    const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
    const rows = [...document.querySelectorAll('[data-result]')]
    const h1 = document.querySelector('h1')
    const first = rows[0]?.getBoundingClientRect()
    const iconOnly = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && !b.textContent.trim() && !b.getAttribute('aria-label') && !b.title).length
    const more = [...document.querySelectorAll('button[aria-label^="More for"]')].map((b) => getComputedStyle(b).opacity)
    return {
      fontSizes: [...new Set(text.map((e) => getComputedStyle(e).fontSize))],
      weights: [...new Set(text.map((e) => getComputedStyle(e).fontWeight))],
      shadows: uniq((e) => getComputedStyle(e).boxShadow).filter((x) => x !== 'none'),
      borderWidths: uniq((e) => getComputedStyle(e).borderTopWidth + '/' + getComputedStyle(e).borderBottomWidth),
      durations: uniq((e) => getComputedStyle(e).transitionDuration + ' ' + getComputedStyle(e).animationDuration),
      easings: uniq((e) => getComputedStyle(e).transitionTimingFunction),
      rowHeights: rows.slice(0, 12).map((e) => Math.round(e.getBoundingClientRect().height)),
      h1: h1 && [h1.textContent.slice(0, 50), getComputedStyle(h1).fontSize, getComputedStyle(h1).fontWeight],
      firstRowY: first && Math.round(first.y),
      headerBlock: (() => { const h = document.querySelector('[data-head]'); return h && Math.round(h.getBoundingClientRect().bottom) })(),
      iconOnlyNoName: iconOnly,
      moreOpacityAtRest: [...new Set(more)],
      objectives: document.querySelectorAll('[data-objective]').length,
      rowsPerObjective: [...document.querySelectorAll('[data-objective]')].map((o) => o.querySelectorAll('[data-result]').length),
      docHeight: document.documentElement.scrollHeight,
      mainScroll: [...document.querySelectorAll('main, [role=dialog]')].map((e) => [e.tagName, e.scrollWidth, e.clientWidth]),
    }
  }))
  await step('keys', async () => {
    const o = {}
    const cur = () => page.evaluate(() => !!document.querySelector('[data-cursor]'))
    await page.mouse.click(700, 150)
    await page.keyboard.press('j'); o.j = await cur()
    await page.keyboard.press('k'); o.k = await cur()
    await page.keyboard.press('j')
    await page.keyboard.press('Enter'); await page.waitForTimeout(500); o.enterOpensPanel = await page.locator('[data-panel]').count()
    await page.screenshot({ path: path.join(out, 'audit-peek-1440.png') })
    o.panelWidth = await page.locator('[data-panel]').first().evaluate((e) => Math.round(e.getBoundingClientRect().width)).catch(() => null)
    o.rowsWithPanel = await page.evaluate(() => [...document.querySelectorAll('[data-result]')].slice(0, 6).map((e) => Math.round(e.getBoundingClientRect().height)))
    await page.keyboard.press('Escape'); await page.waitForTimeout(300); o.escCloses = (await page.locator('[data-panel]').count()) === 0
    await page.keyboard.press('x'); await page.waitForTimeout(200); o.x = await page.getByText(/selected/).count()
    await page.keyboard.press('Escape')
    await page.keyboard.press('/'); await page.waitForTimeout(200); o.slashFocus = await page.evaluate(() => !!document.activeElement?.closest('[data-filter-bar]'))
    await page.keyboard.press('Escape'); await page.locator('body').click({ position: { x: 700, y: 20 } })
    await page.keyboard.press('c'); await page.waitForTimeout(300); o.cOpensForm = await page.locator('input[name=name]').count()
    await page.keyboard.press('Escape'); await page.waitForTimeout(200)
    o.cEscCloses = await page.locator('input[name=name]').count()
    await page.keyboard.type('?'); await page.waitForTimeout(400); o.helpDialog = await page.getByRole('dialog').count()
    await page.screenshot({ path: path.join(out, 'audit-help-1440.png') })
    await page.keyboard.press('Escape')
    return o
  })
  await step('palette', async () => {
    await page.keyboard.press('Control+k'); await page.waitForTimeout(500)
    const items = await page.getByRole('option').allTextContents()
    await page.screenshot({ path: path.join(out, 'audit-palette-1440.png') })
    await page.keyboard.press('Escape')
    return items.slice(0, 12)
  })
  await step('collapse', async () => {
    const chev = page.locator('[data-objective] button[aria-expanded]').first()
    await chev.click(); await page.waitForTimeout(300)
    const before = await chev.getAttribute('aria-expanded')
    await page.reload({ timeout: 120000 }); await page.locator('[data-objective]').first().waitFor({ timeout: 90000 }); await page.waitForTimeout(1000)
    const after = await page.locator('[data-objective] button[aria-expanded]').first().getAttribute('aria-expanded')
    await page.locator('[data-objective] button[aria-expanded]').first().click()
    return { before, afterReload: after }
  })
  await step('focus', async () => {
    const o = []
    await page.locator('body').click({ position: { x: 700, y: 20 } })
    for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); o.push(await page.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return [(a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 24), c.outlineWidth, c.boxShadow.slice(0, 30)] })) }
    return o
  })
  await step('write', async () => {
    const name = 'UX test 2026-12-23 objective'
    await page.getByRole('button', { name: /New objective/ }).first().click()
    const input = page.locator('input[name=name]')
    await input.fill(name)
    const t0 = Date.now()
    await input.press('Enter')
    await page.locator(`[data-objective] >> text=${name}`).first().waitFor({ timeout: 5000 })
    const shownMs = Date.now() - t0
    const section = page.locator('[data-objective]', { hasText: name })
    await section.hover()
    await section.getByRole('button', { name: /More for/ }).first().click()
    await page.getByRole('menuitem', { name: /Delete objective/ }).click()
    await page.waitForTimeout(500)
    const undo = await page.getByRole('button', { name: /Undo/ }).count()
    await page.screenshot({ path: path.join(out, 'audit-delete-toast-1440.png') })
    return { shownMs, undoToast: undo }
  })
  await step('leftover', async () => { await page.waitForTimeout(8000); await page.reload(); await page.waitForTimeout(3000); return page.getByText('UX test 2026-12-23 objective').count() })
  fs.writeFileSync(path.join(out, 'audit-1440.json'), JSON.stringify(r, null, 1))
})

// Removes any "UX test 2026-12-23" objective left behind. Run: sh e2e/playwright/run.sh zz-objectives-align -g cleanup
test('objectives audit cleanup', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:5275/objectives', { timeout: 120000 })
  await page.locator('[data-objective]').first().waitFor({ timeout: 90000 })
  for (let i = 0; i < 5; i++) {
    const section = page.locator('[data-objective]', { hasText: 'UX test 2026-12-23 objective' })
    if (!(await section.count())) break
    await section.first().hover()
    await section.first().getByRole('button', { name: /More for/ }).first().click()
    await page.getByRole('menuitem', { name: /Delete objective/ }).click()
    await page.waitForTimeout(8000)
    await page.reload(); await page.locator('[data-objective]').first().waitFor({ timeout: 90000 })
  }
  expect(await page.getByText('UX test 2026-12-23 objective').count()).toBe(0)
})

// RC06: "?" and "e" on the deployed page. Run: sh e2e/playwright/run.sh zz-objectives-align -g keys
test('objectives keys question and e', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:5275/objectives', { timeout: 120000 })
  await page.locator('[data-objective]').first().waitFor({ timeout: 90000 })
  await page.waitForTimeout(1500)
  const o = {}
  o.activeBefore = await page.evaluate(() => document.activeElement?.tagName)
  await page.keyboard.press('Shift+Slash'); await page.waitForTimeout(500)
  o.helpWithCode = await page.getByRole('dialog').count()
  await page.keyboard.press('Escape')
  await page.keyboard.insertText('?'); await page.waitForTimeout(500)
  o.helpInsertText = await page.getByRole('dialog').count()
  await page.keyboard.press('j'); await page.keyboard.press('j'); await page.keyboard.press('e'); await page.waitForTimeout(600)
  o.afterE = await page.evaluate(() => [document.activeElement?.tagName, document.activeElement?.getAttribute('aria-label'), !!document.querySelector('[data-panel]')])
  fs.writeFileSync(path.join(out, 'keys-1440.json'), JSON.stringify(o, null, 1))
})
