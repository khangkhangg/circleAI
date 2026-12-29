// Run: sh e2e/playwright/run.sh zz-recheck-7146d62-sidebar
// Sidebar, pins, avatar menu and phone bar. Pins I add are removed again; own data is named PW test 2026-12-26 ...
const { signInAs } = require('./helpers')
const { test, expect } = require('./helpers')
const { BASE, setup } = require('./zz-recheck-7146d62-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)

const { S, rec, shot, wait } = setup('sidebar')
const go = async (p, u) => { await p.goto(`${BASE}${u}`, { timeout: 120_000 }); await wait(p, 3000) }
const pinKey = (p) => p.evaluate(() => Object.keys(localStorage).filter((k) => /^circleai\.pins\./.test(k)).map((k) => `${k}=${localStorage.getItem(k)}`))
const rows = (p) => p.locator('[data-project-link]')
const menuItems = async (p) => {
  await p.getByRole('button', { name: /Account menu/ }).first().click().catch(() => {})
  await wait(p, 600)
  const t = await p.getByRole('menuitem').allInnerTexts().catch(() => [])
  await p.keyboard.press('Escape')
  return t.map((x) => x.trim())
}
const mk = async (browser, role, w, h) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, storageState: { cookies: [], origins: [] } })
  const p = await c.newPage()
  await signInAs(p, role)
  return { c, p }
}

test('1 Sidebar at 1440 and 1024: layout, pin on hover, click pin and unpin, reload, 6th pin toast', async () => {
  const added = []
  for (const w of [1440, 1024]) {
    await S.o.setViewportSize({ width: w, height: 900 })
    await go(S.o, '/projects')
    const nav = S.o.locator('nav[aria-label="Main"]').first()
    const box = await nav.boundingBox().catch(() => null)
    await shot(S.o, `sidebar-${w}`)
    rec(`A${w}`, `Sidebar at ${w}`, box && box.width > 150 ? 'pass' : 'info', `nav width=${box && Math.round(box.width)} rail=${await S.o.locator('[data-rail-projects]').count()}`)
  }
  await S.o.setViewportSize({ width: 1440, height: 900 })
  await go(S.o, '/projects')
  const n = await rows(S.o).count()
  rec('P00', 'Project rows in the sidebar', n >= 6 ? 'pass' : 'info', n)
  if (n < 1) return
  const before = await S.o.locator('button[aria-label^="Unpin "]').count()
  // hover reveals the pin button (opacity 0 -> 100)
  const row = S.o.locator('[data-project-link]').first()
  const name = (await row.innerText()).trim()
  const pinBtn = row.locator('xpath=../..').getByRole('button', { name: /^(Pin|Unpin) / })
  const op = () => pinBtn.evaluate((e) => getComputedStyle(e).opacity).catch(() => 'none')
  await S.o.mouse.move(700, 600); await wait(S.o, 400)
  const o0 = await op()
  await row.hover(); await wait(S.o, 500)
  const o1 = await op()
  await shot(S.o, 'pin-hover')
  rec('P01', 'Hover reveals the pin button on a project row', Number(o0) < 0.5 && Number(o1) > 0.5 ? 'pass' : 'fail', `opacity ${o0} -> ${o1}`)
  // pin and unpin by click
  const wasPinned = /^Unpin /.test((await pinBtn.getAttribute('aria-label').catch(() => '')) || '')
  await pinBtn.click().catch(() => {}); await wait(S.o, 700)
  const l1 = (await S.o.locator('[data-project-link]').count()) + ' rows'
  const pinnedNow = await S.o.locator('button[aria-label^="Unpin "]').count()
  rec('P02', 'Click on pin pins the project', wasPinned ? (pinnedNow < before ? 'pass' : 'fail') : (pinnedNow === before + 1 ? 'pass' : 'fail'), `unpin buttons ${before} -> ${pinnedNow} (${l1})`)
  if (!wasPinned) added.push(name)
  await shot(S.o, 'pin-one')
  await S.o.getByRole('button', { name: /^Unpin / }).first().hover().catch(() => {})
  await S.o.getByRole('button', { name: new RegExp(`^Unpin ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }).first().click().catch(() => {}); await wait(S.o, 700)
  const after = await S.o.locator('button[aria-label^="Unpin "]').count()
  rec('P03', 'Click on unpin removes the pin', after === before ? 'pass' : 'fail', `${before} -> ${after}`)
  // persistence after reload
  await row.hover(); await pinBtn.click().catch(() => {}); await wait(S.o, 600)
  const keysBefore = await pinKey(S.o)
  await S.o.reload(); await wait(S.o, 3500)
  const keysAfter = await pinKey(S.o)
  const still = await S.o.locator('button[aria-label^="Unpin "]').count()
  rec('P04', 'Pins persist after reload', still === before + 1 && keysBefore.join() === keysAfter.join() ? 'pass' : 'fail', `${still} pinned, keys ${keysAfter.join(' | ').slice(0, 160)}`)
  rec('P05', 'Pins are stored per workspace', keysAfter.some((k) => /^circleai\.pins\.[^.]+\.[^=]+=/.test(k)) ? 'pass' : 'info', keysAfter.join(' | ').slice(0, 160))
  // grow to 5 then the 6th
  const target = 5
  let guard = 0
  while ((await S.o.locator('button[aria-label^="Unpin "]').count()) < target && guard++ < 12) {
    const r = S.o.locator('button[aria-label^="Pin "]').first()
    const lab = await r.getAttribute('aria-label').catch(() => null)
    if (!lab) break
    await r.locator('xpath=..').hover().catch(() => {})
    await r.click({ force: true }).catch(() => {}); await wait(S.o, 500)
    added.push(lab.replace(/^Pin /, ''))
  }
  const count5 = await S.o.locator('button[aria-label^="Unpin "]').count()
  rec('P06', 'Five projects pinned', count5 === 5 ? 'pass' : 'info', count5)
  await S.o.locator('button[aria-label^="Pin "], button[aria-label^="Limit reached"]').first().hover().catch(() => {})
  const sixth = S.o.locator('button[aria-label^="Limit reached"], button[aria-disabled="true"][aria-label*="pinned"]').first()
  const sixthLabel = await sixth.getAttribute('aria-label').catch(() => null)
  rec('P07', 'The 6th pin button says the limit is reached', sixthLabel ? 'pass' : 'info', sixthLabel || 'no limit button found')
  await sixth.click({ force: true }).catch(() => {}); await wait(S.o, 800)
  const toast = await S.o.getByText(/5 projects pinned\. Unpin one first/).first().innerText().catch(() => '')
  await shot(S.o, 'pin-cap-toast')
  rec('P08', '6th pin toast text', /5 projects pinned\. Unpin one first/.test(toast) ? 'pass' : 'fail', toast.replace(/\s+/g, ' ').slice(0, 200) || 'no toast')
  rec('P09', 'Toast names the five pinned projects', toast ? 'info' : 'skip', toast.replace(/\s+/g, ' ').slice(0, 200))
  // clean up: unpin every project this run pinned (and any pins left at 5)
  let g2 = 0
  while ((await S.o.locator('button[aria-label^="Unpin "]').count()) > before && g2++ < 12) {
    await S.o.locator('button[aria-label^="Unpin "]').last().click({ force: true }).catch(() => {}); await wait(S.o, 400)
  }
  const end = await S.o.locator('button[aria-label^="Unpin "]').count()
  rec('P10', 'All pins added by this run removed', end === before ? 'pass' : 'fail', `pinned ${before} at start, ${end} at end`)
})

test('2 Avatar menu items for owner, member and guest', async ({ browser }) => {
  const want = { owner: { yes: [/Settings/, /Invite people/], no: [] }, member1: { yes: [/Settings/], no: [/Invite people/] }, guest: { yes: [], no: [/Settings/, /Invite people/] } }
  for (const [role, w] of Object.entries(want)) {
    const { c, p } = await mk(browser, role, 1440, 900)
    await go(p, '/projects')
    const items = await menuItems(p)
    await p.getByRole('button', { name: /Account menu/ }).first().click().catch(() => {}); await wait(p, 600)
    await shot(p, `avatar-menu-${role}`)
    await p.keyboard.press('Escape')
    const ok = w.yes.every((r) => items.some((x) => r.test(x))) && w.no.every((r) => !items.some((x) => r.test(x)))
    rec(`M-${role}`, `Avatar menu for ${role}`, ok ? 'pass' : 'fail', items.join(' | ').slice(0, 220))
    await c.close()
  }
})

test('3 Phone width 390: no sidebar, bottom bar, More sheet', async ({ browser }) => {
  const { c, p } = await mk(browser, 'owner', 390, 844)
  await go(p, '/projects')
  const side = await p.locator('[data-project-link]').count()
  const bar = await p.locator('nav[aria-label="Main"]').first().innerText().catch(() => '')
  await shot(p, 'phone-390')
  rec('H01', 'Phone: no sidebar, bottom bar shows', side === 0 && /Inbox/.test(bar) ? 'pass' : 'fail', `project rows=${side} bar=${bar.replace(/\s+/g, ' ').slice(0, 100)}`)
  await p.getByRole('button', { name: /^More/ }).click().catch(() => {}); await wait(p, 800)
  const sheet = await p.getByRole('dialog').first().innerText().catch(() => '')
  await shot(p, 'phone-more-sheet')
  rec('H02', 'More sheet lists search, members, notifications, workspaces, account', ['Search', 'Members', 'Notifications', 'Workspace', 'Account'].every((x) => new RegExp(x, 'i').test(sheet)) ? 'pass' : 'info', sheet.replace(/\s+/g, ' ').slice(0, 220))
  await p.keyboard.press('Escape')
  await c.close()
})
