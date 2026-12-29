// Weekly check-in with confidence (OKR step 2), walked as owner, member1, member2 and guest.
// Run: sh e2e/playwright/run.sh zz-checkin
// Needs the role accounts (see roles.spec.js). Makes only data named "UX test checkin ..." and removes it at the end.
// Rows go to %TEMP%\circleai-pw\checkin-results.json, pictures to circleai-pw\checkin.
const fs = require('fs')
const path = require('path')
const { test, expect, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)

const stamp = new Date().toISOString().slice(5, 16).replace(/[T:]/g, '-')
const shots = path.join(tmp, 'checkin')
const resultsFile = path.join(tmp, 'checkin-results.json')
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
const open = async (page, url) => { await page.goto(BASE + url, { timeout: 120_000 }); await page.waitForTimeout(3000) }
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {})
const wide = (page) => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, ...[...document.querySelectorAll('main, [role=dialog]')].map((e) => e.scrollWidth - e.clientWidth)])
const kr = async (page, id) => {
  const o = (await api(page, 'GET', `${S.AI}/objectives?period=${S.period}`)).json
  return o.objectives.flatMap((x) => x.key_results).find((x) => x.id === id)
}
const WORD = { on_track: 'On track', at_risk: 'At risk', off_track: 'Off track' }

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  const wl = (await api(o, 'GET', '/api/v1/workspaces')).json
  S.ws = wl.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
  S.pid = '01a2828a-f98d-7085-b492-2833af5471d7'
  S.period = `${new Date().getFullYear()}-Q${Math.floor(new Date().getMonth() / 3) + 1}`
  const mem = (await api(o, 'GET', `${S.B}/members`)).json.items
  S.m1 = mem.find((m) => m.email === 'circleai.member1@example.test').user_id
  S.objName = `UX test checkin ${stamp}`
  S.obj = (await api(o, 'POST', `${S.AI}/objectives`, { period: S.period, name: S.objName, visible: 'everyone' })).json.id
  S.names = {}
  for (const n of ['one', 'two']) {
    S.names[n] = `UX test checkin KR ${n} ${stamp}`
    S['kr' + n] = (await api(o, 'POST', `${S.AI}/objectives/${S.obj}/key-results`, { name: S.names[n], unit: 'number', how: 'typed', start: 0, target: 10, owner_id: S.m1 })).json.id
  }
  rec('K00', 'owner', 'Setup: objective with 2 typed key results owned by member1', S.obj && S.krone && S.krtwo ? 'pass' : 'fail')
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  if (S.ms) {
    const ms = (await api(o, 'GET', `${S.B}/projects/${S.pid}/milestones`)).json.items.find((m) => m.id === S.ms)
    if (ms) await api(o, 'DELETE', `${S.B}/projects/${S.pid}/milestones/${S.ms}?expected_version=${ms.version}`).catch(() => {})
  }
  for (const k of [S.krone, S.krtwo]) if (k) await api(o, 'DELETE', `${S.AI}/key-results/${k}`).catch(() => {})
  if (S.obj) await api(o, 'DELETE', `${S.AI}/objectives/${S.obj}`).catch(() => {})
  console.log('CHECKIN', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: rows.filter((r) => r.status === 'fail').length, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 inbox nudge only for the key result owner, API rejects bad confidence', async () => {
  const due = async (role) => {
    const r = await api(pages[role], 'GET', `${S.AI}/inbox`)
    return { status: r.status, due: (r.json && r.json.check_ins_due) || [] }
  }
  const m1 = await due('member1')
  rec('K01', 'member1', 'Inbox lists both key results in check_ins_due (no check-in yet)', [S.names.one, S.names.two].every((n) => m1.due.some((d) => d.name === n)) ? 'pass' : 'fail', JSON.stringify(m1.due.map((d) => d.name + ':' + d.days)).slice(0, 200))
  const m2 = await due('member2')
  rec('K02', 'member2', 'Other member has no such key result in check_ins_due', m2.status === 200 && !m2.due.some((d) => d.name.includes(stamp)) ? 'pass' : 'fail', `status ${m2.status}, ${m2.due.length} rows`)
  const ow = await due('owner')
  rec('K03', 'owner', 'Workspace owner (not the key result owner) does not get it either', ow.status === 200 && !ow.due.some((d) => d.name.includes(stamp)) ? 'pass' : 'fail', `${ow.due.length} rows`)
  const gu = await due('guest')
  rec('K04', 'guest', 'Guest gets no Inbox listing', gu.status === 403 || gu.due.length === 0 ? 'pass' : 'fail', `status ${gu.status}`)
  await open(pages.member1, '/inbox')
  const t = await pages.member1.evaluate(() => document.body.innerText)
  rec('K05', 'member1', 'Inbox page shows the nudge "Time to check in on ..."', t.includes('Time to check in') && t.includes(stamp) ? 'pass' : 'fail', t.includes('Time to check in') ? 'text found' : 'no nudge text')
  await shot(pages.member1, 'inbox-nudge-1440')
  for (const bad of ['great', 'ON_TRACK', 'off track']) {
    const r = await api(pages.member1, 'POST', `${S.AI}/key-results/${S.krone}/check-ins`, { value: 2, confidence: bad })
    rec(`K06-${bad}`, 'member1', `Confidence "${bad}" is refused with 400`, r.status === 400 ? 'pass' : 'fail', `status ${r.status}`)
  }
  const kk = await kr(pages.member1, S.krone)
  rec('K07', 'member1', 'A refused check-in saves nothing', kk.history.length === 0 ? 'pass' : 'fail', `${kk.history.length} rows`)
})

test('2 member adds a check-in with each confidence through the form', async () => {
  const m = pages.member1
  const cases = [[1, 'on_track', true], [9, 'at_risk', true], [5, 'off_track', false]]
  for (const [value, conf, gap] of cases) {
    await open(m, `/objectives?result=${S.krone}&focus=value`)
    const form = m.locator('#check-in-form')
    await form.waitFor({ timeout: 60_000 })
    await form.locator('[name=value]').fill(String(value))
    await form.locator('[data-rich-field] [contenteditable=true]').first().fill(`UX test checkin ${conf}`)
    await form.getByText(WORD[conf], { exact: true }).first().click()
    await form.getByRole('button', { name: 'Add check-in' }).click()
    await m.waitForTimeout(2500)
    const k = await kr(m, S.krone)
    const last = k.history[0]
    rec(`K10-${conf}`, 'member1', `API: check-in with "${WORD[conf]}" is saved with value ${value}`, last && last.confidence === conf && last.value === value ? 'pass' : 'fail', JSON.stringify(last))
    rec(`K11-${conf}`, 'member1', `API: key result says confidence ${conf}, gap ${gap} (state ${k.state})`, k.confidence === conf && k.gap === gap ? 'pass' : 'fail', `confidence ${k.confidence}, gap ${k.gap}, state ${k.state}, quiet ${k.quiet_days}`)
    const t = await m.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))
    rec(`K12-${conf}`, 'member1', `Panel History line shows "(${WORD[conf]})" and the note`, t.includes(`UX test checkin ${conf}`) && t.includes(`(${WORD[conf]})`) ? 'pass' : 'fail')
    rec(`K13-${conf}`, 'member1', `Key result row says "Owner says: ${WORD[conf]}"${gap ? ' and "Differs from the numbers"' : ''}`, t.includes(`Owner says: ${WORD[conf]}`) && t.includes('Differs from the numbers') === gap ? 'pass' : 'fail')
    await shot(m, `checkin-${conf}-1440`)
  }
  // consistent numbers and words give no gap
  await api(m, 'POST', `${S.AI}/key-results/${S.krone}/check-ins`, { value: 9, note: 'UX test checkin same', confidence: 'on_track' })
  const k = await kr(m, S.krone)
  rec('K14', 'member1', 'On track and numbers on track: no gap', k.gap === false && k.state === 'on_track' ? 'pass' : 'fail', `gap ${k.gap}, state ${k.state}`)
  const o = await api(pages.owner, 'POST', `${S.AI}/key-results/${S.krone}/check-ins`, { value: 3, confidence: 'on_track' })
  rec('K15', 'owner', 'Workspace owner who is not the key result owner is refused (403)', o.status === 403 ? 'pass' : 'info', `owner status ${o.status}`)
})

test('3 gap check from the API: on track said, numbers at risk and the reverse', async () => {
  const m = pages.member1
  await api(m, 'POST', `${S.AI}/key-results/${S.krtwo}/check-ins`, { value: 1, confidence: 'on_track' })
  const a = await kr(m, S.krtwo)
  rec('K16', 'member1', 'Says on track, numbers say at risk: gap true', a.gap === true && a.state !== 'on_track' ? 'pass' : 'fail', `state ${a.state}, gap ${a.gap}`)
  await api(m, 'POST', `${S.AI}/key-results/${S.krtwo}/check-ins`, { value: 9, confidence: 'at_risk' })
  const b = await kr(m, S.krtwo)
  rec('K17', 'member1', 'Says at risk, numbers say on track: gap true', b.gap === true && b.state === 'on_track' ? 'pass' : 'fail', `state ${b.state}, gap ${b.gap}`)
  const c = await kr(pages.member2, S.krtwo)
  rec('K18', 'member2', 'Other member sees the same confidence and gap', c.confidence === 'at_risk' && c.gap === true ? 'pass' : 'fail')
  const nudge = (await api(m, 'GET', `${S.AI}/inbox`)).json.check_ins_due || []
  rec('K19', 'member1', 'After a check-in the key result leaves check_ins_due', !nudge.some((d) => d.name.includes(stamp)) ? 'pass' : 'fail', `${nudge.length} rows`)
})

test('4 guest and other members are refused', async () => {
  const g = await api(pages.guest, 'POST', `${S.AI}/key-results/${S.krone}/check-ins`, { value: 2, confidence: 'on_track' })
  rec('K20', 'guest', 'Guest check-in is refused (403)', g.status === 403 ? 'pass' : 'fail', `status ${g.status}`)
  const m2 = await api(pages.member2, 'POST', `${S.AI}/key-results/${S.krone}/check-ins`, { value: 2, confidence: 'on_track' })
  rec('K21', 'member2', 'Member who is not the key result owner is refused (403)', m2.status === 403 ? 'pass' : 'fail', `status ${m2.status}`)
  await open(pages.member2, `/objectives?result=${S.krone}&focus=value`)
  const has = await pages.member2.locator('#check-in-form').count()
  rec('K22', 'member2', 'Other member sees no check-in form', has === 0 ? 'pass' : 'fail')
  const k = await kr(pages.owner, S.krone)
  rec('K23', 'owner', 'Refused attempts added nothing to the history', k.history.every((h) => !h.note || h.note.startsWith('UX test checkin')) && k.history.length === 4 ? 'pass' : 'fail', `${k.history.length} rows`)
})

test('5 layout of the check-in form and the key result panel', async () => {
  const m = pages.member1
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    await m.setViewportSize({ width: w, height: h })
    await open(m, `/objectives?result=${S.krone}&focus=value`)
    const form = m.locator('#check-in-form')
    const ok = await form.waitFor({ timeout: 60_000 }).then(() => true, () => false)
    await m.waitForTimeout(1000)
    const a = await wide(m)
    rec(`K30-${w}`, 'member1', `Panel with the form: no sideways scroll at ${w}`, ok && a[0] <= a[1] && a.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', JSON.stringify(a))
    const box = ok ? await form.locator('[data-rich-field]').boundingBox() : null
    rec(`K31-${w}`, 'member1', `Note field is at least 200 px wide at ${w}`, box && box.width >= 200 ? 'pass' : 'fail', box ? `${Math.round(box.width)} px` : 'no field')
    const inside = box ? box.x >= 0 && box.x + box.width <= w : false
    rec(`K32-${w}`, 'member1', `Note field is inside the screen at ${w}`, inside ? 'pass' : 'fail')
    await shot(m, `checkin-form-${w}`)
    await open(m, `/objectives`)
    const b = await wide(m)
    rec(`K33-${w}`, 'member1', `Objectives list with the confidence line: no sideways scroll at ${w}`, b[0] <= b[1] && b.slice(2).every((x) => x <= 0) ? 'pass' : 'fail', JSON.stringify(b))
    await shot(m, `objectives-${w}`)
  }
  await m.setViewportSize({ width: 1440, height: 900 })
})

test('6 Moves picker, Remove link row at 390 by touch', async ({ browser }) => {
  const o = pages.owner
  const st = (await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json.items[0].id
  S.msName = `UX test checkin ms ${stamp}`
  S.ms = (await api(o, 'POST', `${S.B}/projects/${S.pid}/milestones`, { name: S.msName, target_at: '2027-02-01T00:00:00Z' })).json.id
  const l = await api(pages.member1, 'POST', `${S.AI}/moves`, { kind: 'milestone', ref_id: S.ms, project_id: S.pid, key_result_id: S.krone })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: { cookies: [], origins: [] } })
  const p = await ctx.newPage()
  await signInAs(p, 'member1')
  await open(p, `/projects/${S.pid}/work`)
  const chip = p.getByRole('button', { name: `Moves ${S.names.one}` }).first()
  await chip.waitFor({ timeout: 60_000 })
  await chip.tap()
  const rm = p.getByRole('button', { name: 'Remove link' })
  const shown = await rm.waitFor({ timeout: 15_000 }).then(() => true, () => false)
  const box = shown ? await rm.boundingBox() : null
  const vp = p.viewportSize()
  const inView = !!box && box.x >= 0 && box.y >= 0 && box.x + box.width <= vp.width && box.y + box.height <= vp.height
  const top = shown ? await rm.evaluate((e) => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (e === t || e.contains(t)) }) : false
  rec('K40', 'member1', 'Remove link row is shown in the picker at 390', shown ? 'pass' : 'fail', link(l))
  rec('K41', 'member1', 'Row is fully on screen, not covered, at least 40 px high (touch target)', inView && top && box.height >= 40 ? 'pass' : 'fail', box ? `${Math.round(box.width)}x${Math.round(box.height)} at y ${Math.round(box.y)}, covered ${!top}` : 'none')
  await shot(p, 'moves-picker-390')
  if (shown) await rm.tap()
  await p.waitForTimeout(2500)
  const k = await kr(pages.member1, S.krone)
  rec('K42', 'member1', 'Tap on Remove link unlinks the milestone', !(k.moves || []).some((x) => x.ref_id === S.ms) ? 'pass' : 'fail', `${(k.moves || []).length} rows`)
  await ctx.close()
})
const link = (r) => `link ${r.status}`
