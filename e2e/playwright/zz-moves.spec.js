// Moves link (OKR step 1), walked as owner, member1 and guest. Run: sh e2e/playwright/run.sh moves
// Needs the role accounts (see roles.spec.js). Makes only data named "UX test moves ..." and removes it at the end.
// Rows go to %TEMP%\circleai-pw\moves-results.json, pictures to circleai-pw\moves.
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const stamp = new Date().toISOString().slice(5, 16).replace(/[T:]/g, '-')
const shots = path.join(tmp, 'moves')
const resultsFile = path.join(tmp, 'moves-results.json')
fs.mkdirSync(shots, { recursive: true })
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 1))
}
const BASE = 'http://localhost:5275'
const pages = {}
const S = {}

async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text }
    }, [method, url, body])
    if ([502, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  throw new Error(`${method} ${url} kept failing`)
}
const open = async (page, url) => { await page.goto(BASE + url, { timeout: 120_000 }); await page.waitForTimeout(4000) }
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {})
const wide = (page) => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, ...[...document.querySelectorAll('main, [role=dialog]')].map((e) => e.scrollWidth - e.clientWidth)])
const opacity = (loc) => loc.evaluate((e) => Number(getComputedStyle(e).opacity))
const pick = (page, name) => page.getByRole("option", { name }).first().click()
const moves = async (page, kr) => {
  const o = (await api(page, 'GET', `${S.AI}/objectives?period=${S.period}`)).json
  const k = o.objectives.flatMap((x) => x.key_results).find((x) => x.id === kr)
  return (k && k.moves) || []
}

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'member1', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  const wl = (await api(o, 'GET', '/api/v1/workspaces')).json
  S.ws = wl.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  const list = (await api(o, 'GET', `${S.B}/projects`)).json.items
  S.pid = (list.find((p) => p.name === 'Roles test 2026-12-17') || { id: '01a2828a-f98d-7085-b492-2833af5471d7' }).id
  const q = Math.floor(new Date().getMonth() / 3) + 1
  S.period = `${new Date().getFullYear()}-Q${q}`
  const ob = (await api(o, 'POST', `${S.AI}/objectives`, { period: S.period, name: `UX test moves ${stamp}`, visible: 'everyone' })).json
  S.obj = ob.id
  for (const n of ['one', 'two']) {
    const k = (await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: `UX test moves KR ${n} ${stamp}`, unit: 'number', how: 'typed', target: 10 })).json
    S['kr' + n] = k.id
  }
  const st = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json.items[0].id
  S.msName = `UX test moves ms ${stamp}`
  S.ftName = `UX test moves feature ${stamp}`
  const mr = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: S.msName, target_at: '2027-02-01T00:00:00Z' })).json
  S.ms = mr.id
  S.msVersion = mr.version
  const tr = (await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: st, title: S.ftName, milestone_id: S.ms })).json
  S.ft = tr.id
  S.ftVersion = tr.version
  await api(o, 'PUT', `${S.AI}/tasks/${S.ft}/feature`, {})
  // a private project that only the owner can open
  S.privName = `UX test moves private ${stamp}`
  const pp = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: S.privName, key: 'UXM', color: '#5e6ad2' }, start: '2026-12-18', access: 'invited', guests: false, ai: 'off' })
  S.priv = pp.json.id
  S.privMsName = `UX test moves private ms ${stamp}`
  S.privMs = (await api(o, 'POST', `${S.B}/projects/${S.priv}/milestones`, { name: S.privMsName, target_at: '2027-02-01T00:00:00Z' })).json.id
  const link = await api(o, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: S.privMs, project_id: S.priv, key_result_id: S.krone })
  rec('M00', 'owner', 'Setup: objective with 2 key results, milestone, feature, private project with a linked milestone', link.status === 200 && S.ms && S.ft && S.priv ? 'pass' : 'fail', `link ${link.status}`)
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  for (const k of [S.krone, S.krtwo]) if (k) await api(o, 'DELETE', `${S.AI}/key-results/${k}`).catch(() => {})
  if (S.obj) await api(o, 'DELETE', `${S.AI}/objectives/${S.obj}`).catch(() => {})
  if (S.ms) await api(o, 'DELETE', `${S.B}/projects/${S.pid}/milestones/${S.ms}?expected_version=${S.msVersion}`).catch(() => {})
  if (S.ft) await api(o, 'DELETE', `${S.B}/tasks/${S.ft}?expected_version=${S.ftVersion}`).catch(() => {})
  if (S.priv) await api(o, 'PATCH', `${S.AI}/projects/${S.priv}/archive`, { archived: true }).catch(() => {})
  const bad = rows.filter((r) => r.status === 'fail').length
  console.log('MOVES', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: bad, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 member links and unlinks a milestone and a feature, chip shows on hover and focus', async () => {
  const m = pages.member1
  await open(m, `/projects/${S.pid}/work`)
  const msBtn = m.getByRole('button', { name: `Link ${S.msName} to a key result` })
  await msBtn.waitFor({ timeout: 60_000 })
  const row = msBtn.locator('xpath=ancestor::*[contains(@class,"group")][1]')
  await m.mouse.move(5, 5)
  const idle = await opacity(msBtn)
  await row.hover()
  const hover = await opacity(msBtn)
  rec('M01', 'member1', 'Chip on an unlinked milestone row is hidden at rest and shows on hover', idle < 0.1 && hover > 0.9 ? 'pass' : 'fail', `opacity ${idle} then ${hover}`)
  await m.mouse.move(5, 5)
  let focused = false
  await m.keyboard.press('Tab')
  await msBtn.focus()
  focused = await msBtn.evaluate((e) => e === document.activeElement)
  const foc = focused ? await opacity(msBtn) : -1
  rec('M02', 'member1', 'Chip shows when it gets keyboard focus', focused && foc > 0.9 ? 'pass' : 'fail', focused ? `opacity ${foc}` : 'chip not focusable')
  await shot(m, 'work-chip-focus-1440')

  // link the milestone
  await row.hover()
  await msBtn.click()
  await pick(m, `UX test moves KR one ${stamp}`)
  await m.waitForTimeout(2500)
  const a = await moves(m, S.krone)
  rec('M03', 'member1', 'Member links a milestone to a key result', a.some((x) => x.kind === 'milestone' && x.ref_id === S.ms) ? 'pass' : 'fail', JSON.stringify(a.map((x) => x.kind + ':' + x.name)))
  await expect(m.getByRole('button', { name: new RegExp(`Moves UX test moves KR one ${stamp}`) }).first()).toBeVisible()
  rec('M03b', 'member1', 'The chip changes at once to the key result name', 'pass')

  // link the feature (open the milestone group first)
  await m.getByText(S.msName, { exact: true }).first().click()
  const ftBtn = m.getByRole('button', { name: `Link ${S.ftName} to a key result` })
  await ftBtn.waitFor({ timeout: 30_000 })
  await ftBtn.locator('xpath=ancestor::*[contains(@class,"group")][1]').hover()
  await ftBtn.click()
  await pick(m, `UX test moves KR two ${stamp}`)
  await m.waitForTimeout(2500)
  const b = await moves(m, S.krtwo)
  rec('M04', 'member1', 'Member links a feature to a key result', b.some((x) => x.kind === 'feature' && x.ref_id === S.ft) ? 'pass' : 'fail', JSON.stringify(b.map((x) => x.kind + ':' + x.name)))
  await shot(m, 'work-linked-1440')
  const band = m.getByRole('region', { name: 'Key results this project moves' })
  rec('M05', 'member1', 'Band at the top of Work lists the key results this project moves', (await band.count()) && (await band.innerText()).includes(`KR one ${stamp}`) ? 'pass' : 'fail', (await band.count()) ? (await band.innerText()).replace(/\s+/g, ' ').slice(0, 150) : 'no band')
  await shot(m, 'work-band-1440')
})

test('2 key result panel lists the work, layout at 1440, 1024 and 390', async () => {
  const m = pages.member1
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    await m.setViewportSize({ width: w, height: h })
    await open(m, `/projects/${S.pid}/work`)
    const band = await m.getByRole('region', { name: 'Key results this project moves' }).waitFor({ timeout: 40_000 }).then(() => true, () => false)
    rec(`M05-${w}`, 'member1', `Band of key results is on the Work page at ${w}`, band ? 'pass' : 'fail')
    await shot(m, `work-${w}`)
    const a = await wide(m)
    rec(`M06-${w}`, 'member1', `Work page has no sideways scroll at ${w}`, a[0] <= a[1] && a.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', JSON.stringify(a))
    await open(m, `/objectives?result=${S.krone}&focus=value`)
    const panel = await m.getByText('Work that moves this').first().waitFor({ timeout: 60_000 }).then(() => true, () => false)
    rec(`M07p-${w}`, 'member1', `Key result panel opens with its work list at ${w}`, panel ? 'pass' : 'fail')
    await shot(m, `kr-panel-${w}`)
    const b = await wide(m)
    const txt = await m.evaluate(() => document.body.innerText)
    rec(`M07-${w}`, 'member1', `Key result panel has no sideways scroll at ${w}`, b[0] <= b[1] && b.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', JSON.stringify(b))
    if (w === 1440) {
      rec('M08', 'member1', 'Key result panel lists the linked milestone under "Work that moves this"', txt.includes('Work that moves this') && txt.includes(S.msName) ? 'pass' : 'fail', txt.includes('Work that moves this') ? 'heading found' : 'no heading')
      rec('M09', 'member1', 'A project the member cannot open does not show its work under the key result', !txt.includes(S.privMsName) && !txt.includes(S.privName) ? 'pass' : 'fail')
    }
  }
  await m.setViewportSize({ width: 1440, height: 900 })
})

test('3 private project work stays hidden from the member, owner sees it', async () => {
  const m = pages.member1
  const mine = await moves(m, S.krone)
  rec('M10', 'member1', 'API: key result moves have no row of the private project', mine.every((x) => x.project_id !== S.priv) ? 'pass' : 'fail', `${mine.length} rows`)
  const own = await moves(pages.owner, S.krone)
  rec('M11', 'owner', 'API: owner sees the private project row (so the hiding is by access, not a missing link)', own.some((x) => x.project_id === S.priv) ? 'pass' : 'fail', `${own.length} rows`)
  await open(pages.owner, `/objectives?result=${S.krone}&focus=value`)
  await pages.owner.getByText(S.privMsName).first().waitFor({ timeout: 30_000 }).catch(() => {})
  const t = await pages.owner.evaluate(() => document.body.innerText)
  rec('M12', 'owner', 'Owner sees the private milestone in the key result panel', t.includes(S.privMsName) ? 'pass' : 'fail')
  await shot(pages.owner, 'kr-panel-owner-1440')
  const r = await api(m, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: S.privMs, project_id: S.priv, key_result_id: S.krtwo })
  rec('M13', 'member1', 'Member cannot link work of a project they cannot open (404)', r.status === 404 ? 'pass' : 'fail', `status ${r.status}`)
})

test('4 guest sees no Moves and POST /ai/moves is refused', async () => {
  const g = pages.guest
  const r = await api(g, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: S.ms, project_id: S.pid, key_result_id: S.krone })
  rec('M14', 'guest', 'POST /ai/moves is refused for the guest', r.status === 403 ? 'pass' : 'fail', `status ${r.status} ${String(r.text).slice(0, 80)}`)
  const u = await api(g, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: S.ms, project_id: S.pid, key_result_id: null })
  rec('M15', 'guest', 'Unlink by the guest is refused too', u.status === 403 ? 'pass' : 'fail', `status ${u.status}`)
  const still = await moves(pages.member1, S.krone)
  rec('M16', 'owner', 'The guest attempts changed nothing', still.some((x) => x.ref_id === S.ms) ? 'pass' : 'fail')
  await open(g, `/projects/${S.pid}/work`)
  const t = await g.evaluate(() => document.body.innerText)
  const hasChip = await g.getByRole('button', { name: /Link .* to a key result|^Moves /i }).count()
  rec('M17', 'guest', 'Guest sees no Moves band and no chip', !t.includes('Key results this project moves') && hasChip === 0 ? 'pass' : 'fail', `url ${g.url().replace(BASE, '')}, chips ${hasChip}`)
  await shot(g, 'guest-work-1440')
  const o = await api(g, 'GET', `${S.AI}/objectives?period=${S.period}`)
  const seen = JSON.stringify(o.json || {}).includes(S.ms)
  rec('M18', 'guest', 'Objectives data for the guest has no linked work', !seen ? 'pass' : 'info', `status ${o.status}, milestone id in payload: ${seen}`)
})

test('5 member unlinks both, links are gone', async () => {
  const m = pages.member1
  await open(m, `/projects/${S.pid}/work`)
  const msBtn = m.getByRole('button', { name: new RegExp(`Moves UX test moves KR one ${stamp}`) }).first()
  await msBtn.waitFor({ timeout: 60_000 })
  await msBtn.click()
  await pick(m, `UX test moves KR one ${stamp}`)
  await m.waitForTimeout(2500)
  const a = await moves(m, S.krone)
  rec('M19', 'member1', 'Member unlinks the milestone by picking the current key result again', a.every((x) => x.ref_id !== S.ms) ? 'pass' : 'fail', `${a.length} rows left`)
  let ftBtn = m.getByRole('button', { name: new RegExp(`Moves UX test moves KR two ${stamp}`) }).first()
  if (!(await ftBtn.count())) { await m.getByText(S.msName, { exact: true }).first().click(); ftBtn = m.getByRole('button', { name: new RegExp(`Moves UX test moves KR two ${stamp}`) }).first() }
  await ftBtn.waitFor({ timeout: 30_000 })
  await ftBtn.click()
  await pick(m, `UX test moves KR two ${stamp}`)
  await m.waitForTimeout(2500)
  const b = await moves(m, S.krtwo)
  rec('M20', 'member1', 'Member unlinks the feature', b.every((x) => x.ref_id !== S.ft) ? 'pass' : 'fail', `${b.length} rows left`)
  await shot(m, 'work-unlinked-1440')
  const o = await moves(pages.owner, S.krone)
  rec('M21', 'owner', 'Unlinking left the owner link of the private milestone alone', o.some((x) => x.project_id === S.priv) ? 'pass' : 'fail')
})
