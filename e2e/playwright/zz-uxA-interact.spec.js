// UX test A: clicks every control of the work-planning screens on "UX test 2026-12-23 Aurora launch". Every step is logged; a failed step does not stop the run.
const { test, expect } = require('./helpers')
const fs = require('fs'), path = require('path'), os = require('os')
const out = path.join(os.tmpdir(), 'circleai-pw', 'uxA')
fs.mkdirSync(out, { recursive: true })
const P = '/projects/01a2a38d-50ff-7bf7-b540-2ef34750e75b'
const log = []
const say = (k, v) => { log.push(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v))); console.log('UA', k, typeof v === 'string' ? v : JSON.stringify(v)) }
const snap = (page, n) => page.screenshot({ path: path.join(out, n + '.png') })
const step = async (name, fn) => { try { await fn() } catch (e) { say(name + ' FAILED', String(e.message).split('\n')[0].slice(0, 160)) } }
const settle = async (page) => { await page.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => {}); await page.waitForTimeout(1500) }
const rowFor = (page, t) => page.getByRole('row').filter({ has: page.getByRole('button', { name: t, exact: true }) }).first()
const T1 = 'Write launch brief for Aurora mobile app'

test.use({ viewport: { width: 1440, height: 900 }, actionTimeout: 15_000 })
const openPanel = async (page) => { if (!(await page.getByRole('button', { name: 'Close panel' }).count())) { await page.getByRole('button', { name: T1, exact: true }).first().click(); await page.getByRole('button', { name: 'Close panel' }).waitFor({ timeout: 15000 }) } }
test('interact', async ({ page }) => {
  test.setTimeout(1_500_000)
  await page.goto(P + '/work', { timeout: 120_000 })
  await expect(page.getByRole('heading', { name: 'Work', level: 1 })).toBeVisible({ timeout: 120_000 })
  await settle(page)

  await step('panel open and measure', async () => {
    await page.getByRole('button', { name: T1, exact: true }).first().click()
    await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible()
    await settle(page)
    await snap(page, '20-panel-1440')
    say('panel', await page.evaluate(() => {
      const R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
      const close = document.querySelector('button[aria-label="Close panel"]')
      const panel = close.closest('div[class*=flex-col]') || close.parentElement
      let p = close; while (p && !(p.getBoundingClientRect().height > 700)) p = p.parentElement
      const props = [...document.querySelectorAll('button[aria-label=Status],button[aria-label=Owner],button[aria-label=Due],button[aria-label=Priority],button[aria-label=Labels]')]
      return { close: R(close), vw: innerWidth, panel: p && [R(p), p.scrollWidth, p.clientWidth], title: (() => { const t = document.querySelector('textarea[aria-label=Title]'); return t && [getComputedStyle(t).fontSize, R(t)] })(), props: props.map((b) => [b.getAttribute('aria-label'), R(b), getComputedStyle(b).borderTopWidth, getComputedStyle(b).height]), h: [...p.querySelectorAll('h2,h3')].map((h) => [h.textContent.trim().slice(0, 22), getComputedStyle(h).fontSize, getComputedStyle(h).fontWeight]) }
    }))
  })

  await step('panel keys S P A L I', async () => {
    for (const k of ['s', 'p', 'a', 'l', 'Shift+D', 'i']) {
      await openPanel(page)
      await page.keyboard.press(k)
      await page.waitForTimeout(600)
      const n = await page.locator('[role=dialog],[role=listbox],[role=menu]').count()
      say('key ' + k, n + ' popups open')
      if (n) await page.keyboard.press('Escape')
    }
  })

  await step('hint keys visible on property rows', async () => {
    const t = await page.evaluate(() => [...document.querySelectorAll('button[aria-label=Status],button[aria-label=Owner],button[aria-label=Due],button[aria-label=Priority]')].map((b) => [b.getAttribute('aria-label'), b.title, b.getAttribute('aria-keyshortcuts')]))
    say('property key hints', t)
  })

  await step('comment with mention', async () => {
    await openPanel(page)
    const box = page.getByRole('textbox', { name: 'Add a comment' })
    await box.scrollIntoViewIfNeeded()
    const bw = await box.boundingBox()
    say('comment box', bw)
    const disabled = await page.getByRole('button', { name: 'Comment', exact: true }).isDisabled()
    say('comment button disabled when empty', String(disabled))
    await box.click()
    await page.keyboard.type('Please review the plan @Role Admin', { delay: 40 })
    await page.waitForTimeout(1500)
    await snap(page, '21-comment-mention-popup-1440')
    say('mention popup', await page.locator('[role=listbox],[role=dialog]').allInnerTexts())
    await page.keyboard.press('Enter').catch(() => {})
    await page.keyboard.type(' by Friday, and check the beta list with Maya.')
    const t0 = Date.now()
    await page.keyboard.press('Control+Enter')
    await expect(page.getByText('by Friday, and check the beta list').first()).toBeVisible({ timeout: 30_000 })
    say('comment appears after Ctrl+Enter ms', String(Date.now() - t0))
    await snap(page, '22-comment-posted-1440')
  })

  await step('attach file', async () => {
    await openPanel(page)
    const f = path.join(out, 'aurora-beta-clinics.txt')
    fs.writeFileSync(f, 'clinic,city,contact\nSunrise Clinic,Hanoi,An\nLotus Family Care,Da Nang,Binh\n')
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 8000 }), page.getByRole('button', { name: 'Add a file' }).click()])
    await chooser.setFiles(f)
    await page.waitForTimeout(2500)
    say('attachment visible', String(await page.getByText('aurora-beta-clinics.txt').count()))
    await snap(page, '23-attachment-1440')
  })

  await step('panel menu more', async () => {
    await openPanel(page)
    await page.getByRole('button', { name: 'More', exact: true }).first().click()
    await page.waitForTimeout(700)
    say('panel more menu', await page.locator('[role=menu]').allInnerTexts())
    await snap(page, '24-panel-more-menu-1440')
    await page.keyboard.press('Escape')
  })

  await step('copy link and next/prev', async () => {
    await openPanel(page)
    await page.getByRole('button', { name: /Copy link/ }).first().click().catch(() => {})
    await page.waitForTimeout(500)
    say('toast after copy link', await page.locator('[role=status],[aria-live]').allInnerTexts())
    await page.keyboard.press('j')
    await page.waitForTimeout(800)
    say('after j, panel title', await page.locator('textarea[aria-label=Title]').inputValue().catch(() => 'none'))
    await page.keyboard.press('k')
  })

  await step('open full page', async () => {
    await page.getByRole('link', { name: /Open full page/ }).or(page.getByRole('button', { name: /Open full page/ })).first().click()
    await settle(page)
    say('full page url', page.url().replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>'))
    await snap(page, '25-task-fullpage-1440')
    for (const [w, h] of [[1024, 1000], [390, 2200]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(800); await snap(page, `25-task-fullpage-${w}`) }
    await page.setViewportSize({ width: 1440, height: 900 })
    say('fullpage text', (await page.locator('main').innerText()).slice(0, 220).replace(/\n+/g, ' | '))
  })

  await page.goto(P + '/work', { timeout: 120_000 }); await settle(page)

  await step('panel at 1024 and 390', async () => {
    for (const [w, h] of [[1024, 768], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(800)
      await page.getByRole('button', { name: T1, exact: true }).first().click(); await page.waitForTimeout(1500)
      await snap(page, `26-panel-${w}`)
      say('panel ' + w, await page.evaluate(() => { const c = document.querySelector('button[aria-label="Close panel"]'); const b = c && c.getBoundingClientRect(); return { close: b && [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], sw: [document.documentElement.scrollWidth, innerWidth] } }))
      await page.keyboard.press('Escape'); await page.waitForTimeout(500)
    }
    await page.setViewportSize({ width: 1440, height: 900 })
  })

  await step('keyboard list jkx ? ctrl-k', async () => {
    await page.locator('main').click({ position: { x: 700, y: 700 } })
    for (const k of ['j', 'j', 'k', 'x']) { await page.keyboard.press(k); await page.waitForTimeout(350) }
    await snap(page, '27-list-keys-1440')
    say('selected after x', await page.evaluate(() => [...document.querySelectorAll('[aria-selected=true],[aria-checked=true],[data-selected=true],[data-cursor=true]')].length))
    await page.keyboard.press('Escape')
    await page.keyboard.press('?'); await page.waitForTimeout(800)
    say('? help', (await page.locator('[role=dialog]').allInnerTexts()).join('|').slice(0, 600))
    await snap(page, '28-key-help-1440'); await page.keyboard.press('Escape')
    const t0 = Date.now(); await page.keyboard.press('Control+k')
    await page.locator('[role=dialog],[role=combobox]').first().waitFor({ timeout: 5000 })
    say('palette open ms', String(Date.now() - t0))
    await page.keyboard.type('aur', { delay: 60 }); await page.waitForTimeout(900)
    say('palette text', (await page.locator('[role=dialog]').first().innerText()).slice(0, 500).replace(/\n+/g, ' | '))
    await snap(page, '29-palette-1440'); await page.keyboard.press('Escape')
    say('focus after palette esc', await page.evaluate(() => document.activeElement.tagName + ':' + (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.slice(0, 20))))
  })

  await step('row menu and delete with undo', async () => {
    const t = 'Build sign-in and onboarding flow'
    await page.getByRole('button', { name: 'Build', exact: false }).first().click().catch(() => {})
    await page.waitForTimeout(600)
    const n = await page.getByRole('button', { name: t, exact: true }).count()
    say('duplicate build-sign-in rows before', String(n))
    const menu = page.getByRole('button', { name: 'Actions for ' + t }).last()
    await menu.click({ force: true }); await page.waitForTimeout(600)
    say('row menu', await page.locator('[role=menu]').allInnerTexts())
    await snap(page, '30-row-menu-1440')
    await page.getByRole('menuitem', { name: /Delete/ }).first().click(); await page.waitForTimeout(700)
    await snap(page, '31-delete-toast-1440')
    say('toast after delete', await page.locator('[role=status],[aria-live],[class*=toast]').allInnerTexts())
    say('dialog after delete', String(await page.locator('[role=alertdialog],[role=dialog]').count()))
    say('rows after delete', String(await page.getByRole('button', { name: t, exact: true }).count()))
    await page.getByRole('button', { name: 'Undo' }).first().click(); await page.waitForTimeout(1200)
    say('rows after undo', String(await page.getByRole('button', { name: t, exact: true }).count()))
    await menu.click({ force: true }); await page.getByRole('menuitem', { name: /Delete/ }).first().click(); await page.waitForTimeout(8000)
    say('rows after second delete kept', String(await page.getByRole('button', { name: t, exact: true }).count()))
  })

  await step('filter display select', async () => {
    await page.getByRole('button', { name: 'Filter', exact: true }).click(); await page.waitForTimeout(700); await snap(page, '32-filter-1440'); say('filter menu', (await page.locator('[role=dialog],[role=menu]').allInnerTexts()).join('|').slice(0, 300)); await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Display', exact: true }).click(); await page.waitForTimeout(700); await snap(page, '33-display-1440'); say('display menu', (await page.locator('[role=dialog],[role=menu]').allInnerTexts()).join('|').slice(0, 400)); await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'All work' }).click(); await page.waitForTimeout(700); await snap(page, '34-scope-menu-1440'); say('all work menu', (await page.locator('[role=dialog],[role=menu],[role=listbox]').allInnerTexts()).join('|').slice(0, 300)); await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Save view' }).click(); await page.waitForTimeout(700); await snap(page, '35-save-view-1440'); say('save view', (await page.locator('[role=dialog],[role=menu]').allInnerTexts()).join('|').slice(0, 300)); await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Select', exact: true }).click(); await page.waitForTimeout(500)
    const rowsel = page.getByRole('checkbox').first()
    await page.getByRole('checkbox').nth(1).check().catch(() => {}); await page.getByRole('checkbox').nth(2).check().catch(() => {}); await page.waitForTimeout(600)
    await snap(page, '36-bulk-select-1440'); say('bulk bar', await page.locator('[role=toolbar]').allInnerTexts())
    await page.keyboard.press('Escape')
  })

  await step('milestone delete test', async () => {
    await page.goto(P + '/home', { timeout: 120_000 }); await settle(page)
    const row = page.getByRole('button', { name: /^Test/ }).first()
    say('milestone Test row controls', await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /Test/.test(b.getAttribute('aria-label') || '')).map((b) => b.getAttribute('aria-label'))))
    await snap(page, '37-home-1440')
  })
  fs.writeFileSync(path.join(out, 'interact.log.txt'), log.join('\n'))
})
