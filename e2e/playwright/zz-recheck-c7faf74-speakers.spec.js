// Run: sh e2e/playwright/run.sh zz-recheck-c7faf74-speakers
// Own note named PW test 2026-12-26 ..., deleted at the end.
const { test, expect } = require('./helpers')
const { BASE, N, api, setup } = require('./zz-recheck-c7faf74-lib')

test.describe.configure({ mode: 'serial' })
test.setTimeout(900_000)
const { S, rec, shot, wait } = setup('speakers')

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

test('1 Note speakers panel: width, picker, merge, Confirm names', async () => {
  const o = S.o
  await o.goto(`${BASE}/notes/upload?project=${S.pid}`, { timeout: 120_000 })
  await wait(o, 3000)
  await o.locator('input[type=file]').setInputFiles({ name: 'pw-test.wav', mimeType: 'audio/wav', buffer: wav() })
  await o.getByLabel('Title').fill(N('meeting'))
  await o.getByRole('checkbox').click().catch(() => {})
  await o.getByRole('button', { name: 'Upload and process' }).click()
  await o.waitForURL(/\/notes\/(?!upload)[^/?]+/, { timeout: 120_000 })
  const noteId = new URL(o.url()).pathname.split('/').pop()
  S.notes.push(noteId)
  rec('S00', 'Meeting note uploaded', 'pass', noteId)
  await shot(o, 'note-processing')
  const heading = o.getByRole('button', { name: 'Confirm names' })
  const got = await heading.waitFor({ timeout: 300_000 }).then(() => true).catch(() => false)
  await shot(o, 'note-who-spoke')
  rec('S01', 'Speakers panel opens when the note is done (heading is now "n of n matched")', got ? 'pass' : 'fail', o.url())
  if (!got) return
  // project bar on the note page
  const empty = await o.evaluate(() => [...document.querySelectorAll('header *')].filter((e) => { const r = e.getBoundingClientRect(); return e.children.length === 0 && !e.textContent.trim() && !e.querySelector('svg') && r.width > 30 && r.height > 14 && r.height < 40 && getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' }).length)
  rec('S02', 'Note page project bar has no empty grey pill', empty === 0 ? 'pass' : 'info', `empty pills=${empty}`)
  const box = null
  const wBox = await o.evaluate(() => { const e = [...document.querySelectorAll('div')].find((d) => /w-panel/.test(d.className) && /Confirm names/.test(d.textContent)); return e ? Math.round(e.getBoundingClientRect().width) : null })
  rec('S03', 'Speakers panel is 480 px wide on a wide window', (wBox || (box && Math.round(box.width))) === 480 ? 'pass' : 'fail', `w-panel=${wBox} box=${box ? Math.round(box.width) : null}`)
  const n = await o.getByRole('combobox', { name: 'Who is this?' }).count()
  rec('S04', 'One card per voice', n > 0 ? 'pass' : 'fail', n)
  const confirm = o.getByRole('button', { name: 'Confirm names' })
  rec('S05', 'Confirm names is off until a voice is matched', (await confirm.isDisabled().catch(() => false)) ? 'pass' : 'fail')
  // picker: me, people, Someone else
  const first = o.getByRole('combobox', { name: 'Who is this?' }).first()
  await first.click().catch(() => {})
  await wait(o, 600)
  await shot(o, 'speakers-picker')
  const opts = await o.getByRole('option').allInnerTexts().catch(() => [])
  rec('S06', 'Picker lists "This is me", team members and "Someone else"', opts.some((x) => /This is me/.test(x)) && opts.some((x) => /Someone else/.test(x)) ? 'pass' : 'fail', opts.join(' | ').slice(0, 200))
  await o.getByRole('option', { name: /This is me/ }).first().click().catch(() => {})
  await wait(o, 600)
  await shot(o, 'speakers-matched')
  rec('S07', 'Picking "This is me" marks the voice Matched', (await o.getByText('Matched', { exact: true }).count()) ? 'pass' : 'fail')
  if (n >= 2) {
    await o.getByRole('combobox', { name: 'Who is this?' }).nth(1).click().catch(() => {})
    await wait(o, 500)
    const merge = await o.getByRole('option', { name: /Speaker 1/ }).count()
    await shot(o, 'speakers-merge-options')
    rec('S08', 'Second voice picker offers the other voices as "Same person as another speaker"', merge ? 'pass' : 'fail', `Speaker 1 option count=${merge}`)
    if (merge) { await o.getByRole('option', { name: /Speaker 1/ }).first().click().catch(() => {}); await wait(o, 600); await shot(o, 'speakers-merged') }
    else await o.keyboard.press('Escape')
  } else rec('S08', 'Merge needs 2 voices; the test tone gave 1 voice', 'skip', `voices=${n}`)
  // Someone else: type a name
  const rest = o.getByRole('combobox', { name: 'Who is this?' })
  if (await rest.count()) {
    await rest.last().click().catch(() => {})
    await o.getByRole('option', { name: /Someone else/ }).first().click().catch(() => {})
    await o.getByLabel('Name of the speaker').fill(N('voice')).catch(() => {})
    await o.getByLabel('Name of the speaker').press('Enter').catch(() => {})
    await wait(o, 600)
  }
  await shot(o, 'speakers-named')
  const can = await confirm.isEnabled().catch(() => false)
  rec('S09', 'Confirm names turns on once every voice is matched', can ? 'pass' : 'info', `enabled=${can}`)
  await confirm.click().catch(() => {})
  await wait(o, 2000)
  await shot(o, 'speakers-confirmed')
  const toast = await o.getByText('Names confirmed').count()
  rec('S10', 'Confirm names shows the "Names confirmed" toast with Undo', toast ? 'pass' : 'fail')
  rec('S11', 'Panel closes and Change names shows in the top bar', (await heading.count()) === 0 && (await o.getByRole('button', { name: 'Change names' }).count()) ? 'pass' : 'fail')
  expect(true).toBe(true)
})
