// Run: sh e2e/playwright/run.sh zz-recheck-7146d62-note
// Own note named PW test 2026-12-26 ..., deleted at the end.
const { test, expect } = require('./helpers')
const { BASE, N, api, setup } = require('./zz-recheck-7146d62-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)

const { S, rec, shot, wait } = setup('note')

function wav(seconds = 5, rate = 16000) {
  const data = Buffer.alloc(seconds * rate * 2)
  for (let i = 0; i < data.length / 2; i++) data.writeInt16LE(Math.round(3000 * Math.sin((i * 440 * 2 * Math.PI) / rate)), i * 2)
  const head = Buffer.alloc(44)
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22)
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34)
  head.write('data', 36); head.writeUInt32LE(data.length, 40)
  return Buffer.concat([head, data])
}
const noHScroll = (p) => p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, main: (() => { const m = document.querySelector('main'); return m ? m.scrollWidth - m.clientWidth : 0 })() }))

test('1 Note page: J K Enter, speaker panel width, no sideways scroll', async () => {
  const o = S.o
  await o.goto(`${BASE}/notes/upload?project=${S.pid}`, { timeout: 120_000 })
  await wait(o, 3000)
  await o.locator('input[type=file]').setInputFiles({ name: 'pw-test.wav', mimeType: 'audio/wav', buffer: wav() })
  await o.getByLabel('Title').fill(N('meeting')).catch(() => {})
  await o.getByRole('checkbox').click().catch(() => {})
  await o.getByRole('button', { name: /Upload and process/ }).click().catch(() => {})
  await o.waitForURL(/\/notes\/(?!upload)[^/?]+/, { timeout: 120_000 }).catch(() => {})
  const noteId = new URL(o.url()).pathname.split('/').pop()
  S.notes.push(noteId)
  rec('N00', 'Note uploaded', /^[\w-]{6,}$/.test(noteId) ? 'pass' : 'fail', noteId)
  const done = await o.getByRole('heading', { name: /Transcript/ }).waitFor({ timeout: 300_000 }).then(() => true).catch(() => false)
  rec('N01', 'Transcript appears', done ? 'pass' : 'fail', o.url())
  if (!done) return
  await wait(o, 1500)
  await shot(o, 'note-page')
  // crumb and header
  const crumb = await o.locator('header').first().innerText().catch(() => '')
  rec('N02', 'Note crumb shows plain text', 'info', crumb.replace(/\s+/g, ' ').slice(0, 120))
  // J K Enter with the transcript closed (first on the page), then open
  const open = o.getByRole('button', { name: /Open transcript|Close transcript/ })
  const label0 = await open.innerText().catch(() => '')
  await o.locator('main').click({ position: { x: 5, y: 5 } }).catch(() => {})
  const focusLine = () => o.evaluate(() => { const e = document.querySelector('[data-line] .border-l-2'); const d = e && e.closest('[data-line]'); return d ? d.getAttribute('data-line') : null })
  await o.keyboard.press('j'); await wait(o, 500)
  const f1 = await focusLine()
  rec('N03', 'J with the transcript closed does something (hint, or opens it)', 'info', `button "${label0}", after J focus line=${f1}, button now "${await open.innerText().catch(() => '')}"`)
  if (/Open transcript/.test(await open.innerText().catch(() => ''))) await open.click().catch(() => {})
  await wait(o, 800)
  const lines = await o.locator('[data-line]').count()
  rec('N04', 'Transcript lines present', lines > 0 ? 'pass' : 'fail', lines)
  const seq = []
  for (const k of ['j', 'j', 'k']) { await o.keyboard.press(k); await wait(o, 350); seq.push(await focusLine()) }
  rec('N05', 'J J K moves the focus bar down, down, up', seq[0] != null && seq[1] !== seq[0] && seq[2] === seq[0] ? 'pass' : 'fail', seq.join(' > '))
  await shot(o, 'note-jk')
  const plays = await o.getByRole('button', { name: /^Play from/ }).count()
  rec('N06', 'One Play button per transcript line', plays === lines ? 'pass' : 'fail', `${plays} buttons, ${lines} lines`)
  await o.keyboard.press('Enter'); await wait(o, 1200)
  const state = await o.getByRole('button', { name: /Pause|Stop/ }).count()
  rec('N07', 'Enter plays the focused line', state > 0 ? 'pass' : 'info', `pause buttons=${state}`)
  const hint = await o.getByText(/J K|J and K|Enter to play/).count()
  rec('N08', 'A hint names the J K Enter keys', hint ? 'pass' : 'info', `hint nodes=${hint}`)
  await o.keyboard.press('Escape')
  // speaker panel
  const who = o.getByRole('button', { name: /speakers? not matched/ })
  const isOpen = () => o.getByRole('button', { name: 'Confirm names' }).count()
  if (await who.count() || await isOpen()) {
    if (!(await isOpen())) { await who.click(); await wait(o, 1200) }
    const w = await o.evaluate(() => { const e = [...document.querySelectorAll('div')].find((d) => /w-panel/.test(d.className) && /Confirm names/.test(d.textContent)); return e ? Math.round(e.getBoundingClientRect().width) : null })
    await shot(o, 'speaker-panel-1440')
    rec('N09', 'Speaker panel is 440 px wide at 1440', w === 440 ? 'pass' : 'fail', `width=${w}`)
    const sc = await noHScroll(o)
    rec('N10', 'No sideways scroll with the panel open at 1440', sc.sw <= sc.cw && sc.main <= 0 ? 'pass' : 'fail', JSON.stringify(sc))
    await o.keyboard.press('Escape')
  } else rec('N09', 'Speaker panel is 440 px wide', 'skip', 'no unmatched speakers on this note')
  for (const [w, h] of [[1024, 800], [390, 844]]) {
    await o.setViewportSize({ width: w, height: h }); await wait(o, 1200)
    const b = o.getByRole('button', { name: /speakers? not matched/ })
    if (await b.count() && !(await o.getByRole('button', { name: 'Confirm names' }).count())) { await b.click().catch(() => {}); await wait(o, 1000) }
    await shot(o, `note-${w}`)
    const sc = await noHScroll(o)
    rec(`N11-${w}`, `No sideways scroll on the note page at ${w}`, sc.sw <= sc.cw && sc.main <= 0 ? 'pass' : 'fail', JSON.stringify(sc))
    await o.keyboard.press('Escape')
  }
  await o.setViewportSize({ width: 1440, height: 900 })
})
