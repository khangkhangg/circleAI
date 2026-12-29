// UX test 2026-12-25 key result panel: seed (kept for Neo) or clean
const { test, signIn, shared, share } = require('./helpers')
const DAY = '2026-12-25'
const BASE = 'http://localhost:5275'
async function api(p, m, u, b) {
  for (let i = 0; i < 5; i++) {
    const r = await p.evaluate(async ([m, u, b]) => { const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await res.text(); let j = null; try { j = JSON.parse(t) } catch {} return { status: res.status, json: j } }, [m, u, b])
    if ([429, 503].includes(r.status)) { await p.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
}
test.setTimeout(600000)
test('plant', async ({ page }) => {
  await page.goto(BASE + '/objectives', { waitUntil: 'load' })
  const ws = (await api(page, 'GET', '/api/v1/workspaces')).json.find(w => w.name === 'Harbor & Finch').id
  const A = `/ai/workspaces/${ws}`
  const q = Math.floor(new Date().getMonth() / 3) + 1
  const period = `${new Date().getFullYear()}-Q${q}`
  const mem = (await api(page, 'GET', `/api/v1/workspaces/${ws}/members?limit=200`)).json
  const m1 = (mem.items || mem).find(x => (x.email || '').includes('member1'))
  const obj = (await api(page, 'POST', `${A}/objectives`, { period, name: `UX test ${DAY} objective`, visible: 'everyone' })).json.id
  const k1 = (await api(page, 'POST', `${A}/objectives/${obj}/key-results`, { name: `UX test ${DAY} bookings online`, unit: 'number', how: 'typed', start: 0, target: 40, owner_id: m1.user_id })).json.id
  const k2 = (await api(page, 'POST', `${A}/objectives/${obj}/key-results`, { name: `UX test ${DAY} empty one`, unit: 'number', how: 'typed', start: 0, target: 20, owner_id: m1.user_id })).json.id
  for (const [v, c] of [[28, 'on_track'], [31, 'on_track'], [33, 'at_risk']]) await api(page, 'POST', `${A}/key-results/${k1}/check-ins`, { value: v, confidence: c, note: `UX test ${DAY} note ${v}` })
  share({ ws, A, period, obj, k1, k2, m1: m1.user_id })
  console.log('SEED', JSON.stringify(shared()))
})
test('remove', async ({ page }) => {
  await page.goto(BASE + '/objectives', { waitUntil: 'load' })
  const s = shared()
  for (const k of [s.k1, s.k2, ...(s.extra || [])]) if (k) await api(page, 'DELETE', `${s.A}/key-results/${k}`)
  if (s.obj) console.log('OBJDEL', (await api(page, 'DELETE', `${s.A}/objectives/${s.obj}`)).status)
})
