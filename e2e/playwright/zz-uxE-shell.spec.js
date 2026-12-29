// UX test E: shell screens at 1440, 1024, 390. Read only. Run: sh e2e/playwright/run.sh zz-uxE-shell
// Pictures go to %TEMP%\circleai-pw\uxE, measurements to uxE-shell.json.
const fs = require('fs')
const path = require('path')
const { test, tmp, go } = require('./helpers')

const shots = path.join(tmp, 'uxE')
fs.mkdirSync(shots, { recursive: true })
const SCREENS = [
  ['tasks', '/tasks'], ['inbox', '/inbox'], ['projects', '/projects'], ['objectives', '/objectives'],
  ['insights', '/insights'], ['docs', '/docs'], ['views', '/views'], ['chat', '/chat'],
  ['set-general', '/settings/general'], ['set-members', '/settings/members'], ['set-roles', '/settings/roles'],
  ['set-fields', '/settings/task-fields'], ['set-features', '/settings/features'], ['set-templates', '/settings/templates'],
  ['set-privacy', '/settings/privacy'], ['set-integrations', '/settings/api'],
]
const WIDTHS = [[1440, 900], [1024, 768], [390, 844]]
const out = []

test.setTimeout(1_800_000)
test('uxE shell screens at three widths', async ({ page }) => {
  for (const [w, h] of WIDTHS) {
    await page.setViewportSize({ width: w, height: h })
    for (const [name, url] of SCREENS) {
      await go(page, url)
      await page.waitForTimeout(2500)
      await page.screenshot({ path: path.join(shots, `${name}-${w}.png`) })
      const m = await page.evaluate(() => {
        const main = document.querySelector('main') || document.body
        const fs = {}, fw = {}, du = new Set()
        main.querySelectorAll('*').forEach((e) => {
          const s = getComputedStyle(e)
          if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
            fs[s.fontSize] = (fs[s.fontSize] || 0) + 1
            fw[s.fontWeight] = (fw[s.fontWeight] || 0) + 1
          }
          du.add(s.transitionDuration)
        })
        const h1 = document.querySelector('h1')
        const hs = h1 && getComputedStyle(h1)
        const ctl = [...document.querySelectorAll('button, a[href], input, select, [role=button], [role=tab], [role=menuitem]')].filter((e) => e.offsetParent)
        const small = ctl.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44 }).length
        const noname = ctl.filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim() || e.getAttribute('title') || e.getAttribute('placeholder') || e.labels?.length)).length
        const clipped = [...main.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').length
        return {
          url: location.pathname, h1: h1 ? [h1.textContent.trim().slice(0, 30), hs.fontSize, hs.fontWeight] : null,
          sw: [document.documentElement.scrollWidth, document.documentElement.clientWidth, main.scrollWidth, main.clientWidth],
          fs, fw, du: [...du], controls: ctl.length, small, noname, clipped,
          shadows: [...main.querySelectorAll('*')].filter((e) => getComputedStyle(e).boxShadow !== 'none').length,
          borders: [...main.querySelectorAll('*')].filter((e) => parseFloat(getComputedStyle(e).borderTopWidth) > 0).length,
          text: main.innerText.replace(/\s+/g, ' ').slice(0, 160),
        }
      })
      out.push({ name, w, ...m })
      fs.writeFileSync(path.join(tmp, 'uxE-shell.json'), JSON.stringify(out, null, 1))
    }
  }
})
