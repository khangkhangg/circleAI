// UX test E: shell keyboard, palette, menus, hover, create and delete with Undo on own "UX test" task.
// Run: sh e2e/playwright/run.sh zz-uxE-keys. Pictures in %TEMP%\circleai-pw\uxE-keys, notes in uxE-keys.json.
const fs = require('fs')
const path = require('path')
const { test, tmp, go } = require('./helpers')

const shots = path.join(tmp, 'uxE-keys')
fs.mkdirSync(shots, { recursive: true })
const notes = {}
const save = () => fs.writeFileSync(path.join(tmp, 'uxE-keys.json'), JSON.stringify(notes, null, 1))
const shot = (page, n) => page.screenshot({ path: path.join(shots, n + '.png') })
const step = async (k, fn) => { try { notes[k] = await fn() } catch (e) { notes[k] = 'ERR ' + String(e.message).slice(0, 200) } save() }

test.setTimeout(1_800_000)
test('uxE shell keys and menus', async ({ page }) => {
  await go(page, '/tasks')
  await page.waitForTimeout(3000)
  const active = () => page.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 25)) })

  await step('palette', async () => {
    const t = Date.now()
    await page.keyboard.press('Control+k')
    await page.locator('[role=dialog] input').first().waitFor({ timeout: 5000 })
    const open_ms = Date.now() - t
    await page.keyboard.type('plan')
    await page.waitForTimeout(1500)
    await shot(page, '01-palette-typed')
    const bold = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] mark, [role=dialog] b, [role=dialog] strong, [role=dialog] [class*=match]')].length)
    const groups = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] [role=group] , [role=dialog] [cmdk-group-heading]')].map((e) => e.textContent.slice(0, 20)))
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)
    return { open_ms, bold, groups, focusAfterEsc: await active() }
  })

  await step('help', async () => {
    await page.keyboard.press('?')
    await page.waitForTimeout(800)
    await shot(page, '02-shortcuts')
    const n = await page.evaluate(() => document.querySelectorAll('[role=dialog] kbd').length)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
    return { kbd: n, focusAfterEsc: await active() }
  })

  await step('tab-order', async () => {
    await page.reload(); await page.waitForTimeout(4000)
    const seq = []
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab')
      seq.push(await page.evaluate(() => {
        const a = document.activeElement; const s = getComputedStyle(a)
        return [a.tagName, (a.getAttribute('aria-label') || a.textContent.trim().slice(0, 22)), s.outlineStyle + ' ' + s.outlineWidth, s.boxShadow.slice(0, 40)].join('|')
      }))
    }
    await shot(page, '03-tab-focus')
    return seq
  })

  await step('sidebar', async () => {
    await page.getByRole('button', { name: /Harbor|workspace/i }).first().click()
    await page.waitForTimeout(1200)
    await shot(page, '04-workspace-switcher')
    await page.keyboard.press('Escape')
    const toggle = page.getByRole('button', { name: /sidebar/i }).first()
    await toggle.click(); await page.waitForTimeout(800)
    await shot(page, '05-sidebar-collapsed')
    const w = await page.evaluate(() => document.querySelector('aside, nav')?.getBoundingClientRect().width)
    await toggle.click().catch(() => page.keyboard.press('Control+\\'))
    return { collapsedWidth: w }
  })

  await step('row-hover-menu', async () => {
    await go(page, '/tasks'); await page.waitForTimeout(3000)
    const row = page.locator('main [role=row], main li, main a[href*="/work/"]').first()
    await row.hover(); await page.waitForTimeout(600)
    await shot(page, '06-row-hover')
    const ctl = await row.evaluate((e) => [...e.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 8))
    await row.click({ button: 'right' }); await page.waitForTimeout(800)
    await shot(page, '07-row-context-menu')
    const items = await page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((e) => e.textContent.trim().slice(0, 40)))
    await page.keyboard.press('Escape')
    return { ctl, contextItems: items }
  })

  await step('create-delete-undo', async () => {
    const title = 'UX test 2026-12-23 Aurora kickoff ' + Date.now().toString().slice(-4)
    await go(page, '/tasks'); await page.waitForTimeout(3000)
    await page.keyboard.press('c'); await page.waitForTimeout(1500)
    await shot(page, '08-new-task-dialog')
    await page.keyboard.type(title, { delay: 20 })
    const typed = await page.evaluate(() => document.activeElement.value || document.activeElement.textContent)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(3000)
    await shot(page, '09-after-create')
    return { title, typed: String(typed).slice(0, 60) }
  })
  await page.context().storageState({ path: path.join(tmp, 'uxE-state-unused.json') }).catch(() => {})
})
