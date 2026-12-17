const fs = require('fs')
const os = require('os')
const path = require('path')
const base = require('@playwright/test')

const tmp = path.join(os.tmpdir(), 'circleai-pw')
const sharedFile = path.join(tmp, 'shared.json')
const wait = 120_000

/** Fails a journey that passed its steps but logged console errors or failed requests. */
const test = base.test.extend({
  problems: [async ({ context }, use, info) => {
    const found = []
    const at = (url) => new URL(url).pathname
    context.on('console', (m) => { if (m.type() === 'error') found.push(`console on ${at(m.page()?.url() ?? 'http://x/')}: ${m.text().slice(0, 300)}`) })
    context.on('weberror', (e) => found.push(`page error: ${e.error().message}`))
    context.on('requestfailed', (r) => { const why = r.failure()?.errorText; if (why !== 'net::ERR_ABORTED') found.push(`failed: ${r.method()} ${at(r.url())} ${why}`) })
    // after a 429 the next load waits a full minute
    context.on('response', (r) => { if (r.status() === 429) opened = Date.now() + 45_000 })
    context.on('response', (r) => { if (r.status() >= 400) found.push(`HTTP ${r.status()} ${r.request().method()} ${at(r.url())}`) })
    await use(found)
    const all = [...new Set(found)]
    if (all.length) fs.appendFileSync(path.join(tmp, 'findings.txt'), `## ${info.title}\n${all.join('\n')}\n`)
    // reported once in docs/build/E2E.md: the signed-out 401 on login, the CSP font error, and the New project 404 that has its own test
    const unique = all.filter((line) => !/Loading the font 'data:|\/login: .*401|401 GET \/api\/v1\/auth\/me|projects\/new\/features|\/projects\/new: .*404/.test(line))
    // a test that makes requests fail on purpose says so with the annotation, see 9f-error-toast
    if (!info.annotations.some((a) => a.type === 'expects-failed-requests')) base.expect.soft(unique, 'console errors and failed requests').toEqual([])
  }, { auto: true }],
})

async function signIn(page) {
  const { CIRCLEAI_EMAIL: email, CIRCLEAI_PASSWORD: password } = process.env
  if (!email || !password) throw new Error('Set CIRCLEAI_EMAIL and CIRCLEAI_PASSWORD, or use run.sh')
  await page.goto('/login', { timeout: wait })
  await page.getByLabel('Email').fill(email, { timeout: wait })
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: wait })
}

/** Opens a page and waits until no API call has been running for 2 seconds. */
let opened = 0
async function go(page, url) {
  // loads are spaced out so the tests and a person on the same server stay under its rate limit
  await page.waitForTimeout(Math.max(0, opened + 15_000 - Date.now()))
  opened = Date.now()
  let running = 0
  let quiet = Date.now()
  const api = (r) => ['fetch', 'xhr'].includes(r.resourceType())
  const start = (r) => { if (api(r)) running++ }
  const end = (r) => { if (api(r)) { running--; quiet = Date.now() } }
  page.on('request', start).on('requestfinished', end).on('requestfailed', end)
  await page.goto(url)
  const stop = Date.now() + 90_000
  while (Date.now() < stop && (running > 0 || Date.now() - quiet < 2000)) await page.waitForTimeout(250)
  page.off('request', start).off('requestfinished', end).off('requestfailed', end)
}

const shared = () => (fs.existsSync(sharedFile) ? JSON.parse(fs.readFileSync(sharedFile, 'utf8')) : {})
const share = (values) => fs.writeFileSync(sharedFile, JSON.stringify({ ...shared(), ...values }))

/** Signs in as a named role (owner, admin, member1, member2, guest) from CIRCLEAI_ACCOUNTS, which run.sh reads from the Pi. */
async function signInAs(page, role) {
  const a = JSON.parse(process.env.CIRCLEAI_ACCOUNTS || '{}')[role]
  if (!a) throw new Error('No account for role ' + role + '. Run with sh e2e/playwright/run.sh')
  await page.goto('/login', { timeout: wait })
  await page.getByLabel('Email').fill(a.email, { timeout: wait })
  await page.getByLabel('Password', { exact: true }).fill(a.password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: wait })
}

module.exports = { test, expect: base.expect, signIn, signInAs, go, shared, share, tmp }
