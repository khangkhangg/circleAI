// Shared by sim-hotel.spec.js and sim-others.spec.js. State lives in %TEMP%/circleai-pw/sim-<name>.json so a crashed run resumes.
const fs = require('fs'), os = require('os'), path = require('path')
const { test, expect, go } = require('./helpers')
const dir = path.join(os.tmpdir(), 'circleai-pw')
const data = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'sim', `${name}.json`), 'utf8'))

function sim(name) {
  const file = path.join(dir, `sim-${name}.json`)
  const state = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { done: {}, log: [], ids: {} }
  const save = () => fs.writeFileSync(file, JSON.stringify(state, null, 1))
  return { state, save, file }
}

// click and key counters live in sessionStorage so they survive page loads
const counters = (page) => page.addInitScript(() => {
  const bump = (k) => () => sessionStorage.setItem(k, String(+(sessionStorage.getItem(k) || 0) + 1))
  addEventListener('click', bump('simClicks'), true)
  addEventListener('keydown', bump('simKeys'), true)
})
const readCounters = (page) => page.evaluate(() => {
  const r = { clicks: +(sessionStorage.getItem('simClicks') || 0), keys: +(sessionStorage.getItem('simKeys') || 0) }
  sessionStorage.setItem('simClicks', '0'); sessionStorage.setItem('simKeys', '0'); return r
}).catch(() => ({ clicks: 0, keys: 0 }))

/** Runs a step once. via is 'ui' or 'api'. A failed step is logged and the run goes on. */
async function step(s, page, key, via, fn) {
  if (s.state.done[key]) return
  await readCounters(page)
  const t0 = Date.now()
  let ok = true, err = ''
  try { await fn() } catch (e) { ok = false; err = String(e.message).split('\n')[0].slice(0, 600) }
  const c = await readCounters(page)
  s.state.log.push({ key, via, ok, ms: Date.now() - t0, clicks: c.clicks, keys: c.keys, err })
  if (ok) s.state.done[key] = true
  s.save()
  await page.waitForTimeout(500)
}

/** Calls the app from inside the page, so the signed-in cookie is used. 429 and 5xx wait and retry. */
async function api(page, method, url, body) {
  for (let i = 0; i < 6; i++) {
    const r = await page.evaluate(async ([method, url, body]) => {
      const r = await fetch(url, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      const text = await r.text(); let json = null; try { json = JSON.parse(text) } catch {}
      return { status: r.status, json, text: text.slice(0, 600) }
    }, [method, url, body])
    if ([429, 502, 503].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue }
    if (r.status >= 400) throw new Error(`${method} ${url} ${r.status} ${r.text}`)
    return r.json
  }
  throw new Error(`${method} ${url} kept failing`)
}

/** Adds key results with targets, check-ins and a project link, then records how each screen shows them (text to docs/build/shots-pi/sim/text). */
async function metrics(s, page, { ai, project, objective, krs, dir: name, shot }) {
  const txt = path.join(__dirname, '..', '..', 'docs', 'build', 'shots-pi', 'sim', 'text'); fs.mkdirSync(txt, { recursive: true })
  const list = (await api(page, 'GET', `${ai}/objectives?period=2026-Q4`)).objectives || []
  const obj = list.find((o) => o.name === objective); if (!obj) throw new Error(`objective ${objective} missing`)
  await step(s, page, 'link project to objective', 'api', async () => { await api(page, 'PATCH', `${ai}/objectives/${obj.id}`, { project_ids: [project] }) })
  for (const [kn, how, unit, start, target, values] of krs) {
    await step(s, page, `kr ${kn}`, 'api', async () => {
      const made = await api(page, 'POST', `${ai}/objectives/${obj.id}/key-results`, { name: `PW sim ${kn}`, how, unit, start, target, project_id: how === 'typed' ? null : project })
      for (const v of values || []) await api(page, 'POST', `${ai}/key-results/${made.id}/check-ins`, { value: v })
    })
  }
  // a fresh tab per screen: the long-lived tab crashed after many steps (see SIMULATION.md)
  const dump = async (key, url) => {
    const p2 = await page.context().newPage()
    await p2.goto(url, { timeout: 90000 }); await p2.waitForTimeout(20000)
    fs.writeFileSync(path.join(txt, `${name}-${key}.txt`), (await p2.evaluate(() => { const t = document.body.innerText; return t.slice(t.indexOf('Maya Okafor') + 11) })).slice(0, 9000))
    await p2.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'build', 'shots-pi', 'sim', `${name}-${key}.png`) }).catch(() => {})
    await p2.close()
  }
  await step(s, page, 'walk screens', 'ui', async () => {
    await dump('objectives', '/objectives'); await dump('projects', '/projects'); await dump('home', `/projects/${project}/home`); await dump('insights', '/insights')
  })
}

module.exports = { metrics, test, expect, go, data, sim, step, api, counters, readCounters, dir }
