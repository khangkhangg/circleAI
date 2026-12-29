// Shared set-up for the zz-recheck-c7faf74-*.spec.js files. Own data is named "PW test 2026-12-26 ..." and removed at the end.
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

const DAY = '2026-12-26'
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw2')
fs.mkdirSync(shots, { recursive: true })
const N = (s) => `PW test ${DAY} ${s}`

async function api(page, method, url, body) {
  return page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined })
    const t = await r.text()
    let j = null
    try { j = JSON.parse(t) } catch {}
    return { status: r.status, json: j, text: t.slice(0, 300) }
  }, [method, url, body])
}

const reddish = (c) => {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || '')
  return !!m && +m[1] > 150 && +m[2] < 110 && +m[3] < 110
}

function setup(name) {
  const rows = []
  const S = { tasks: [], projects: [], docs: [], convs: [], ctx: [], dec: [], forms: [], notes: [] }
  const ctxs = {}
  const o = {}
  const rec = (id, check, status, note = '') => {
    rows.push({ id, check, status, note: String(note).slice(0, 300) })
    console.log('RC', id, check, status, String(note).slice(0, 160))
  }
  const shot = (p, n) => p.screenshot({ path: path.join(shots, `${name}-${n}.png`) }).catch(() => {})
  const wait = (p, ms) => p.waitForTimeout(ms)

  test.beforeAll(async ({ browser }) => {
    for (const [k, w, h] of [['o', 1440, 900], ['m', 1440, 900]]) {
      ctxs[k] = await browser.newContext({ viewport: { width: w, height: h }, storageState: { cookies: [], origins: [] } })
    }
    S.o = await ctxs.o.newPage()
    await signInAs(S.o, 'owner')
    S.mp = await ctxs.m.newPage()
    await signInAs(S.mp, 'member1')
    S.ws = (await api(S.o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id
    S.B = `/api/v1/workspaces/${S.ws}`
    S.AI = `/ai/workspaces/${S.ws}`
    S.mem = (await api(S.o, 'GET', `${S.B}/members`)).json.items
    S.me = (await api(S.o, 'GET', '/api/v1/auth/me')).json
    const pr = await api(S.o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N(name), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: DAY, access: 'workspace', guests: false, ai: 'off' })
    S.pid = pr.json && pr.json.id
    if (S.pid) S.projects.push(S.pid)
    console.log('PRSTATUS', pr.status, pr.text)
    const sts = (await api(S.o, 'GET', `${S.B}/projects/${S.pid}/statuses`)).json
    S.stid = ((sts && (sts.items || sts)) || [])[0]?.id
  })

  test.afterAll(async () => {
    try {
      for (const id of S.docs) await api(S.o, 'DELETE', `${S.B}/pages/${id}`).catch(() => {})
      for (const id of S.tasks) await api(S.o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {})
      for (const id of S.convs) await api(S.o, 'DELETE', `${S.B}/chat/conversations/${id}`).catch(() => {})
      for (const id of S.ctx) await api(S.o, 'DELETE', `${S.AI}/projects/${S.pid}/context/${id}`).catch(() => {})
      for (const id of S.dec) await api(S.o, 'DELETE', `${S.AI}/decisions/${id}`).catch(() => {})
      for (const id of S.notes) await api(S.o, 'DELETE', `${S.AI}/notes/${id}`).catch(() => {})
      for (const pid of S.projects) await api(S.o, 'PATCH', `${S.AI}/projects/${pid}/archive`, {}).catch(() => {})
    } catch {}
    fs.writeFileSync(path.join(shots, `${name}-results.json`), JSON.stringify(rows, null, 2))
    const c = (x) => rows.filter((r) => r.status === x).length
    console.log('RCSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info'), skip: c('skip') }))
  })

  return { S, o, rec, shot, wait }
}

module.exports = { BASE, DAY, N, api, reddish, setup, shots }
