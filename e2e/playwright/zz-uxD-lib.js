// Shared helpers for the Tester D specs (Quality and Release as a QA lead).
const fs = require('fs'), path = require('path'), os = require('os')
const DIR = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-23-uxD')
fs.mkdirSync(DIR, { recursive: true })
const PID = '01a2a395-5d23-7993-977c-c68319583862', WS = '01a2701f-01c1-7a7c-b203-c81e95378e7f'
const B = `/api/v1/workspaces/${WS}`
const rowsFile = path.join(os.tmpdir(), 'circleai-pw', 'uxD-rows.json')
fs.mkdirSync(path.dirname(rowsFile), { recursive: true })
const rec = (id, check, status, note = '') => {
  const rows = fs.existsSync(rowsFile) ? JSON.parse(fs.readFileSync(rowsFile, 'utf8')) : []
  rows.push({ id, check, status, note: String(note).slice(0, 400) }); fs.writeFileSync(rowsFile, JSON.stringify(rows, null, 1))
  console.log('RJ', id, status, check, String(note).slice(0, 160))
}
async function api(o, method, url, body) {
  for (let i = 0; i < 4; i++) {
    const r = await o.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
      const text = await res.text(); let json = null; try { json = JSON.parse(text) } catch {}
      return { status: res.status, json, text: text.slice(0, 400) }
    }, [method, url, body])
    if ([429, 502, 503].includes(r.status)) { await o.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
  return { status: 0, json: null, text: 'kept failing' }
}
const body = (o) => o.locator('body').innerText().then((t) => t.replace(/\s+/g, ' '))
const shot = (o, name) => o.screenshot({ path: path.join(DIR, name + '.png'), fullPage: true }).catch(() => {})
const h = require('./helpers')
async function go(o, u) { await h.go(o, u); await o.waitForTimeout(1500) }
const mainText = (o) => o.evaluate(() => (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' '))
// shots at 1440, 1024 and 390 wide, full page
async function shots3(o, name) {
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) { await o.setViewportSize({ width: w, height: h }); await o.waitForTimeout(1200); await shot(o, `${name}-${w}`) }
  await o.setViewportSize({ width: 1440, height: 900 })
}
module.exports = { mainText, DIR, PID, WS, B, rec, api, body, shot, go, shots3, rowsFile }
