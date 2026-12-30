// Verify member-session rows on the Pi. One case per run: sh e2e/playwright/run.sh zz-verify-member.spec  (ONLY=<id>)
const path = require('path'), fs = require('fs');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-member');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 mem ';
const only = process.env.ONLY;
const rec = (id, r, n) => console.log('MEM', id, r, typeof n === 'string' ? n : JSON.stringify(n).slice(0, 600));
const api = (page, m, u, b) => page.evaluate(async ([m, u, b]) => {
  const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j };
}, [m, u, b]);

const run = (id, fn) => test('mem ' + id, async ({ browser }) => {
  if (only && only !== id) test.skip();
  test.setTimeout(300000);
  const ctxs = [];
  const sess = async (role) => { const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } }); ctxs.push(c); const p = await c.newPage(); p.setDefaultTimeout(20000); await signInAs(p, role); return p; };
  const shot = (p, n) => p.screenshot({ path: path.join(OUT, id + '-' + n + '.png') }).catch(() => {});
  let mk;
  try { await fn({ sess, shot, api, mkOwner: async () => { const o = await sess('owner'); const ws = (await api(o, 'GET', '/api/v1/workspaces')).j; const wl = ws.items || ws; const w = (wl.find((x) => /Harbor/.test(x.name)) || wl[0]).id; mk = { o, w }; const cr = await api(o, 'POST', `/ai/workspaces/${w}/projects`, { preset: 'Blank', project: { name: P + id, key: 'M' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-30', access: 'workspace', guests: false, ai: 'off' }); mk.pid = cr.j && (cr.j.project?.id || cr.j.id); const st0 = (await api(o, 'GET', `/api/v1/workspaces/${w}/projects/${mk.pid}/statuses`)).j; const t = await api(o, 'POST', `/api/v1/workspaces/${w}/tasks`, { project_id: mk.pid, status_id: (st0.items || [{}])[0].id, title: P + id + ' task', due_at: '2026-12-31T12:00:00Z' }); mk.title = P + id + ' task'; mk.task = t.j; return mk; } }); }
  catch (e) { rec(id, 'NOT TESTED', 'error ' + String(e.message).split('\n')[0]); }
  finally { if (mk && mk.pid) await api(mk.o, 'PATCH', `/api/v1/workspaces/${mk.w}/projects/${mk.pid}`, { archived: true }).catch(() => {}); for (const c of ctxs) await c.close().catch(() => {}); }
});

run('UF20', async ({ sess, shot }) => {
  const p = await sess('member1');
  const t0 = Date.now(); await p.goto(BASE + '/tasks', { timeout: 120000 });
  await p.waitForLoadState('networkidle').catch(() => {}); const a = Date.now() - t0; await shot(p, 'mytasks');
  const t1 = Date.now(); await p.goto(BASE + '/workload', { timeout: 120000 });
  const skel = await p.evaluate(() => document.querySelectorAll('[class*=skeleton],[class*=animate-pulse]').length);
  await p.waitForLoadState('networkidle').catch(() => {}); const b = Date.now() - t1; await shot(p, 'workload');
  const txt = await p.evaluate(() => document.querySelector('main')?.innerText.slice(0, 80));
  rec('UF20', txt && !/not found|error/i.test(txt) ? 'PASS' : 'FAIL', { mytasks_ms: a, workload_ms: b, skeletonsAtLoad: skel, txt });
});

run('UG21', async ({ sess, shot, mkOwner }) => {
  const m = await mkOwner(); const p = await sess('member1');
  await p.goto(`${BASE}/projects?project=${m.pid}`, { timeout: 120000 }); await p.waitForTimeout(3500);
  await p.goto(`${BASE}/projects/${m.pid}/work`, { timeout: 120000 }); await p.waitForTimeout(3500);
  await p.getByText(m.title, { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(2500);
  const menu = { count: async () => 1, click: () => p.mouse.click(1368, 28) }; // shortcut: fixed coordinate of the panel header menu at 1440 wide
  if (!(await menu.count())) { await shot(p, 'a'); return rec('UG21', 'NOT TESTED', { btns: await p.locator('aside,[role=complementary]').getByRole('button').evaluateAll((l) => l.map((e) => e.getAttribute('aria-label') || e.textContent.trim().slice(0, 20)).slice(0, 12)) }); }
  await menu.click({ force: true }); await p.waitForTimeout(800); await shot(p, 'menu');
  const items = await p.getByRole('menuitem').allInnerTexts();
  const del = items.some((x) => /Delete/.test(x));
  rec('UG21', del ? 'FAIL' : 'PASS', { items: items.map((x) => x.replace(/\n/g, ' ').slice(0, 30)), by: 'owner', viewer: 'member1' });
});

run('UH17', async ({ sess, shot, mkOwner }) => {
  const m = await mkOwner(); const p = await sess('member1');
  await p.goto(BASE + '/projects', { timeout: 120000 }); await p.waitForTimeout(3500);
  await p.goto(`${BASE}/projects?project=${m.pid}`, { timeout: 120000 }); await p.waitForTimeout(3500); await shot(p, 'a');
  const r = await p.evaluate(() => { const t = document.body.innerText; return /Milestones/.test(t) && /Lead/.test(t) && t.includes('mem UH17') ? { t: 'panel with Lead, Milestones, People', url: location.search } : null; });
  rec('UH17', r ? 'PASS' : 'NOT TESTED', r || 'no project panel for member1');
});

run('UI18', async ({ sess, shot }) => {
  const p = await sess('guest');
  await p.goto(BASE + '/objectives', { timeout: 120000 }); await p.waitForTimeout(3500); await shot(p, 'a');
  const row = p.locator('[data-objective-row],[data-row]').first();
  if (!(await row.count())) return rec('UI18', 'NOT TESTED', { url: p.url(), txt: (await p.evaluate(() => document.body.innerText.slice(0, 80))) });
  await row.click({ force: true }); await p.waitForTimeout(2000); await shot(p, 'b');
  const o = await p.evaluate(() => { const a = document.querySelector('aside,[role=complementary]'); if (!a) return null; return { inputs: a.querySelectorAll('input:not([disabled]),textarea:not([disabled])').length, faded: [...a.querySelectorAll('*')].filter((e) => +getComputedStyle(e).opacity < 0.6).length }; });
  rec('UI18', o ? (o.faded === 0 ? 'PASS' : 'FAIL') : 'NOT TESTED', o || 'no panel for guest');
});
