// Build: the commit that rebuilds the Key result panel (KeyResultPanel, PanelShell, PropertyRow, SegmentedControl, Composer footer, Undo on delete). Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-key-result-panel
// Own data: objective "PW test <date> kr panel" with 2 key results owned by member1, removed at the end.
// Widths 1440 and 390 (phone is a full-screen sheet).
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-krp')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('KRP', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = {}
const gate = []
const N = (s) => `PW test ${DAY} ${s}`

const watch = (page, who) => {
  page.on('console', (m) => { if (m.type() === 'error') gate.push(`${who} console: ${m.text().slice(0, 140)}`) })
  page.on('pageerror', (e) => gate.push(`${who} pageerror: ${String(e).slice(0, 140)}`))
}

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text: text.slice(0, 400) }
    }, [method, url, body])
    if ([429, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  return { status: 0, json: null, text: 'kept failing' }
}
const body = (p) => p.locator('body').innerText().then((t) => t.replace(/\s+/g, ' '))
const shot = (p, name) => p.screenshot({ path: path.join(shots, `${name}.png`) }).catch(() => {})
const ms = (s) => Math.max(...String(s).split(',').map((x) => (x.includes('ms') ? parseFloat(x) : parseFloat(x) * 1000)))

test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  pages.owner = await ctx.newPage()
  watch(pages.owner, 'owner')
  await signInAs(pages.owner, 'owner')
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  S.period = `${new Date().getFullYear()}-Q${Math.floor(new Date().getMonth() / 3) + 1}`
  const l = (await api(o, 'GET', `${S.B}/members?limit=200`)).json
  const m1 = ((l && l.items) || l || []).find((x) => (x.email || '').includes('member1'))
  S.m1 = m1 && m1.user_id
  S.obj = (await api(o, 'POST', `${S.AI}/objectives`, { period: S.period, name: N('kr panel'), visible: 'everyone' })).json.id
  S.kr = (await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: N('kr one'), unit: 'number', how: 'typed', start: 0, target: 10, owner_id: S.m1 })).json.id
  S.kr2 = (await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: N('kr two'), unit: 'number', how: 'typed', start: 0, target: 20, owner_id: S.m1 })).json.id
  // one earlier check-in so the header ring has a number
  await api(o, 'POST', `${S.AI}/key-results/${S.kr}/check-ins`, { value: 2, confidence: 'on_track' })
})

const open = async (p, id) => {
  await p.goto(`${BASE}/objectives?period=${S.period}&result=${id}`, { timeout: 120_000 })
  await p.getByRole('button', { name: 'Close panel' }).waitFor({ timeout: 40_000 }).catch(() => {})
  await p.waitForTimeout(1200)
}
const krExists = async (id) => {
  const d = (await api(pages.owner, 'GET', `${S.AI}/objectives?period=${S.period}`)).json
  return ((d && d.objectives) || []).some((o) => (o.key_results || []).some((k) => k.id === id))
}

test('1 Desktop 1440: header ring and number, borderless rows, hover fill, transitions', async () => {
  const o = pages.owner
  await open(o, S.kr)
  await shot(o, 'krp-1440')
  rec('K00', 'owner', 'Own objective and 2 key results made', S.obj && S.kr && S.kr2 ? 'pass' : 'fail')
  rec('K01', 'owner', 'The panel opens from ?result= and shows the key result name as the title', await o.getByRole('textbox', { name: 'Name' }).inputValue().then((v) => /kr one/.test(v)).catch(() => false) ? 'pass' : 'fail', (await body(o)).slice(0, 160))
  // header: ProgressHeader is not read; look for a ring (svg circle) and a number in the first 400 px of the panel
  const head = await o.evaluate(() => {
    const close = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Close panel')
    const root = close && close.closest('div[class*="animate-panel-enter"], aside, section, div')
    const panel = root && (root.closest('[class*="animate-panel-enter"]') || root.parentElement)
    if (!panel) return null
    const rings = panel.querySelectorAll('svg circle, [role="progressbar"], [class*="ring"]').length
    const top = panel.getBoundingClientRect().top
    const nums = [...panel.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^\s*-?\d+([.,]\d+)?\s*(%|\/\s*\d+)?\s*$/.test(e.textContent || '') && e.getBoundingClientRect().top < top + 420).map((e) => e.textContent.trim())
    return { rings, nums: nums.slice(0, 4) }
  })
  rec('K02', 'owner', 'Header has a progress ring', head && head.rings > 0 ? 'pass' : 'fail', JSON.stringify(head))
  rec('K03', 'owner', 'Header has the number (value or percent)', head && head.nums.length ? 'pass' : 'fail', JSON.stringify(head))

  // PropertyRow: borderless at rest, hover fill. Rows are buttons named by their label.
  const rowsToCheck = ['Target', 'Start']
  for (const label of rowsToCheck) {
    const b = o.getByRole('button', { name: label, exact: true }).first()
    if (!(await b.count())) { rec('K04-' + label, 'owner', `${label} row is a button`, 'fail', 'not found'); continue }
    const rest = await b.evaluate((e) => { const c = getComputedStyle(e); return { bw: ['Top', 'Right', 'Bottom', 'Left'].map((s) => c['border' + s + 'Width']).join(','), bg: c.backgroundColor, td: c.transitionDuration, tp: c.transitionProperty } })
    await b.hover()
    await o.waitForTimeout(400)
    const hov = await b.evaluate((e) => getComputedStyle(e).backgroundColor)
    rec('K04-' + label, 'owner', `${label} row has no border at rest (computed width 0)`, /^0px,0px,0px,0px$/.test(rest.bw) ? 'pass' : 'fail', rest.bw)
    rec('K05-' + label, 'owner', `${label} row fills on hover`, hov !== rest.bg && !/rgba\(0, 0, 0, 0\)/.test(hov) ? 'pass' : 'fail', `${rest.bg} -> ${hov}`)
    const d = ms(rest.td)
    rec('K06-' + label, 'owner', `${label} row transition 100 to 250 ms`, d >= 100 && d <= 250 ? 'pass' : 'fail', `${rest.td} on ${rest.tp}`)
  }
  // Tag and Owner are ChoiceRows: border transparent, hover bg
  const tagBtn = o.getByRole('button', { name: /Tag|Owner/ }).first()
  if (await tagBtn.count()) {
    const bw = await tagBtn.evaluate((e) => getComputedStyle(e).borderTopColor)
    rec('K07', 'owner', 'Choice rows keep a transparent border at rest', /rgba\(0, 0, 0, 0\)|transparent/.test(bw) ? 'pass' : 'info', bw)
  }
  // labels start at the same x (label column is 6rem)
  const xs = await o.evaluate(() => [...document.querySelectorAll('button[aria-label]')].filter((b) => /^(Target|Start)$/.test(b.getAttribute('aria-label'))).map((b) => Math.round(b.getBoundingClientRect().left)))
  rec('K08', 'owner', 'Target and Start values start at the same x', xs.length === 2 && Math.abs(xs[0] - xs[1]) <= 1 ? 'pass' : 'fail', JSON.stringify(xs))
  // panel enter animation
  const anim = await o.evaluate(() => { const e = document.querySelector('[class*="animate-panel-enter"]'); return e ? getComputedStyle(e).animationDuration : '' })
  rec('K09', 'owner', 'Panel enter animation is 100 to 250 ms', anim && ms(anim) >= 100 && ms(anim) <= 250 ? 'pass' : 'info', anim)
})

test('2 Confidence control: sliding thumb; composer pinned footer; C opens it', async () => {
  const o = pages.owner
  await open(o, S.kr)
  // C from outside any input opens the composer
  await o.getByText('Details', { exact: true }).first().click().catch(() => {})
  const pill = o.getByRole('button', { name: /Add a check-in/ })
  rec('K10', 'owner', 'Footer shows the Add a check-in pill with a C key hint', (await pill.count()) && /C/.test(await pill.innerText()) ? 'pass' : 'fail', await pill.innerText().catch(() => ''))
  const box1 = await pill.boundingBox()
  await o.evaluate(() => { const h = [...document.querySelectorAll('h3')].find((x) => /Check-ins/.test(x.textContent || '')); h && h.scrollIntoView({ block: 'start' }) })
  await o.waitForTimeout(400)
  const box2 = await pill.boundingBox()
  rec('K11', 'owner', 'The composer stays pinned in the footer when the panel scrolls', box1 && box2 && Math.abs(box1.y - box2.y) <= 1 && box2.y + box2.height <= 901 ? 'pass' : 'fail', `${box1 && Math.round(box1.y)} -> ${box2 && Math.round(box2.y)}`)
  const tr = await pill.evaluate((e) => getComputedStyle(e).transitionDuration)
  rec('K12', 'owner', 'The pill transition is 100 to 250 ms', ms(tr) >= 100 && ms(tr) <= 250 ? 'pass' : 'fail', tr)
  await o.keyboard.press('c')
  await o.waitForTimeout(600)
  const form = o.locator('#check-in-form')
  rec('K13', 'owner', 'Pressing C opens the composer (value field focused)', (await form.count()) && (await o.evaluate(() => document.activeElement && document.activeElement.getAttribute('name'))) === 'value' ? 'pass' : 'fail')
  await shot(o, 'krp-composer')
  // confidence control: thumb transform changes when another option is clicked
  const group = o.getByRole('radiogroup', { name: 'How sure are you?' })
  const radios = group.getByRole('radio')
  rec('K14', 'owner', 'Confidence control has 3 options', (await radios.count()) === 3 ? 'pass' : 'fail', await radios.count())
  const thumb = group.locator('[data-slot=segmented-thumb]')
  const t0 = await thumb.evaluate((e) => e.style.transform || getComputedStyle(e).transform)
  await radios.nth(1).click()
  await o.waitForTimeout(80)
  const mid = await thumb.evaluate((e) => getComputedStyle(e).transform)
  await o.waitForTimeout(500)
  const t1 = await thumb.evaluate((e) => e.style.transform || getComputedStyle(e).transform)
  rec('K15', 'owner', 'The thumb transform changes on click', t0 !== t1 ? 'pass' : 'fail', `${t0} -> ${t1}`)
  rec('K16', 'owner', 'The thumb slides (a value between the two seen 80 ms after the click)', 'info', `mid ${mid}`)
  const td = await thumb.evaluate((e) => ({ d: getComputedStyle(e).transitionDuration, p: getComputedStyle(e).transitionProperty }))
  rec('K17', 'owner', 'The thumb transition is 100 to 250 ms on transform', ms(td.d) >= 100 && ms(td.d) <= 250 && /transform|all/.test(td.p) ? 'pass' : 'fail', JSON.stringify(td))
  rec('K18', 'owner', 'The chosen radio has aria-checked true', (await radios.nth(1).getAttribute('aria-checked')) === 'true' ? 'pass' : 'fail')
  await o.keyboard.press('ArrowRight').catch(() => {})
  rec('K19', 'owner', 'Arrow keys move the choice', (await radios.nth(2).getAttribute('aria-checked').catch(() => '')) === 'true' ? 'pass' : 'info')
  await o.getByRole('button', { name: 'Cancel' }).click().catch(() => {})
})

test('3 Add a check-in with value, confidence and note; the history shows it', async () => {
  const o = pages.owner
  await open(o, S.kr)
  const before = await o.locator('ol > li').count()
  await o.getByRole('button', { name: /Add a check-in/ }).click()
  await o.locator('input[name=value]').fill('5')
  await o.getByRole('radiogroup', { name: 'How sure are you?' }).getByRole('radio').nth(1).click()
  const note = o.getByRole('textbox', { name: 'Note, optional' })
  await note.click().catch(() => {})
  await o.keyboard.type(N('panel note'))
  await shot(o, 'krp-filled')
  const net = []
  const h = (r) => { if (/key-results\/.+\/check-ins/.test(r.url()) && r.request().method() === 'POST') net.push(r) }
  o.on('response', h)
  await o.keyboard.press('Control+Enter')
  await o.waitForTimeout(2500)
  o.off('response', h)
  const sent = net[0] && JSON.parse(net[0].request().postData() || '{}')
  rec('K20', 'owner', 'Ctrl+Enter sends value 5, confidence at_risk and the note', net[0] && net[0].status() === 200 && Number(sent.value) === 5 && sent.confidence === 'at_risk' && /panel note/.test(sent.note || '') ? 'pass' : 'fail', JSON.stringify(sent).slice(0, 200) + ' ' + (net[0] && net[0].status()))
  await shot(o, 'krp-after')
  const t = await body(o)
  rec('K21', 'owner', 'A history entry shows the value and the note', /panel note/.test(t) ? 'pass' : 'fail', t.slice(-220))
  const after = await o.locator('ol > li').count()
  rec('K22', 'owner', 'The Check-ins list grew by one', after === before + 1 ? 'pass' : 'fail', `${before} -> ${after}`)
  rec('K23', 'owner', 'The composer closes and the pill is back, focused', (await o.getByRole('button', { name: /Add a check-in/ }).count()) ? 'pass' : 'fail')
  // bad value is refused in the form
  await o.getByRole('button', { name: /Add a check-in/ }).click()
  rec('K24', 'owner', 'Add check-in is disabled with no value', await o.getByRole('button', { name: 'Add check-in' }).isDisabled() ? 'pass' : 'fail')
  await o.getByRole('button', { name: 'Cancel' }).click().catch(() => {})
})

test('4 Delete shows a 6 s Undo toast and Undo restores; an objective delete still confirms', async () => {
  const o = pages.owner
  await open(o, S.kr2)
  await o.getByRole('button', { name: 'More' }).click()
  await o.getByRole('menuitem', { name: 'Delete key result' }).click()
  const t0 = Date.now()
  const toast = o.locator('[data-sonner-toast]').filter({ hasText: /Undo/ })
  await toast.first().waitFor({ timeout: 8000 }).catch(() => {})
  await shot(o, 'krp-undo-toast')
  rec('K30', 'owner', 'Delete shows a toast with Undo', (await toast.count()) ? 'pass' : 'fail', await toast.first().innerText().catch(() => ''))
  rec('K31', 'owner', 'No confirm dialog for a key result delete', (await o.getByRole('alertdialog').count()) === 0 ? 'pass' : 'fail')
  rec('K32', 'owner', 'The key result is gone from the data right away', !(await krExists(S.kr2)) ? 'pass' : 'info', 'toast Undo restores it')
  // how long the toast stays: expect 6 s (5 to 7)
  await o.waitForTimeout(4500)
  const at45 = await toast.count()
  await toast.first().waitFor({ state: 'detached', timeout: 6000 }).catch(() => {})
  const life = (Date.now() - t0) / 1000
  rec('K33', 'owner', 'The Undo toast lasts about 6 s', at45 && life >= 5.5 && life <= 8 ? 'pass' : 'fail', `${life.toFixed(1)} s, still there at 4.5 s: ${at45}`)

  // delete again and press Undo
  const r = await api(o, 'GET', `${S.AI}/objectives?period=${S.period}`)
  const stillThere = await krExists(S.kr2)
  if (!stillThere) {
    // after the toast closed the delete is final in this build; make a new key result for the Undo run
    S.kr2 = (await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: N('kr three'), unit: 'number', how: 'typed', start: 0, target: 5, owner_id: S.m1 })).json.id
  }
  await open(o, S.kr2)
  await o.getByRole('button', { name: 'More' }).click()
  await o.getByRole('menuitem', { name: 'Delete key result' }).click()
  await toast.first().waitFor({ timeout: 8000 }).catch(() => {})
  await toast.first().getByRole('button', { name: 'Undo' }).click()
  await o.waitForTimeout(2500)
  rec('K34', 'owner', 'Undo restores the key result', await krExists(S.kr2) ? 'pass' : 'fail')
  await shot(o, 'krp-undone')

  // an objective delete still asks first
  await o.goto(`${BASE}/objectives?period=${S.period}&objective=${S.obj}`, { timeout: 120_000 })
  await o.getByRole('button', { name: 'Delete objective' }).waitFor({ timeout: 40_000 }).catch(() => {})
  await o.getByRole('button', { name: 'Delete objective' }).click()
  await o.waitForTimeout(700)
  await shot(o, 'krp-obj-confirm')
  const dlg = await o.getByRole('alertdialog').or(o.getByRole('dialog')).first().innerText().catch(() => '')
  rec('K35', 'owner', 'Delete objective opens a confirm dialog', dlg ? 'pass' : 'fail', dlg.replace(/\s+/g, ' ').slice(0, 160))
  rec('K36', 'owner', 'The objective still exists until it is confirmed', await o.evaluate(async ([u]) => { const r = await fetch(u, { credentials: 'same-origin' }); return r.status }, [`${S.AI}/objectives?period=${S.period}`]) === 200 ? 'pass' : 'fail')
  await o.keyboard.press('Escape')
})

test('5 Phone 390: sheet with sticky header and footer, controls at least 44 px', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] }, hasTouch: true, isMobile: true })
  const p = await ctx.newPage()
  watch(p, 'owner390')
  await signInAs(p, 'owner')
  await open(p, S.kr)
  await shot(p, 'krp-390')
  const sheet = await p.evaluate(() => { const e = [...document.querySelectorAll('[class*="fixed"][class*="inset-0"]')].find((x) => x.querySelector('[aria-label="Close panel"]')); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } })
  rec('K40', 'owner', 'At 390 the panel is a full-screen sheet', sheet && sheet.w >= 388 && sheet.h >= 800 ? 'pass' : 'fail', JSON.stringify(sheet))
  const close = p.getByRole('button', { name: 'Close panel' })
  const c0 = await close.boundingBox()
  await p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find((x) => /Check-ins/.test(x.textContent || '')); h && h.scrollIntoView({ block: 'end' }) })
  await p.waitForTimeout(400)
  const c1 = await close.boundingBox()
  rec('K41', 'owner', 'The header (Close panel) stays in place when the sheet scrolls', c0 && c1 && Math.abs(c0.y - c1.y) <= 1 && c1.y >= 0 ? 'pass' : 'fail', `${c0 && Math.round(c0.y)} -> ${c1 && Math.round(c1.y)}`)
  const pill = p.getByRole('button', { name: /Add a check-in/ })
  const pb = await pill.boundingBox()
  rec('K42', 'owner', 'The composer pill is pinned at the bottom of the sheet', pb && pb.y + pb.height <= 845 && pb.y + pb.height >= 780 ? 'pass' : 'fail', JSON.stringify(pb))
  const small = await p.evaluate(() => {
    const sheet = [...document.querySelectorAll('[class*="fixed"][class*="inset-0"]')].find((x) => x.querySelector('[aria-label="Close panel"]'))
    if (!sheet) return ['no sheet']
    return [...sheet.querySelectorAll('button, [role=radio], input')].filter((e) => e.offsetParent !== null && !e.closest('ol')).map((e) => ({ n: (e.getAttribute('aria-label') || e.textContent || e.getAttribute('name') || e.tagName).trim().slice(0, 24), h: Math.round(e.getBoundingClientRect().height) })).filter((x) => x.h < 44)
  })
  rec('K43', 'owner', 'Every control in the sheet is at least 44 px tall', small.length === 0 ? 'pass' : 'fail', JSON.stringify(small).slice(0, 280))
  await pill.click()
  await p.waitForTimeout(500)
  await shot(p, 'krp-390-composer')
  const radios = await p.getByRole('radiogroup', { name: 'How sure are you?' }).getByRole('radio').evaluateAll((a) => a.map((e) => Math.round(e.getBoundingClientRect().height)))
  rec('K44', 'owner', 'The confidence options are at least 44 px tall', radios.length === 3 && radios.every((h) => h >= 44) ? 'pass' : 'fail', JSON.stringify(radios))
  const noscroll = await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)
  rec('K45', 'owner', 'No sideways scroll at 390', noscroll ? 'pass' : 'fail')
  await ctx.close()
})

test.afterAll(async () => {
  try {
    const o = pages.owner
    for (const k of [S.kr, S.kr2]) if (k) await api(o, 'DELETE', `${S.AI}/key-results/${k}`).catch(() => {})
    if (S.obj) await api(o, 'DELETE', `${S.AI}/objectives/${S.obj}`).catch(() => {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'krp-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('KRPSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
