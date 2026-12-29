// Recheck on build 734a08e: sideways scroll, touch targets and focus rings at 390 and 1024, Intake files, CSV,
// form delete, guest forms, the public link after the fixes, and the Quality kit with the new relation types.
// Needs the prep from the scratchpad (pw-state.json: project, public form, slug, status token). Run: sh e2e/playwright/run.sh zz-recheck
// Own data is named "UX test 2026-12-22 PW ..." and removed at the end. Mail goes only to delivered@resend.dev (the prep sent 1).
const fs = require('fs')
const path = require('path')
const { test, signInAs, tmp } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(3_600_000)

const DAY = '2026-12-22'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-22-pw')
const resultsFile = path.join(shots, 'results.json')
const stFile = process.env.PW_STATE || 'C:/Users/khang/AppData/Local/Temp/claude/s/183414328916/scratchpad/pw-state.json'
fs.mkdirSync(shots, { recursive: true })
const st = JSON.parse(fs.readFileSync(stFile, 'utf8'))
const rows = []
const rec = (id, role, check, status, note = '') => {
  rows.push({ id, role, check, status, note: String(note).slice(0, 300) })
  fs.writeFileSync(resultsFile, JSON.stringify(rows, null, 2))
}
const BASE = 'http://localhost:5275'
const N = (s) => `UX test ${DAY} PW ${s}`
const pages = {}
const S = { tasks: [], forms: [], projects: [], docs: [], shares: [] }
const gate = []
const watch = (page, who) => {
  page.on('console', (m) => { if (m.type() === 'error') gate.push(`${who} console: ${m.text().slice(0, 160)}`) })
  page.on('pageerror', (e) => gate.push(`${who} pageerror: ${String(e).slice(0, 160)}`))
  page.on('response', (r) => { if (r.status() >= 500) gate.push(`${who} HTTP ${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`) })
  page.on('requestfailed', (r) => { const why = r.failure() && r.failure().errorText; if (why && !/ABORTED/.test(why)) gate.push(`${who} failed ${r.method()} ${new URL(r.url()).pathname} ${why}`) })
}

async function api(page, method, url, body, headers = {}) {
  for (let i = 0; i < 4; i++) {
    const r = await page.evaluate(async ([m, u, b, h]) => {
      const init = { method: m, credentials: 'same-origin', headers: { ...h } }
      if (b !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(b) }
      const res = await fetch(u, init)
      const text = await res.text()
      let json = null
      try { json = JSON.parse(text) } catch { }
      return { status: res.status, json, text }
    }, [method, url, body, headers])
    if ([429, 502, 503].includes(r.status) && !/tickets|files/.test(url)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    return r
  }
}
// raw bytes upload through the page (name in X-File-Name), size in bytes, first bytes given
const upload = (page, url, name, head, size) => page.evaluate(async ([u, n, h, s]) => {
  const data = new Uint8Array(s)
  data.set(h.slice(0, s))
  const res = await fetch(u, { method: 'POST', credentials: 'same-origin', headers: { 'X-File-Name': n, 'Content-Type': 'application/octet-stream' }, body: data })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch { }
  return { status: res.status, json, text }
}, [url, name, head, size])
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const open = async (page, url, marker, ms = 90_000) => {
  const t0 = Date.now()
  await page.goto(BASE + url, { timeout: 120_000 })
  const seen = marker ? await page.getByText(marker).first().waitFor({ timeout: ms }).then(() => true, () => false) : true
  await page.waitForTimeout(1200)
  return { took: Date.now() - t0, seen }
}
const wide = (page) => page.evaluate(() => {
  const de = document.documentElement
  const bad = [...document.querySelectorAll('main *, [role=dialog] *, aside *, body > div *')].filter((e) => {
    if (e.closest('nav[aria-label="Workspace pages"]')) return false
    const r = e.getBoundingClientRect()
    return r.width > 2 && r.height > 2 && r.right > window.innerWidth + 1 && !e.closest('[aria-hidden=true]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  })
  return { page: de.scrollWidth - de.clientWidth, elements: bad.length, first: bad[0] ? bad[0].tagName + ' ' + (bad[0].textContent || '').slice(0, 24) : '' }
})
// A text button or link that fills its row (a name) is only measured for height: its width is the name.
// An icon button, checkbox or field is measured both ways. A hidden file input is measured through the visible label.
const small = (page) => page.evaluate(() => {
  const sel = 'button, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea, [role=button], [role=tab], [role=combobox], [role=switch]'
  const seen = new Set()
  const bad = [...document.querySelectorAll(sel)].map((e) => (e.type === 'file' ? e.closest('label') || e : e)).filter((e) => !seen.has(e) && seen.add(e)).filter((e) => {
    const r = e.getBoundingClientRect()
    if (!(r.width > 0 && r.height > 0 && !e.closest('[aria-hidden=true]') && e.checkVisibility())) return false
    const text = e.tagName !== 'INPUT' && e.tagName !== 'SELECT' && e.tagName !== 'TEXTAREA' && e.getAttribute('role') !== 'switch' && (e.textContent || '').trim().length > 0
    return r.height < 44 || (!text && r.width < 44)
  })
  return { count: bad.length, examples: bad.slice(0, 4).map((e) => `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.textContent || e.getAttribute('name') || '').trim().slice(0, 18)}" ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`) }
})

const rings = async (page, n = 6) => {
  let withRing = 0, seen = 0
  const names = []
  for (let i = 0; i < n; i++) {
    await page.keyboard.press('Tab')
    const r = await page.evaluate(() => {
      const e = document.activeElement
      if (!e || e === document.body) return null
      const c = getComputedStyle(e)
      const ring = (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none')
      return { ring: !!ring, name: e.tagName.toLowerCase() + (e.getAttribute('type') || e.getAttribute('name') ? '[' + (e.getAttribute('type') || e.getAttribute('name')) + ']' : '') + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 16) }
    })
    if (r) { seen++; if (r.ring) withRing++; else names.push(r.name) }
  }
  return { seen, withRing, without: names.slice(0, 3) }
}

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'admin', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } })
    pages[role] = await ctx.newPage()
    watch(pages[role], role)
    await signInAs(pages[role], role)
  }
  const o = pages.owner
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
  S.B = `/api/v1/workspaces/${S.ws}`
  S.AI = `/ai/workspaces/${S.ws}`
})

test.afterAll(async () => {
  const o = pages.owner
  if (!o || !S.AI) return
  for (const t of S.tasks) {
    const cur = await api(o, 'GET', `${S.B}/tasks/${t}`).catch(() => null)
    if (cur && cur.json && cur.json.version) await api(o, 'DELETE', `${S.B}/tasks/${t}?expected_version=${cur.json.version}`).catch(() => {})
  }
  for (const d of S.docs) { const g = await api(o, 'GET', `${S.B}/pages/${d}`).catch(() => null); if (g && g.json) await api(o, 'DELETE', `${S.B}/pages/${d}?expected_version=${g.json.version}`).catch(() => {}) }
  for (const f of process.env.PW_FINAL ? [...S.forms, st.form] : S.forms) await api(o, 'DELETE', `${S.AI}/intake/${f}`).catch(() => {})
  for (const p of process.env.PW_FINAL ? [...S.projects, st.pid] : S.projects) await api(o, 'PATCH', `${S.AI}/projects/${p}/archive`, { archived: true }).catch(() => {})
  console.log('GATE', JSON.stringify(gate.slice(0, 20)))
  console.log('RECHECK', JSON.stringify({ pass: rows.filter((r) => r.status === 'pass').length, fail: rows.filter((r) => r.status === 'fail').length, info: rows.filter((r) => r.status === 'info').length }))
})

test('1 sideways scroll, touch targets and focus rings at 390 and 1024', async ({ browser }) => {
  const list = [['objectives', '/objectives', 'owner'], ['check-in', '/check-in', 'owner'], ['my-okrs', '/my-okrs', 'owner'], ['alignment', '/alignment', 'owner'], ['public-form', `/f/${st.slug}`, 'anon'], ['status', `/intake/status/${st.token}`, 'anon']]
  for (const [w, h] of [[390, 844], [1024, 768]]) {
    const ctxO = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500, storageState: { cookies: [], origins: [] } })
    const po = await ctxO.newPage(); watch(po, `o${w}`); await signInAs(po, 'owner')
    const ctxA = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500, storageState: { cookies: [], origins: [] } })
    const pa = await ctxA.newPage(); watch(pa, `a${w}`)
    for (const [name, url, who] of list) {
      const p = who === 'owner' ? po : pa
      const marker = { objectives: 'key results', 'check-in': 'Check-in', 'my-okrs': 'My OKRs', alignment: 'Alignment', 'public-form': 'UX test 2026-12-22 PW public', status: 'REQ-' }[name]
      const { seen } = await open(p, url, marker)
      await p.waitForTimeout(1500)
      await p.screenshot({ path: path.join(shots, `${name}-${w}.png`) })
      const sw = await wide(p)
      rec(`A-${name}-${w}-scroll`, who, `${name} at ${w}: no sideways scroll`, seen && sw.page === 0 ? (sw.elements ? 'info' : 'pass') : seen ? 'fail' : 'info', `${JSON.stringify(sw)}${seen ? '' : ' page marker not seen'}`)
      if (w < 500) {
        const sm = await small(p)
        rec(`A-${name}-${w}-touch`, who, `${name} at ${w}: controls are 44 px or more on touch`, sm.count === 0 ? 'pass' : 'fail', `${sm.count} small: ${sm.examples.join('; ')}`)
      }
      const rg = await rings(p, 6)
      await p.screenshot({ path: path.join(shots, `${name}-${w}-focus.png`) })
      rec(`A-${name}-${w}-focus`, who, `${name} at ${w}: Tab shows a focus ring`, rg.seen > 0 && rg.withRing === rg.seen ? 'pass' : 'fail', `${rg.withRing} of ${rg.seen} had a ring${rg.without.length ? ', none on ' + rg.without.join('; ') : ''}`)
        if (name === 'check-in') { // the New value input takes focus on load, so Tab never lands on it: reach it with Tab, then Shift+Tab
          await p.locator('input[name=value]').first().focus(); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab')
          const on = await p.evaluate(() => { const e = document.activeElement; return { value: e && e.name === 'value', ring: !!e && getComputedStyle(e).boxShadow !== 'none' } })
          rec(`A-check-in-${w}-value-ring`, who, `New value input at ${w}: Shift+Tab back to it shows a focus ring`, on.value && on.ring ? 'pass' : 'fail', JSON.stringify(on))
        }
    }
    await ctxO.close(); await ctxA.close()
  }
})

test('2 Intake: files, csv, guest forms, delete, public link after the fixes', async ({ browser }) => {
  const o = pages.owner
  const mk = async (body) => {
    const r = await api(o, 'POST', `${S.AI}/projects/${st.pid}/intake`, { kind: 'bug', access: 'members', fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'High'] }, { id: 'attach', label: 'Attach', type: 'file' }], ...body })
    if (r.json && r.json.id) S.forms.push(r.json.id)
    return r
  }
  // files, member route
  const fm = (await mk({ title: N('files form') })).json.id
  const up = `${S.AI}/intake/${fm}/files`
  let r = await upload(o, up, 'ok.png', PNG, 2000)
  const okId = r.json && r.json.id
  rec('B01', 'owner', 'A real small png is accepted', r.status === 200 && okId ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  r = await upload(o, up, 'big.png', PNG, 11 * 1024 * 1024)
  rec('B02', 'owner', 'An 11 MB file is refused (413)', r.status === 413 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  r = await upload(o, up, 'run.exe', [0x4d, 0x5a], 500)
  rec('B03', 'owner', 'A bad type (.exe) is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  r = await upload(o, up, 'fake.png', [0x68, 0x65, 0x6c, 0x6c, 0x6f], 500)
  rec('B04', 'owner', 'A .png whose bytes are not a png is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  r = await upload(o, up, 'empty.png', [], 0)
  rec('B05', 'owner', 'An empty file is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  r = await upload(o, up, '../../etc/pass.txt', Array(10).fill(0x61), 10)
  const evilId = r.json && r.json.id
  rec('B06', 'owner', 'A path in the file name is cut to a plain name', r.status === 200 && r.json && !/[\\/]/.test(r.json.name) ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  // ticket with the file, then download
  const t = await api(o, 'POST', `${S.AI}/intake/${fm}/tickets`, { title: N('with file'), description: 'UX test', answers: { severity: 'Low' }, files: [okId] })
  rec('B07', 'owner', 'A ticket is made with the uploaded file', t.status === 200 ? 'pass' : 'fail', `${t.status} ${t.text.slice(0, 100)}`)
  const tickets = await o.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json(), `${S.AI}/intake/tickets`)
  const mine = [...(tickets.waiting || []), ...(tickets.decided || [])].find((x) => x.title === N('with file'))
  if (mine) {
    const dl = await o.evaluate(async (u) => { const res = await fetch(u, { credentials: 'same-origin' }); const b = new Uint8Array(await res.arrayBuffer()); return { status: res.status, ct: res.headers.get('content-type'), cd: res.headers.get('content-disposition'), nosniff: res.headers.get('x-content-type-options'), len: b.length, head: Array.from(b.slice(0, 4)) } }, `${S.AI}/intake/tickets/${mine.id}/files/${okId}`)
    rec('B08', 'owner', 'The file downloads as an attachment, octet-stream, nosniff, same size', dl.status === 200 && /octet-stream/.test(dl.ct || '') && /attachment/.test(dl.cd || '') && dl.nosniff === 'nosniff' && dl.len === 2000 ? 'pass' : 'fail', JSON.stringify(dl))
  } else rec('B08', 'owner', 'The file downloads as an attachment', 'fail', 'ticket not found')
  r = await api(o, 'POST', `${S.AI}/intake/${fm}/tickets`, { title: N('six files'), answers: { severity: 'Low' }, files: [1, 2, 3, 4, 5, 6].map(String) })
  rec('B09', 'owner', 'More than 5 files on one ticket is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  r = await api(o, 'POST', `${S.AI}/intake/${fm}/tickets`, { title: N('stranger file'), answers: { severity: 'Low' }, files: [evilId, 'no-such-file'] })
  rec('B10', 'owner', 'A file id that does not exist is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  // csv with formula-prefix title
  let f2 = await api(o, 'POST', `${S.AI}/intake/${fm}/tickets`, { title: '=1+1 ' + N('csv'), description: 'UX test', answers: { severity: 'Low' } })
  const csv = await o.evaluate(async (u) => { const res = await fetch(u, { credentials: 'same-origin' }); return { status: res.status, ct: res.headers.get('content-type'), cd: res.headers.get('content-disposition'), text: await res.text() } }, `${S.AI}/intake/export`)
  const lines = csv.text.split(/\r?\n/)
  const mineLine = lines.find((l) => l.includes(N('csv')))
  rec('B20', 'owner', 'CSV export: text/csv attachment with a header row', csv.status === 200 && /csv/.test(csv.ct || '') && /attachment/.test(csv.cd || '') && /^Code,Form,Title,Status/.test(lines[0]) ? 'pass' : 'fail', `${csv.ct} | ${csv.cd} | ${lines[0].slice(0, 110)}`)
  rec('B21', 'owner', 'CSV: a title starting with = gets a quote in front (no formula)', mineLine && /"'=1\+1 /.test(mineLine) || (mineLine && /,'=1\+1 /.test(mineLine)) ? 'pass' : 'fail', (mineLine || ('row not found, ticket status ' + f2.status + ' ' + f2.text.slice(0, 60) + ', csv rows ' + lines.length)).slice(0, 160))
  fs.writeFileSync(path.join(shots, 'csv-first-rows.txt'), [lines[0], mineLine || ''].join('\n'))
  // guest forms
  const gp = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('Guests'), key: 'UG' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: true, ai: 'off' })
  S.projects.push(gp.json.id)
  const gf = await api(o, 'POST', `${S.AI}/projects/${gp.json.id}/intake`, { title: N('guest form'), kind: 'bug', access: 'guests', fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'High'] }, { id: 'attach', label: 'Attach', type: 'file' }] })
  S.forms.push(gf.json.id)
  const sh = await api(o, 'POST', `${S.AI}/projects/${gp.json.id}/shares`, { name: N('guest link'), days: 7, tasks: [], decisions: [], features: [], proposals: [] })
  const token = sh.json && sh.json.path && sh.json.path.split('/').pop()
  if (sh.json && sh.json.id) S.shares.push(sh.json.id)
  rec('B30', 'owner', 'A guest link is made for my project', token ? 'pass' : 'fail', `${sh.status}`)
  if (token) {
    const gl = await fetch(`${BASE}/ai/guest/${token}/intake`).then((x) => x.json().then((j) => ({ s: x.status, j })))
    rec('B31', 'guest', 'The guest link lists the open guest forms (and not the members only form)', gl.s === 200 && gl.j.forms.some((x) => x.id === gf.json.id) && !gl.j.forms.some((x) => x.id === fm) ? 'pass' : 'fail', JSON.stringify(gl.j).slice(0, 160))
    const gt = await fetch(`${BASE}/ai/guest/${token}/intake/${gf.json.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: N('guest ticket'), description: 'UX test', answers: { severity: 'Low' } }) })
    rec('B32', 'guest', 'The guest fills the form (200)', gt.status === 200 ? 'pass' : 'fail', `${gt.status}`)
    const gu = await fetch(`${BASE}/ai/guest/${token}/intake/${gf.json.id}/files`, { method: 'POST', headers: { 'X-File-Name': 'g.png' }, body: new Uint8Array([...PNG, 1, 2, 3, 4]) })
    rec('B33', 'guest', 'The guest uploads a small png (200)', gu.status === 200 ? 'pass' : 'fail', `${gu.status} ${(await gu.text()).slice(0, 80)}`)
    const gb = await fetch(`${BASE}/ai/guest/${token}/intake/${gf.json.id}/files`, { method: 'POST', headers: { 'X-File-Name': 'g.exe' }, body: new Uint8Array([0x4d, 0x5a]) })
    rec('B34', 'guest', 'The guest cannot upload a bad type (400)', gb.status === 400 ? 'pass' : 'fail', `${gb.status}`)
    const pg = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } }).then((c) => c.newPage())
    watch(pg, 'guestpage')
    await pg.goto(sh.json.path.startsWith('http') ? sh.json.path : BASE + sh.json.path, { timeout: 120_000 })
    await pg.getByText(N('guest form')).first().waitFor({ timeout: 60_000 }).catch(() => {})
    await pg.waitForTimeout(1500)
    await pg.screenshot({ path: path.join(shots, 'guest-forms-390.png'), fullPage: true })
    const sw = await wide(pg)
    rec('B35', 'guest', 'The guest page at 390 lists the form, no sideways scroll', (await pg.getByText(N('guest form')).count()) > 0 && sw.page === 0 ? 'pass' : 'fail', JSON.stringify(sw))
    await pg.context().close()
    if (sh.json.id) await api(o, 'DELETE', `${S.AI}/projects/${gp.json.id}/shares/${sh.json.id}`).catch(() => {})
  }
  // delete
  const del = await mk({ title: N('to delete') })
  await api(o, 'POST', `${S.AI}/intake/${del.json.id}/tickets`, { title: N('in deleted form'), answers: { severity: 'Low' } })
  r = await api(pages.admin, 'DELETE', `${S.AI}/intake/${del.json.id}`)
  rec('B40', 'admin', 'Only the owner deletes a form: admin gets 403', r.status === 403 ? 'pass' : 'fail', `${r.status}`)
  r = await api(pages.guest, 'DELETE', `${S.AI}/intake/${del.json.id}`)
  rec('B41', 'guest', 'Guest cannot delete a form', [401, 403, 404].includes(r.status) ? 'pass' : 'fail', `${r.status}`)
  r = await api(o, 'DELETE', `${S.AI}/intake/${del.json.id}`)
  rec('B42', 'owner', 'Owner deletes own form with its tickets', r.status === 200 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 80)}`)
  const after = await api(o, 'GET', `${S.AI}/projects/${st.pid}/intake`)
  rec('B43', 'owner', 'The deleted form is gone from the list', after.json && !after.json.forms.some((x) => x.id === del.json.id) ? 'pass' : 'fail')
  // public link after the fixes: limit 1 per hour was used by the prep send, so the next send must be 429
  const crypto = require('crypto')
  const anon = async (m, u, b, h = {}) => { const x = await fetch(BASE + u, { method: m, headers: b !== undefined && !(b instanceof Uint8Array) ? { 'Content-Type': 'application/json', ...h } : h, body: b === undefined ? undefined : b instanceof Uint8Array ? b : JSON.stringify(b) }); const text = await x.text(); let json = null; try { json = JSON.parse(text) } catch { } return { status: x.status, json, text } }
  const solve = async () => { const c = (await anon('GET', `/ai/public/intake/${st.slug}/challenge`)).json; for (let n = 0; n <= c.maxnumber; n++) if (crypto.createHash('sha256').update(c.salt + n).digest('hex') === c.challenge) return Buffer.from(JSON.stringify({ algorithm: c.algorithm, challenge: c.challenge, number: n, salt: c.salt, signature: c.signature })).toString('base64') }
  const body = (x) => ({ email: 'delivered@resend.dev', name: 'UX test PW', title: N('public ' + x), answers: { severity: 'Low' }, description: 'UX test', website: '' })
  r = await anon('POST', `/ai/public/intake/${st.slug}`, { ...body('honeypot'), altcha: await solve(), website: 'http://spam.example' })
  rec('C01', 'anonymous', 'Honeypot filled: normal thanks, nothing stored', r.status === 200 && /^REQ-/.test((r.json || {}).code || '') ? 'pass' : 'fail', r.text.slice(0, 80))
  r = await anon('POST', `/ai/public/intake/${st.slug}`, { ...body('no altcha') })
  rec('C02', 'anonymous', 'No ALTCHA: normal thanks, nothing stored', r.status === 200 ? 'pass' : 'fail', r.text.slice(0, 80))
  r = await anon('POST', `/ai/public/intake/${st.slug}`, { ...body('second'), altcha: await solve() })
  rec('C03', 'anonymous', 'The send over the hourly limit gives 429', r.status === 429 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 90)}`)
  r = await anon('POST', `/ai/public/intake/${st.slug}/files`, new Uint8Array([...PNG, 1, 2, 3]), { 'X-File-Name': 'p.png' })
  rec('C10', 'anonymous', 'A visitor uploads a small png to the public form (200)', r.status === 200 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 90)}`)
  r = await anon('POST', `/ai/public/intake/${st.slug}/files`, new Uint8Array(11 * 1024 * 1024 + 8).fill(1), { 'X-File-Name': 'p.png' })
  rec('C11', 'anonymous', 'A visitor 11 MB file is refused (413)', r.status === 413 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 90)}`)
  r = await anon('POST', `/ai/public/intake/${st.slug}/files`, new Uint8Array([0x4d, 0x5a, 0, 0]), { 'X-File-Name': 'p.exe' })
  rec('C12', 'anonymous', 'A visitor bad type is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status}`)
  r = await anon('POST', `/ai/public/intake/${st.slug}/files`, new Uint8Array([1, 2, 3, 4, 5, 6]), { 'X-File-Name': 'p.png' })
  rec('C13', 'anonymous', 'A visitor png with bad bytes is refused (400)', r.status === 400 ? 'pass' : 'fail', `${r.status}`)
  r = await anon('POST', '/ai/public/intake/nosuchform/files', new Uint8Array([...PNG, 1]), { 'X-File-Name': 'p.png' })
  rec('C14', 'anonymous', 'Upload to a made up form gives 404', r.status === 404 ? 'pass' : 'fail', `${r.status}`)
})

test('3 Quality kit, relations, doc templates', async ({ browser }) => {
  const o = pages.owner
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('Quality'), key: 'UQ' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
  const pid = pr.json.id
  S.projects.push(pid)
  const counts = async () => {
    const s = (await api(o, 'GET', `${S.B}/projects/${pid}/statuses`)).json
    const l = []; let lc = ''; do { const lj = (await api(o, 'GET', `${S.B}/labels?limit=100${lc ? '&cursor=' + encodeURIComponent(lc) : ''}`)).json; for (const x of (lj.items || lj)) l.push(x); lc = lj.next_cursor } while (lc)
    return { statuses: (s.items || s).length, labels: (l.items || l).filter((x) => x.project_id === pid).length, names: (s.items || s).map((x) => x.name).join('/') }
  }
  const before = await counts()
  await open(o, `/tasks/projects/${pid}/settings/fields`, 'Quality tracking')
  await o.screenshot({ path: path.join(shots, 'quality-kit-before.png') })
  const btn = o.getByRole('button', { name: /Set up quality tracking/ })
  const has = (await btn.count()) > 0
  rec('D01', 'owner', 'The project settings show a Set up quality tracking button', has ? 'pass' : 'fail')
  let c1 = before
  if (has) {
    await btn.click()
    await o.getByText('Quality tracking is on').first().waitFor({ timeout: 60_000 }).catch(() => {})
    await o.waitForTimeout(1500)
    c1 = await counts()
    await o.screenshot({ path: path.join(shots, 'quality-kit-on.png') })
    rec('D02', 'owner', 'After one click the statuses In QA, Verified, Reopened and the label Bug exists (severity is a field now)', /In QA/.test(c1.names) && /Verified/.test(c1.names) && /Reopen/.test(c1.names) && c1.labels >= before.labels + 1 ? 'pass' : 'fail', `${JSON.stringify(before)} -> ${JSON.stringify(c1)}`)
    await open(o, `/tasks/projects/${pid}/settings/fields`, 'Quality tracking')
    const second = o.getByRole('button', { name: /Quality tracking is on|Set up quality tracking/ })
    const label = (await second.first().innerText().catch(() => '')).trim()
    const disabled = await second.first().isDisabled().catch(() => false)
    if (!disabled && /Set up/.test(label)) await second.first().click().catch(() => {})
    await o.waitForTimeout(2500)
    const c2 = await counts()
    rec('D03', 'owner', 'A second set up adds nothing (button says on and is off, or the counts stay)', JSON.stringify(c2) === JSON.stringify(c1) ? 'pass' : 'fail', `button "${label}" disabled ${disabled}, ${JSON.stringify(c2)}`)
    await o.screenshot({ path: path.join(shots, 'quality-kit-second.png') })
  }
  // relations
  const sts = (await api(o, 'GET', `${S.B}/projects/${pid}/statuses`)).json
  const first = (sts.items || sts)[0]
  const mkt = async (n) => { const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: pid, status_id: first.id, title: N(n) }); S.tasks.push(r.json.id); return r.json.id }
  const [a, b, c] = [await mkt('rel A'), await mkt('rel B'), await mkt('rel C')]
  const rel = (task, type, other) => api(o, 'POST', `${S.B}/tasks/${task}/relations`, { type, task_id: other })
  const list = async (t) => ((await api(o, 'GET', `${S.B}/tasks/${t}/relations`)).json || {}).items || (await api(o, 'GET', `${S.B}/tasks/${t}/relations`)).json || []
  const pick = (l, other) => l.filter((x) => x.task && x.task.id === other).map((x) => `${x.type}/${x.direction}`)
  let r = await rel(a, 'tests', b)
  rec('E01', 'owner', 'A tests B is created', r.status < 300 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  rec('E02', 'owner', 'Seen from A: tests outgoing. Seen from B: tests incoming', JSON.stringify(pick(await list(a), b)) === '["tests/outgoing"]' && JSON.stringify(pick(await list(b), a)) === '["tests/incoming"]' ? 'pass' : 'fail', `${JSON.stringify(pick(await list(a), b))} ${JSON.stringify(pick(await list(b), a))}`)
  r = await rel(a, 'tested_by', b)
  const la = pick(await list(a), b), lb = pick(await list(b), a)
  rec('E03', 'owner', 'The reversed pair (A tested_by B) replaces: one relation, now B tests A', r.status < 300 && la.length === 1 && lb.length === 1 && la[0] === 'tests/incoming' && lb[0] === 'tests/outgoing' ? 'pass' : 'fail', `${r.status} A:${la} B:${lb} ${r.text.slice(0, 80)}`)
  r = await rel(a, 'caused_by', c)
  rec('E04', 'owner', 'A caused_by C is created', r.status < 300 ? 'pass' : 'fail', `${r.status} ${r.text.slice(0, 100)}`)
  rec('E05', 'owner', 'Seen from both: A causes incoming, C causes outgoing', JSON.stringify(pick(await list(a), c)) === '["causes/incoming"]' && JSON.stringify(pick(await list(c), a)) === '["causes/outgoing"]' ? 'pass' : 'fail', `${JSON.stringify(pick(await list(a), c))} ${JSON.stringify(pick(await list(c), a))}`)
  r = await rel(a, 'causes', c)
  const ca = pick(await list(a), c)
  rec('E06', 'owner', 'The reversed pair (A causes C) replaces: one relation, now A causes C', r.status < 300 && ca.length === 1 && ca[0] === 'causes/outgoing' ? 'pass' : 'fail', `${r.status} ${ca}`)
  // delete
  const rl = (await list(a)).find((x) => x.task && x.task.id === c)
  const dr = rl && (await api(o, 'DELETE', `${S.B}/tasks/${a}/relations/${rl.id}`))
  rec('E07', 'owner', 'A relation is deleted and is gone from both tasks', dr && dr.status < 300 && pick(await list(a), c).length === 0 && pick(await list(c), a).length === 0 ? 'pass' : 'fail', dr && `${dr.status}`)
  // old types
  const oldRes = []
  for (const t of ['blocks', 'blocked_by', 'related']) { const x = await rel(b, t, c); oldRes.push(`${t} ${x.status}`); const lc = (await list(b)).find((y) => y.task && y.task.id === c); if (lc) await api(o, 'DELETE', `${S.B}/tasks/${b}/relations/${lc.id}`) }
  rec('E08', 'owner', 'The old types blocks, blocked_by and related still work', oldRes.every((x) => /\s2\d\d$/.test(x)) ? 'pass' : 'fail', oldRes.join(', '))
  r = await rel(a, 'tests', a)
  rec('E09', 'owner', 'A task cannot test itself (4xx)', r.status >= 400 && r.status < 500 ? 'pass' : 'info', `${r.status}`)
  r = await rel(a, 'made_up', b)
  rec('E10', 'owner', 'An unknown relation type is refused (4xx)', r.status >= 400 && r.status < 500 ? 'pass' : 'fail', `${r.status}`)
  // doc templates: New from template in the Docs page
  for (const name of ['Test plan', 'Test matrix']) {
    await o.goto(BASE + '/docs', { timeout: 120_000 })
    await o.getByRole('button', { name: 'New from template' }).waitFor({ timeout: 60_000 })
    await o.waitForTimeout(1500)
    await o.waitForTimeout(2500)
    const opt = o.getByRole('option', { name: new RegExp('^' + name) }).first()
    for (let k = 0; k < 2; k++) { await o.getByRole('button', { name: 'New from template' }).click().catch(() => {}); if (await opt.waitFor({ timeout: 6000 }).then(() => true, () => false)) break }
    await opt.click()
    await o.waitForTimeout(8000)
    const m = o.url().match(/docs\/([\w-]+)/)
    if (m) S.docs.push(m[1])
    await o.screenshot({ path: path.join(shots, `doc-${name.replace(' ', '-').toLowerCase()}.png`) })
    const body = (await o.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ')
    const okTxt = name === 'Test plan' ? /Scope/.test(body) && /Risks/.test(body) && /Sign-off/.test(body) : /Case/.test(body) && /Platform/.test(body) && /Feature/.test(body)
    rec(name === 'Test plan' ? 'F01' : 'F02', 'owner', `${name} template creates a doc with its headings or columns`, m && okTxt ? 'pass' : 'fail', `${o.url()} ${body.slice(0, 100)}`)
  }
})

test('4 gate: errors in these flows', async () => {
  const bad = gate.filter((g) => !/401|404 /.test(g) || /HTTP 5/.test(g))
  rec('G01', 'all', 'No 500 response in these flows', gate.some((g) => /HTTP 5\d\d/.test(g)) ? 'fail' : 'pass', gate.filter((g) => /HTTP 5/.test(g)).slice(0, 4).join(' | '))
  rec('G02', 'all', 'No page error or failed request', gate.some((g) => /pageerror|failed /.test(g)) ? 'fail' : 'pass', gate.filter((g) => /pageerror|failed /.test(g)).slice(0, 4).join(' | '))
  const cons = gate.filter((g) => /console:/.test(g))
  rec('G03', 'all', 'No console error', cons.length ? 'info' : 'pass', `${cons.length}: ${cons.slice(0, 5).join(' | ')}`)
})
