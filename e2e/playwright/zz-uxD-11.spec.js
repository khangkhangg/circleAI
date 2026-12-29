// Tester D step 11: measure pages, keyboard, quality report, settings pages, scope link.
const { test } = require('@playwright/test')
const { PID, B, rec, api, shot, go, mainText, shots3 } = require('./zz-uxD-lib')
test.setTimeout(1_800_000)
const measure = () => {
  const vis = (e) => e.checkVisibility && e.checkVisibility()
  const all = [...document.querySelectorAll('main *')].filter(vis)
  const fs = {}, fw = {}, dur = new Set(), shadow = new Set()
  for (const e of all) { const c = getComputedStyle(e); if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { fs[c.fontSize] = (fs[c.fontSize] || 0) + 1; fw[c.fontWeight] = (fw[c.fontWeight] || 0) + 1 } if (c.transitionDuration !== '0s') dur.add(c.transitionDuration); if (c.boxShadow !== 'none') shadow.add(c.boxShadow.slice(0, 40)) }
  const h1 = document.querySelector('main h1, h1')
  const rows = [...document.querySelectorAll('main [role=row], main li, main tr')].filter(vis).map((e) => Math.round(e.getBoundingClientRect().height)).filter((h) => h > 20 && h < 120)
  const small = [...document.querySelectorAll('main button, main a, main input, main [role=checkbox]')].filter(vis).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] }).filter(([w, h]) => h < 32 || w < 32).length
  return { h1: h1 && [h1.innerText.slice(0, 30), getComputedStyle(h1).fontSize, getComputedStyle(h1).fontWeight, Math.round(h1.getBoundingClientRect().x), Math.round(h1.getBoundingClientRect().y)], fs, fw, dur: [...dur], shadow: [...shadow], rowH: [...new Set(rows)].slice(0, 8), small, sw: [document.documentElement.scrollWidth, document.documentElement.clientWidth], mains: [...document.querySelectorAll('main')].map((m) => [m.scrollWidth, m.clientWidth]) }
}
test('measure and keys', async ({ page: o }) => {
  await o.setViewportSize({ width: 1440, height: 900 })
  const pages = [['home', 'home'], ['work', 'work'], ['release', 'release'], ['notes', 'notes'], ['decisions', 'decisions'], ['scope', 'scope'], ['roadmap', 'roadmap']]
  for (const [n, u] of pages) { await go(o, `/projects/${PID}/${u}`); console.log('MEAS', n, JSON.stringify(await o.evaluate(measure))) }
  await o.setViewportSize({ width: 390, height: 844 })
  for (const [n, u] of pages) { await go(o, `/projects/${PID}/${u}`); const m = await o.evaluate(measure); console.log('MEAS390', n, JSON.stringify([m.sw, m.mains, m.small])) }
  await o.setViewportSize({ width: 1440, height: 900 })
  // scope link
  await go(o, `/projects/${PID}/scope`)
  await o.getByRole('link', { name: 'Scope and changes' }).click().catch(() => {}); await o.waitForTimeout(3500)
  console.log('SCOPELINK', o.url()); await shot(o, '94-scope-changes-1440'); console.log('SCOPETXT', (await mainText(o)).slice(0, 600))
  // quality report from home
  await go(o, `/projects/${PID}/home`)
  await o.getByRole('link', { name: 'Open Quality report' }).click().catch(() => {}); await o.waitForTimeout(4500)
  console.log('QURL', o.url()); await shots3(o, '95-quality-report'); console.log('QTXT', (await mainText(o)).slice(0, 1500))
  // keys on work
  await go(o, `/projects/${PID}/work`)
  await o.keyboard.press('?'); await o.waitForTimeout(1200); await shot(o, '96-keys-help-1440'); console.log('KEYS', JSON.stringify((await o.locator('[role=dialog]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').slice(0, 900))))
  await o.keyboard.press('Escape'); await o.waitForTimeout(500)
  await o.keyboard.press('c'); await o.waitForTimeout(1500); await shot(o, '97-key-c-1440'); console.log('KEYC', JSON.stringify((await o.locator('[role=dialog]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').slice(0, 400))))
  await o.keyboard.press('Escape')
  await o.keyboard.press('Control+k'); await o.waitForTimeout(1200); await o.keyboard.type('Checkout'); await o.waitForTimeout(1800); await shot(o, '98-palette-1440'); console.log('PAL', JSON.stringify((await o.locator('[role=dialog]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').slice(0, 600))))
})
