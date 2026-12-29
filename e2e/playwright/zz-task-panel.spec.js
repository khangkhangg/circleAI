// Build: the commit that restyles the task panel on /work/<project>/<task> (PropRow with one value column, by-weekday hint, hover fill, 44 px rows on phone). Not yet run on the Pi.
// Run: sh e2e/playwright/run.sh zz-task-panel
// Own data: project "PW test <date> task panel" with one task, one milestone, removed (project archived) at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-25-tp')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 300) }); console.log('TP', id, status, check, String(note).slice(0, 120)) }
const pages = {}
const S = { tasks: [], projects: [] }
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

const LABELS = ['Status', 'Owner', 'Due', 'Start', 'Priority', 'Labels', 'Feature', 'Milestone']

// x where the value starts: left edge of the value button plus its own padding and border, so the icon or text starts there
const valueX = (p) => p.evaluate((labels) => {
  const out = {}
  for (const l of labels) {
    const b = [...document.querySelectorAll('button[aria-label]')].find((e) => e.getAttribute('aria-label') === l && e.offsetParent !== null)
    if (!b) { out[l] = null; continue }
    const c = getComputedStyle(b)
    out[l] = Math.round((b.getBoundingClientRect().left + parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth)) * 10) / 10
  }
  return out
}, LABELS)

test.beforeAll(async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
  pages.owner = await ctx.newPage()
  watch(pages.owner, 'owner')
  await signInAs(pages.owner, 'owner')
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('task panel'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  S.pid = pr.json && pr.json.id
  S.projects.push(S.pid)
  const sts = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
  const ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: N('panel milestone'), target_at: new Date(Date.now() + 14 * 86400000).toISOString() })).json
  S.ms = ms && ms.id
  // 2026-12-30 is a Wednesday, so the hint reads "by Wednesday"
  const mk = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: (sts.items || sts)[0].id, title: N('panel task'), due_at: '2026-12-30T12:00:00Z', due_start_at: '2026-12-28T12:00:00Z', priority: 'high', milestone_id: S.ms })
  S.tid = mk.json && mk.json.id
  if (S.tid) S.tasks.push(S.tid)
})

const openTask = async (p) => {
  await p.goto(`${BASE}/work/${S.pid}/${S.tid}`, { timeout: 120_000 })
  await p.getByRole('button', { name: 'Status', exact: true }).first().waitFor({ timeout: 40_000 }).catch(() => {})
  await p.waitForTimeout(1500)
}

test('1 1440: all property values start at the same x, hint aligns, hover fill, picker keys', async () => {
  const o = pages.owner
  rec('T00', 'owner', 'Own project, milestone and task made', S.pid && S.ms && S.tid ? 'pass' : 'fail')
  await openTask(o)
  await shot(o, 'tp-1440')
  const xs = await valueX(o)
  const present = LABELS.filter((l) => xs[l] !== null)
  const missing = LABELS.filter((l) => xs[l] === null)
  rec('T01', 'owner', 'All 8 property rows are on the panel', missing.length === 0 ? 'pass' : 'info', 'missing: ' + missing.join(', '))
  const vals = present.map((l) => xs[l])
  const min = Math.min(...vals), max = Math.max(...vals)
  rec('T02', 'owner', 'Every value starts at the same left x (within 1 px)', present.length >= 6 && max - min <= 1 ? 'pass' : 'fail', JSON.stringify(xs))

  // label column: all labels start at the same x as well
  const lx = await o.evaluate((labels) => labels.map((l) => { const b = [...document.querySelectorAll('button[aria-label]')].find((e) => e.getAttribute('aria-label') === l && e.offsetParent !== null); const lab = b && b.closest('div') && b.closest('div').parentElement && b.closest('div').parentElement.querySelector('span'); return lab ? Math.round(lab.getBoundingClientRect().left) : null }).filter((x) => x !== null), LABELS)
  rec('T03', 'owner', 'Row labels share one left x', lx.length >= 6 && Math.max(...lx) - Math.min(...lx) <= 1 ? 'pass' : 'info', JSON.stringify(lx))

  // by-weekday hint
  const hint = await o.evaluate(() => {
    const el = [...document.querySelectorAll('span')].find((s) => /^by \w+day$/i.test((s.textContent || '').trim()) && s.offsetParent !== null)
    if (!el) return null
    const b = el.closest('button')
    const r = el.getBoundingClientRect()
    const bl = b ? b.getBoundingClientRect().left : null
    const bc = b ? getComputedStyle(b) : null
    return { text: el.textContent.trim(), left: Math.round(r.left * 10) / 10, top: Math.round(r.top), btnContentLeft: b ? Math.round((bl + parseFloat(bc.paddingLeft) + parseFloat(bc.borderLeftWidth)) * 10) / 10 : null }
  })
  rec('T04', 'owner', 'The Due row shows "by Wednesday" for 2026-12-30', hint && /by Wednesday/i.test(hint.text) ? 'pass' : 'fail', JSON.stringify(hint))
  // the hint sits in the value column: either on the value's own left edge or after the date on the same row; it must not start left of the value column
  rec('T05', 'owner', 'The hint does not start left of the value column', hint && hint.left >= min - 1 ? 'pass' : 'fail', `hint ${hint && hint.left}, column ${min}`)
  rec('T06', 'owner', 'The hint starts on the value x when it sits under the date (else info)', hint && Math.abs(hint.left - min) <= 1 ? 'pass' : 'info', `hint ${hint && hint.left}, column ${min}, button content ${hint && hint.btnContentLeft}`)

  // hover fill
  for (const l of ['Status', 'Owner', 'Priority']) {
    const b = o.getByRole('button', { name: l, exact: true }).first()
    if (!(await b.count())) { rec('T07-' + l, 'owner', `${l} hover fill`, 'fail', 'no button'); continue }
    const bg0 = await b.evaluate((e) => getComputedStyle(e).backgroundColor)
    const bw = await b.evaluate((e) => getComputedStyle(e).borderTopColor)
    await b.hover()
    await o.waitForTimeout(400)
    const bg1 = await b.evaluate((e) => getComputedStyle(e).backgroundColor)
    rec('T07-' + l, 'owner', `${l} value fills on hover and has no border at rest`, bg0 !== bg1 && /rgba\(0, 0, 0, 0\)|transparent/.test(bw) ? 'pass' : 'fail', `${bg0} -> ${bg1}, border ${bw}`)
  }
  const td = await o.getByRole('button', { name: 'Status', exact: true }).first().evaluate((e) => getComputedStyle(e).transitionDuration)
  rec('T08', 'owner', 'Hover transition is 100 to 250 ms', Math.max(...td.split(',').map((x) => parseFloat(x) * (x.includes('ms') ? 1 : 1000))) >= 100 && Math.max(...td.split(',').map((x) => parseFloat(x) * (x.includes('ms') ? 1 : 1000))) <= 250 ? 'pass' : 'fail', td)

  // Enter opens a picker, Escape closes it and focus comes back
  for (const l of ['Status', 'Owner', 'Priority', 'Labels', 'Milestone']) {
    const b = o.getByRole('button', { name: l, exact: true }).first()
    if (!(await b.count())) { rec('T09-' + l, 'owner', `${l}: Enter opens a picker`, 'info', 'no button'); continue }
    await b.focus()
    await o.keyboard.press('Enter')
    await o.waitForTimeout(500)
    const pop = o.locator('[role=listbox], [role=menu], [role=dialog], [data-radix-popper-content-wrapper]').filter({ hasNot: o.locator('[aria-label="Close panel"]') })
    const openN = await pop.count()
    await shot(o, `tp-picker-${l}`)
    await o.keyboard.press('Escape')
    await o.waitForTimeout(400)
    const closedN = await pop.count()
    const back = await o.evaluate((n) => document.activeElement && document.activeElement.getAttribute('aria-label') === n, l)
    rec('T09-' + l, 'owner', `${l}: Enter opens a picker, Escape closes it and returns focus`, openN > 0 && closedN === 0 && back ? 'pass' : 'fail', `open ${openN}, closed ${closedN}, focus back ${back}`)
  }
  const bad = await body(o)
  rec('T10', 'owner', 'The task title is on the page and no error banner', /panel task/.test(bad) && !/Something went wrong/.test(bad) ? 'pass' : 'fail')
})

test('2 390: property rows are at least 44 px tall', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] }, hasTouch: true, isMobile: true })
  const p = await ctx.newPage()
  watch(p, 'owner390')
  await signInAs(p, 'owner')
  await openTask(p)
  await shot(p, 'tp-390')
  const h = await p.evaluate((labels) => labels.map((l) => {
    const b = [...document.querySelectorAll('button[aria-label]')].find((e) => e.getAttribute('aria-label') === l && e.offsetParent !== null)
    if (!b) return { l, h: null }
    const row = b.closest('[class*="min-h"]') || b.parentElement
    return { l, btn: Math.round(b.getBoundingClientRect().height), row: Math.round(row.getBoundingClientRect().height) }
  }), LABELS)
  const small = h.filter((x) => x.h !== null && (x.btn < 44 || x.row < 44))
  rec('T20', 'owner', 'At 390 every property row and its value button is at least 44 px', h.some((x) => x.btn) && small.length === 0 ? 'pass' : 'fail', JSON.stringify(small.length ? small : h).slice(0, 300))
  const xs = await valueX(p)
  const vals = Object.values(xs).filter((v) => v !== null)
  rec('T21', 'owner', 'At 390 the values still start at one x (within 1 px)', vals.length >= 6 && Math.max(...vals) - Math.min(...vals) <= 1 ? 'pass' : 'info', JSON.stringify(xs))
  rec('T22', 'owner', 'No sideways scroll at 390', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1) ? 'pass' : 'fail')
  await ctx.close()
})

test.afterAll(async () => {
  try {
    const o = pages.owner
    for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`)
    for (const pid of S.projects) await api(o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {})
  } catch {}
  fs.writeFileSync(path.join(shots, 'tp-results.json'), JSON.stringify(rows, null, 2))
  const c = (x) => rows.filter((r) => r.status === x).length
  console.log('TPSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), console: [...new Set(gate)].slice(0, 10) }))
})
