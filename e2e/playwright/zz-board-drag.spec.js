// Board card and drag look and feel on /projects/<id>/work?view=board (pictures and numbers only).
// Run: sh e2e/playwright/run.sh zz-board-drag
// Makes its own tasks named "UX test <date> board ..." and deletes only those at the end.
const fs = require('fs')
const path = require('path')
const { test } = require('./helpers')

const PID = '01a2a18b-1066-71e0-8c1e-412c9e7c2dad'
const dir = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-board')
const N = (s) => `UX test 2026-12-23 board ${s}`
const out = []

test('board card and drag', async ({ page }) => {
  test.info().annotations.push({ type: 'expects-failed-requests' })
  test.setTimeout(900_000)
  fs.mkdirSync(dir, { recursive: true })
  await page.goto('http://localhost:5275/', { timeout: 120000 })
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
    for (let i = 0; i < 5; i++) {
      const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
      if (r.status === 429 || r.status === 502) { await new Promise((x) => setTimeout(x, 6000)); continue }
      const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
      return { status: r.status, json: j }
    }
  }, [m, u, b])
  const ws = (await api('GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  const B = `/api/v1/workspaces/${ws}`
  const sj = (await api('GET', `${B}/projects/${PID}/statuses`)).json, sts = sj.items || sj
  const made = []
  const mk = async (title, status) => { const r = await api('POST', `${B}/tasks`, { project_id: PID, status_id: status.id, title }); if (!r.json?.id) throw new Error(JSON.stringify(r).slice(0, 400)); made.push(r.json.id); return r.json.id }
  const shot = (name, loc) => (loc || page).screenshot({ path: path.join(dir, name + '.png') }).catch(() => {})
  const css = (loc) => loc.evaluate((w) => { const e = w.firstElementChild; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), pad: c.padding, radius: c.borderRadius, border: c.border, shadow: c.boxShadow, bg: c.backgroundColor, transition: c.transitionDuration + ' ' + c.transitionProperty.slice(0, 60), opacity: c.opacity, cursor: c.cursor, transform: c.transform, title: getComputedStyle(e.querySelector('button')).fontSize + '/' + getComputedStyle(e.querySelector('button')).fontWeight } })
  const rec = async (k, loc) => { out.push([k, await css(loc)]) }
  try {
    const [s0, s1] = [sts[0], sts[1]]
    await mk(N('long title ') + 'with a very long title that has to wrap onto two or three lines in a narrow column so we can see how it is cut', s0)
    for (let i = 1; i <= 30; i++) await mk(N('card ' + i), s0)
    await mk(N('other'), s1)
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: 900 })
      await page.goto(`http://localhost:5275/projects/${PID}/work?view=board`, { timeout: 120000 })
      await page.waitForTimeout(3000)
      const cards = page.locator('[draggable="true"]').filter({ hasText: 'UX test 2026-12-23 board card' })
      const card = cards.nth(1), next = cards.nth(2)
      await shot(`rest-${w}`)
      await rec(`rest-${w}`, card)
      await card.hover(); await page.waitForTimeout(300)
      await rec(`hover-${w}`, card); await shot(`hover-${w}`)
      await card.locator('button').first().focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab')
      await shot(`focus-${w}`); await rec(`focus-${w}`, card)
      const box = await card.boundingBox()
      await page.mouse.move(box.x + 60, box.y + 20)
      await page.mouse.down(); await page.waitForTimeout(300)
      await rec(`pressed-${w}`, card); await shot(`pressed-${w}`)
      if (w === 390) { await page.waitForTimeout(700); await shot('longpress-390'); await rec('longpress-390', card) }
      const cols = page.locator('section[aria-label]')
      const tb = await cols.nth(1).boundingBox()
      await page.mouse.move(box.x + 60, box.y + 60, { steps: 4 }); await page.waitForTimeout(200)
      await shot(`middrag-${w}`); await rec(`middrag-${w}`, card)
      await page.mouse.move(tb.x + tb.width / 2, tb.y + 120, { steps: 10 }); await page.waitForTimeout(300)
      await shot(`overcolumn-${w}`); out.push([`overcolumn-${w}`, await cols.nth(1).evaluate((e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, ring: c.boxShadow, outline: c.outline } })])
      await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(500)
      await shot(`cancel-${w}`)
      // settle: drop on another column
      const b2 = await card.boundingBox().catch(() => null)
      if (w === 1440) {
        const c2 = cards.nth(3), bb = await c2.boundingBox()
        await page.mouse.move(bb.x + 60, bb.y + 20); await page.mouse.down()
        await page.mouse.move(tb.x + tb.width / 2, tb.y + 80, { steps: 10 })
        await page.mouse.up(); await page.waitForTimeout(150); await shot('settle-150-1440'); await page.waitForTimeout(600); await shot('settle-after-1440')
      }
      // keyboard drag
      await cards.nth(1).locator('button').first().focus()
      await page.keyboard.press('Space'); await page.waitForTimeout(300); await shot(`keyboard-space-${w}`)
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); await page.waitForTimeout(300)
      out.push([`keyboard-drag-${w}`, 'Space then ArrowRight then Space: see keyboard-space picture and board after'])
      await shot(`keyboard-after-${w}`)
      // side peek
      await page.goto(`http://localhost:5275/projects/${PID}/work?view=board&task=${made[0]}`, { timeout: 120000 })
      await page.waitForTimeout(3000); await shot(`peek-${w}`)
      out.push([`doc-overflow-${w}`, await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])])
    }
    out.push(['column-30-cards', 'see rest-1440: first column shows the cap and the Show more button'])
  } finally {
    for (const id of made) await api('DELETE', `${B}/tasks/${id}`)
    fs.writeFileSync(path.join(dir, 'numbers.json'), JSON.stringify(out, null, 1))
  }
})
