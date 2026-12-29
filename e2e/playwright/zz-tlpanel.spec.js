// UX review of the task panel opened from the Timeline view. Own data "UX test 2026-12-26 ...", archived at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')
test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const DAY = '2026-12-26'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-tlpanel')
fs.mkdirSync(shots, { recursive: true })
const out = {}
const S = { projects: [] }
let o
async function api(p, method, url, body) {
  return p.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j, text: t.slice(0, 300) }
  }, [method, url, body])
}
const shot = (n) => o.screenshot({ path: path.join(shots, n + '.png') }).catch(() => {})
const save = () => fs.writeFileSync(path.join(shots, 'measure.json'), JSON.stringify(out, null, 1))

const measure = () => o.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) } }
  const panel = [...document.querySelectorAll('[class*="animate-panel-enter"]')][0] || document.querySelector('[role="dialog"]')
  if (!panel) return { panel: null }
  const q = (s) => [...panel.querySelectorAll(s)]
  const sizes = {}; const weights = {}; const dur = new Set(); const ease = new Set(); const shadows = new Set()
  panel.querySelectorAll('*').forEach((e) => {
    const c = getComputedStyle(e)
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { sizes[c.fontSize] = (sizes[c.fontSize] || 0) + 1; weights[c.fontWeight] = (weights[c.fontWeight] || 0) + 1 }
    if (c.transitionDuration !== '0s') c.transitionDuration.split(',').forEach((d) => dur.add(d.trim()))
    if (c.transitionTimingFunction !== 'ease') ease.add(c.transitionTimingFunction)
    if (c.boxShadow !== 'none') shadows.add(e.tagName + ':' + c.boxShadow.slice(0, 40))
  })
  const small = []
  panel.querySelectorAll('button,a,[role=button],input,textarea,[role=checkbox],[role=switch]').forEach((e) => {
    const b = e.getBoundingClientRect(); if (b.width && b.height && (b.width < 24 || b.height < 24)) small.push((e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 20) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height))
  })
  const unnamed = []
  panel.querySelectorAll('button,[role=button],input,textarea,select').forEach((e) => {
    if (!(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || (e.textContent || '').trim() || e.title || (e.labels && e.labels.length) || e.getAttribute('placeholder'))) unnamed.push(e.outerHTML.slice(0, 80))
  })
  const title = panel.querySelector('h1, textarea[aria-label="Title"], [aria-label="Title"]')
  const tt = title && getComputedStyle(title)
  const headings = q('h2,h3').map((h) => ({ t: h.textContent.trim().slice(0, 24), fs: getComputedStyle(h).fontSize, fw: getComputedStyle(h).fontWeight }))
  const rowsEls = q('[class*="min-h-"]').filter((e) => e.querySelector('button') && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 70 && e.children.length >= 2)
  const labels = ['Status', 'Owner', 'Due', 'Start', 'Priority', 'Labels', 'Feature', 'Milestone']
  const props = {}
  for (const l of labels) {
    const b = q('button[aria-label]').find((e) => e.getAttribute('aria-label') === l)
    if (b) { const row = b.parentElement; const lab = row && row.parentElement && row.parentElement.querySelector('span'); props[l] = { btn: r(b), row: r(b.closest('div[class*="min-h"]') || row), label: lab ? { x: Math.round(lab.getBoundingClientRect().left), w: Math.round(lab.getBoundingClientRect().width) } : null } }
  }
  const comment = panel.querySelector('textarea[name="comment"]')
  const tabbable = []
  return {
    panel: r(panel), scrollW: panel.scrollWidth, clientW: panel.clientWidth,
    bodyScrollW: document.documentElement.scrollWidth, innerW: innerWidth,
    title: title ? { fs: tt.fontSize, fw: tt.fontWeight, rect: r(title), lines: Math.round(title.getBoundingClientRect().height / parseFloat(tt.lineHeight)) } : null,
    header: r(panel.querySelector('header') || panel.firstElementChild),
    headings, sizes, weights, dur: [...dur], ease: [...ease], shadows: [...shadows], small, unnamed,
    props, comment: comment ? r(comment) : null,
    overlay: getComputedStyle(panel).position, bg: getComputedStyle(panel).backgroundColor,
    crumb: !!panel.querySelector('nav, [aria-label*="readcrumb"]'),
    ofm: (panel.textContent.match(/\d+ of \d+/) || [null])[0],
    copy: !!q('button').find((e) => /copy link/i.test(e.textContent + (e.title || ''))),
    openFull: !!q('button').find((e) => /open full page/i.test(e.textContent + (e.title || ''))),
    close: !!q('button').find((e) => /close/i.test((e.getAttribute('aria-label') || '') + (e.title || ''))),
  }
})

test('setup', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  o = await ctx.newPage()
  await signInAs(o, 'owner')
  const ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${ws}`
  const pr = await api(o, 'POST', `/ai/workspaces/${ws}/projects`, { preset: 'Blank', project: { name: 'UX test 2026-12-26 tlpanel', key: 'UT' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id; S.projects.push(S.pid)
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  const ms = await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: 'UX test milestone', target_at: '2027-01-15T12:00:00Z' })
  S.ms = ms.json.id
  const mk = async (title, extra) => { const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (sts.items || sts)[0].id, title, ...extra }); out['mk-' + title.slice(8, 20)] = r.status + r.text.slice(0, 120); return r.json }
  const long = 'UX test an eighty character title that keeps going to see how the panel header wraps it ok'
  const t1 = await mk('UX test timeline task', { due_at: '2026-12-30T12:00:00Z', due_start_at: '2026-12-28T12:00:00Z', priority: 'high', milestone_id: S.ms, description: Array.from({ length: 30 }, (_, i) => 'Line ' + i).join('\n\n') })
  S.t1 = t1.id
  S.t2 = (await mk(long, { due_at: '2026-12-31T12:00:00Z', due_start_at: '2026-12-29T12:00:00Z' })).id
  S.t3 = (await mk('UX test Đặt lịch khám', { due_at: '2027-01-03T12:00:00Z', due_start_at: '2027-01-02T12:00:00Z' })).id
  await mk('UX test sub-task', { parent_task_id: S.t1 })
  out.setup = S; save()
})

for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
  test(`views at ${w}`, async () => {
    await o.setViewportSize({ width: w, height: h })
    for (const view of ['timeline', 'list', 'board']) {
      await o.goto(`${BASE}/projects/${S.pid}/work?view=${view}&task=${S.t1}`, { timeout: 120000 })
      await o.getByRole('button', { name: 'Status', exact: true }).first().waitFor({ timeout: 40000 }).catch(() => {})
      await o.waitForTimeout(1500)
      await shot(`${view}-${w}`)
      out[`${view}-${w}`] = await measure(); save()
    }
    // the same task as the standalone page for the reference
    await o.goto(`${BASE}/work/${S.pid}/${S.t1}`, { timeout: 120000 })
    await o.waitForTimeout(2000)
    await shot(`page-${w}`)
    // long title and Vietnamese in the timeline panel
    for (const [k, id] of [['long', S.t2], ['vi', S.t3]]) {
      await o.goto(`${BASE}/projects/${S.pid}/work?view=timeline&task=${id}`, { timeout: 120000 })
      await o.waitForTimeout(2500)
      await shot(`timeline-${k}-${w}`)
      out[`timeline-${k}-${w}`] = await measure(); save()
    }
  })
}

test('keyboard and behaviour 1440', async () => {
  await o.setViewportSize({ width: 1440, height: 900 })
  const url = `${BASE}/projects/${S.pid}/work?view=timeline&task=${S.t1}`
  await o.goto(url, { timeout: 120000 }); await o.getByRole('button', { name: 'Status', exact: true }).first().waitFor({ timeout: 40000 }).catch(() => {}); await o.waitForTimeout(2500)
  const k = {}
  const open = () => o.getByRole('listbox').or(o.getByRole('menu')).or(o.locator('[data-radix-popper-content-wrapper]')).first().isVisible().catch(() => false)
  for (const [key, name] of [['s', 'Status'], ['a', 'Owner'], ['p', 'Priority'], ['l', 'Labels'], ['Shift+D', 'Due']]) {
    await o.evaluate(() => document.activeElement && document.activeElement.blur())
    await o.keyboard.press(key); await o.waitForTimeout(500)
    k[key] = await open()
    await shot(`key-${key.replace('+', '')}`)
    await o.keyboard.press('Escape'); await o.waitForTimeout(250)
  }
  k.panelStillOpen = (await o.locator('[class*="animate-panel-enter"]').count()) > 0
  // J/K moves between tasks
  const before = o.url()
  await o.keyboard.press('j'); await o.waitForTimeout(700)
  k.jChangedUrl = o.url() !== before
  k.jUrl = o.url().replace(/.*work/, '')
  await o.keyboard.press('k'); await o.waitForTimeout(700)
  // title edit: Esc cancels, Enter saves
  const title = o.locator('textarea[aria-label="Title"]').first()
  if (await title.count()) {
    const t0 = await title.inputValue()
    await title.click(); await o.keyboard.type(' EDIT'); await o.keyboard.press('Escape'); await o.waitForTimeout(500)
    k.escCancelsTitle = (await title.inputValue()) === t0
    k.panelOpenAfterTitleEsc = (await o.locator('[class*="animate-panel-enter"]').count()) > 0
  }
  // comment box
  const cb = o.locator('textarea[name="comment"]').first()
  if (await cb.count()) {
    await cb.scrollIntoViewIfNeeded()
    k.commentBox = await cb.boundingBox()
    k.commentPlaceholder = await cb.getAttribute('placeholder')
    await shot('comment-box')
    const emojiBtn = o.getByRole('button', { name: 'Emoji' }).first()
    k.emojiButtonText = (await emojiBtn.count()) ? (await emojiBtn.textContent()).trim() : null
    k.emojiButtonBox = (await emojiBtn.count()) ? await emojiBtn.boundingBox() : null
    k.commentButtonDisabledEmpty = await o.getByRole('button', { name: 'Comment', exact: true }).first().isDisabled().catch(() => null)
    if (await emojiBtn.count()) { await emojiBtn.click(); await o.waitForTimeout(300); await shot('emoji-open') }
  }
  // More menu and its keys
  await o.keyboard.press('Escape')
  const more = o.getByRole('button', { name: 'More' }).first()
  k.escAfterEmojiClosedPanel = (await o.locator('[class*="animate-panel-enter"]').count()) === 0
  if (k.escAfterEmojiClosedPanel) { await o.goto(url, { timeout: 120000 }); await o.waitForTimeout(3000) }
  if (await more.count()) { await more.click({ timeout: 5000 }).catch(() => {}); await o.waitForTimeout(400); k.moreMenu = (await o.getByRole('menuitem').allInnerTexts()); await shot('more-menu'); await o.keyboard.press('Escape') }
  // close via X, Esc
  await o.keyboard.press('Escape'); await o.waitForTimeout(500)
  k.escClosesPanel = (await o.locator('[class*="animate-panel-enter"]').count()) === 0
  k.urlAfterEsc = o.url().replace(/.*work/, '')
  out.keyboard = k; save()
})

test('owner url as given', async () => {
  const REAL = '01a27d96-efa7-77c6-ac49-232ec9338b76', RT = '01a27d9d-cea2-76fd-b737-62ba6edf8191'
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    await o.setViewportSize({ width: w, height: h })
    for (const view of ['timeline', 'list', 'board']) {
      await o.goto(`${BASE}/projects/${REAL}/work?view=${view}&task=${RT}`, { timeout: 120000 })
      await o.getByRole('button', { name: 'Status', exact: true }).first().waitFor({ timeout: 40000 }).catch(() => {})
      await o.waitForTimeout(3000)
      await shot(`real-${view}-${w}`)
      out[`real-${view}-${w}`] = await measure(); save()
    }
  }
})

test('dark theme, reduced motion, vietnamese', async () => {
  await o.setViewportSize({ width: 1440, height: 900 })
  await o.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await o.goto(`${BASE}/projects/${S.pid}/work?view=timeline&task=${S.t1}`, { timeout: 120000 }); await o.waitForTimeout(2500)
  await shot('timeline-dark-1440')
  out.dark = await o.evaluate(() => ({ htmlClass: document.documentElement.className, bodyBg: getComputedStyle(document.body).backgroundColor }))
  out.reduced = await o.evaluate(() => { const d = new Set(); document.querySelectorAll('[class*="animate-panel-enter"], [class*="animate-panel-enter"] *').forEach((e) => { const c = getComputedStyle(e); d.add(c.animationDuration + '|' + c.transitionDuration) }); return [...d] })
  await o.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  save()
})

test.afterAll(async () => {
  for (const pid of S.projects) await api(o, 'PATCH', `/ai/workspaces/${S.B.split('/').pop()}/projects/${pid}/archive`, {}).catch(() => {})
})
