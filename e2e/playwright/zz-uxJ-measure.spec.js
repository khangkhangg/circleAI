// UX test 2026-12-25: key result panel measurements and pictures at 1440, 1024, 390 (run plant first)
const fs = require('fs'), path = require('path')
const { test, shared, tmp } = require('./helpers')
const DAY = '2026-12-25'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/' + DAY + '-uxl')
fs.mkdirSync(shots, { recursive: true })
test.setTimeout(900000)
const MEASURE = () => {
  const close = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') === 'Close panel' || b.textContent.trim() === 'Back'))
  let root = close; while (root && !(root.querySelector('h3') && root.getBoundingClientRect().height > 300)) root = root.parentElement
  const panel = root
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
  const cs = (e) => getComputedStyle(e)
  const all = [...panel.querySelectorAll('*')]
  const textEls = all.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
  const uniq = (a) => [...new Set(a)].sort((x, y) => parseFloat(x) - parseFloat(y))
  const sizes = uniq(textEls.map(e => cs(e).fontSize)), weights = uniq(textEls.map(e => cs(e).fontWeight))
  const durs = uniq(all.flatMap(e => [cs(e).transitionDuration, cs(e).animationDuration]).flatMap(s => s.split(', ')).filter(s => s !== '0s'))
  const shadows = uniq(all.map(e => cs(e).boxShadow).filter(s => s !== 'none'))
  const borders = all.filter(e => ['Top', 'Right', 'Bottom', 'Left'].some(s => parseFloat(cs(e)['border' + s + 'Width']) > 0 && cs(e)['border' + s + 'Style'] !== 'none' && !/rgba\(0, 0, 0, 0\)/.test(cs(e)['border' + s + 'Color'])))
  const box = (e) => ({ cls: (e.className + '').slice(0, 40), tag: e.tagName, r: r(e) })
  const scroller = (() => { let e = panel.querySelector('h3'); while (e && e !== document.body) { const o = cs(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight) return e; e = e.parentElement } return null })()
  const named = (re) => [...panel.querySelectorAll('button')].filter(b => re.test(b.getAttribute('aria-label') || '')).map(b => ({ n: b.getAttribute('aria-label'), ...r(b), bw: cs(b).borderTopWidth, bg: cs(b).backgroundColor, td: cs(b).transitionDuration, cur: cs(b).cursor }))
  const h = (e) => e && { t: e.textContent.trim().slice(0, 30), ...r(e), fs: cs(e).fontSize, fw: cs(e).fontWeight, lh: cs(e).lineHeight, col: cs(e).color }
  const title = panel.querySelector('input[name=Name], textarea[aria-label=Name], [aria-label=Name]') || panel.querySelector('input')
  const h3s = [...panel.querySelectorAll('h3')].map(h)
  const pr = named(/^(Owner|Due date|Tag|Target|Start|Unit|How it is set)$/)
  const chips = [...panel.querySelectorAll('span')].filter(e => cs(e).borderRadius && parseFloat(cs(e).borderTopLeftRadius) >= 9 && e.textContent.trim().length > 1 && e.textContent.trim().length < 24 && e.children.length < 3 && r(e).h > 14 && r(e).h < 30)
  const fills = uniq(chips.map(e => cs(e).backgroundColor))
  const pill = [...panel.querySelectorAll('button')].find(b => /Add a check-in/.test(b.textContent))
  const rows = [...panel.querySelectorAll('ol > li')]
  const xs = textEls.filter(e => r(e).w > 0).map(e => Math.round(e.getBoundingClientRect().x))
  const xHist = {}; xs.forEach(x => xHist[x] = (xHist[x] || 0) + 1)
  return { vw: innerWidth, panel: r(panel), scroller: scroller && { sw: scroller.scrollWidth, cw: scroller.clientWidth, sh: scroller.scrollHeight, ch: scroller.clientHeight }, docSW: [document.documentElement.scrollWidth, document.documentElement.clientWidth],
    title: title && { tag: title.tagName, ...r(title), fs: cs(title).fontSize, fw: cs(title).fontWeight, lh: cs(title).lineHeight, bw: cs(title).borderTopWidth, bg: cs(title).backgroundColor },
    h3s, pr, sizes, weights, durs, shadows, borderedCount: borders.length, borderedSample: borders.slice(0, 8).map(box), chips: chips.length, chipFills: fills, chipH: uniq(chips.map(e => r(e).h)),
    pill: pill && { ...r(pill), text: pill.innerText.slice(0, 40) }, rows: rows.map(r).slice(0, 6), xHist,
    buttons: [...panel.querySelectorAll('button, [role=radio]')].map(b => ({ n: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 20), w: r(b).w, h: r(b).h })).filter(b => b.w && (b.w < 44 || b.h < 44)),
    head: [...panel.querySelectorAll('button')].filter(b => ['Expand panel', 'More', 'Close panel'].includes(b.getAttribute('aria-label'))).map(b => ({ n: b.getAttribute('aria-label'), ...r(b) })),
    text: panel.innerText.slice(0, 700) }
}
for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
  test(`measure ${w}`, async ({ browser }) => {
    const s = shared()
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, storageState: path.join(tmp, 'state.json'), hasTouch: w < 500, isMobile: w < 500 })
    const p = await ctx.newPage()
    await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true }) })
    await p.goto(`http://localhost:5275/objectives?period=${s.period}&result=${s.k1}`, { waitUntil: 'load', timeout: 120000 })
    await p.getByRole('button', { name: /Close panel|Back/ }).first().waitFor({ timeout: 60000 })
    await p.waitForTimeout(1500)
    await p.screenshot({ path: path.join(shots, `kr-${w}-viewport.png`) })
    const m = await p.evaluate(MEASURE)
    m.cls = await p.evaluate(() => window.__cls)
    // full panel picture: grow viewport to the scroll height
    if (m.scroller) {
      const need = Math.min(2400, m.scroller.sh + (m.panel.h - m.scroller.ch) + 40)
      await p.setViewportSize({ width: w, height: Math.max(h, Math.round(need)) })
      await p.waitForTimeout(600)
      await p.screenshot({ path: path.join(shots, `kr-${w}-full.png`) })
    }
    fs.writeFileSync(path.join(shots, `kr-${w}.json`), JSON.stringify(m, null, 1))
    console.log('MEASURED', w)
    await ctx.close()
  })
}
