// Verify ea6e142 on the Pi. Run one case: ONLY=<id> sh e2e/playwright/run.sh owner zz-verify-ea6e142.spec
const path = require('path'), fs = require('fs');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-ea6e142'); fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 ea6e142 ';
const rec = (id, r, note) => console.log('EA', id, r, typeof note === 'string' ? note : JSON.stringify(note).slice(0, 900));
const only = process.env.ONLY;
const run = (id, fn) => test('ea ' + id, async ({ page }) => {
  if (only && only !== id) test.skip(); test.setTimeout(300_000); page.setDefaultTimeout(20000);
  const shot = (n) => page.screenshot({ path: path.join(OUT, id + '-' + n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { } return { s: r.status, t: t.slice(0, 200), j }; }, [m, u, b]); } catch { await page.waitForTimeout(3000); } } };
  const go = async (u, w = 2500) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(w); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  const ws = await api('GET', '/api/v1/workspaces'); const wl = ws.j.items || ws.j;
  const wid = (wl.find((x) => x.name === 'Harbor & Finch') || wl[0]).id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
  const mk = async () => {
    const k = 'E' + Math.random().toString(36).slice(2, 6).toUpperCase(); const name = P + k;
    const cr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name, key: k, color: '#5e6ad2' }, start: '2026-12-30', access: 'workspace', guests: false, ai: 'off' });
    const pid = cr.j && (cr.j.project?.id || cr.j.id); if (!pid) throw new Error('create ' + cr.s + ' ' + cr.t);
    const sts = (await api('GET', `${S}/projects/${pid}/statuses`)).j.items;
    const task = await api('POST', `${S}/tasks`, { project_id: pid, status_id: sts[0].id, title: P + k + ' task', due_at: '2026-12-31T12:00:00Z' });
    return { pid, name, task: task.j, sts };
  };
  const done = async (pid) => { if (pid) await api("PATCH", `${AI}/projects/${pid}/archive`, { archived: true }).catch(() => {}); };
  const T = (ok) => ok ? 'PASS' : 'FAIL';
  const ctx = { page, api, go, shot, W, S, AI, mk, done, rec: (r, n) => rec(id, r, n), T, wid };
  try { await fn(ctx); } catch (e) { rec(id, 'NOT TESTED', 'error ' + e.message.split('\n')[0]); }
});

run('probe', async (c) => {
  await c.go('/projects', 3500); await c.shot('a');
  const r = await c.page.evaluate(() => [...document.querySelectorAll('button,[role=combobox],a')].map((x) => (x.getAttribute('aria-label') || x.textContent).trim().slice(0, 30)).filter(Boolean).slice(0, 60));
  c.rec('info', r);
});

run('1', async (c) => {
  const urls = []; c.page.on('request', (r) => { if (/team=/.test(r.url())) urls.push(r.url().replace(/^.*\/api/, '/api')); });
  await c.go('/projects', 3500);
  const txt = () => c.page.evaluate(() => (document.body.innerText.match(/Showing \d+ of \d+ projects|\d+ projects?\./) || [''])[0] + ' | ' + (document.body.innerText.match(/Showing[^\n]*/) || [''])[0]);
  const before = await txt(); urls.length = 0;
  await c.page.getByRole('combobox', { name: 'Team' }).first().click(); await c.page.waitForTimeout(800); await c.shot('menu');
  const opts = await c.page.evaluate(() => [...document.querySelectorAll('[role=option],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox]')].map((x) => x.textContent.trim().slice(0, 30)));
  const first = c.page.locator('[role=option],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox]').filter({ hasNotText: /All teams/ }).first();
  if (!(await first.count())) return c.rec('NOT TESTED', { opts });
  const nm = (await first.textContent()).trim().slice(0, 30); await first.click(); await c.page.waitForTimeout(3500); await c.shot('after');
  const after = await txt();
  const team = urls;
  c.rec(c.T(team.length > 0 && before !== after), { before, after, team: nm, opts: opts.length, reqs: urls.slice(0, 3) });
});
run('p2', async (c) => {
  await c.go('/projects', 3500);
  await c.shot('a'); const r = await c.page.evaluate(() => [...document.querySelectorAll('button,select,[role=combobox]')].filter((x) => /teams/i.test(x.textContent)).map((x) => x.tagName + '|' + x.getAttribute('role') + '|' + x.getAttribute('aria-label') + '|' + x.textContent.trim().slice(0, 30)));
  c.rec('info', r);
});

const menuOf = async (c, m) => { await c.go('/projects?project=' + m.pid, 3500); await c.page.getByRole('button', { name: 'Actions for ' + m.name, exact: true }).first().click(); await c.page.waitForTimeout(800); };
const items = (c) => c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((x) => x.textContent.trim().slice(0, 30)));
const toasts = (c) => c.page.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]')].map((t) => t.innerText.replace(/\n/g, ' ').slice(0, 80)));

run('2', async (c) => {
  const m = await c.mk();
  try {
    await menuOf(c, m); const it1 = await items(c); await c.shot('menu');
    await c.page.getByRole('menuitem', { name: /Complete project/ }).first().click(); await c.page.waitForTimeout(1200); await c.shot('dialog');
    const dlg = c.page.locator('[role=dialog],[role=alertdialog]'); const dtxt = (await dlg.count()) ? (await dlg.first().innerText()).replace(/\n/g, ' ').slice(0, 100) : 'no dialog';
    const btn = dlg.getByRole('button', { name: /Complete/ }).last(); await btn.click(); const t0 = Date.now();
    await dlg.first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {}); const closeMs = Date.now() - t0; const open = await dlg.count();
    await c.page.waitForTimeout(500); const tc = await toasts(c); await c.shot('after');
    await menuOf(c, m); const it2 = await items(c); await c.shot('menu2');
    c.rec(c.T(/Complete project/.test(it1.join()) && /Reopen project/.test(it2.join()) && open === 0), { it1, it2, dtxt, closeMs, dialogsOpenAfter: open, toastsAfterComplete: tc });
  } finally { await c.done(m.pid); }
});

run('3', async (c) => {
  const m = await c.mk();
  try {
    await menuOf(c, m); await c.page.getByRole('menuitem', { name: /Archive/ }).first().click(); await c.page.waitForTimeout(1000);
    const dlg = c.page.locator('[role=dialog],[role=alertdialog]'); const asked = await dlg.count(); await c.shot('ask');
    if (asked) await dlg.getByRole('button', { name: /Archive/ }).last().click();
    await c.page.waitForTimeout(1200); const ta = await toasts(c); await c.shot('after');
    c.rec(c.T(ta.length === 1), { askedFirst: asked, toastsAfterArchive: ta });
  } finally { await c.done(m.pid); }
});

const openTask = async (c, m) => { await c.go(`/projects/${m.pid}/work`, 3500); await c.page.getByText(m.task.title, { exact: true }).first().click(); await c.page.waitForTimeout(2500); };

run('4', async (c) => {
  const m = await c.mk();
  try {
    await openTask(c, m); await c.shot('panel');
    const long = 'L'.repeat(40).repeat(10);
    const info = await c.page.evaluate((t) => [...document.querySelectorAll('aside textarea, aside input, aside [contenteditable=true], [role=complementary] textarea, [role=complementary] [contenteditable=true], [role=dialog] textarea')].map((e) => e.tagName + '|' + (e.getAttribute('aria-label') || '') + '|' + e.getAttribute('maxlength')), long);
    c.rec('info', info);
    const el = c.page.locator('textarea[aria-label=Title]').first();
    await el.click(); await el.fill(long); await c.page.waitForTimeout(800); await c.shot('typed');
    const r = await c.page.evaluate(() => { const e = document.querySelector('textarea[aria-label=Title]'); const v = e.value; return { len: v.length, counter: (document.body.innerText.match(/\d+\s*\/\s*\d+/g) || []).slice(0, 4), alerts: [...document.querySelectorAll('[role=alert],[data-sonner-toast]')].map((x) => x.innerText.slice(0, 60)) }; });
    await c.page.keyboard.press('Tab'); await c.page.waitForTimeout(2500); await c.shot('saved');
    const saved = (await c.api('GET', `${c.S}/tasks/${m.task.id}`)).j; const sl = (saved.task || saved).title.length;
    const red = await c.page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() && getComputedStyle(e).backgroundColor.match(/rgb\(2[0-9]{2}, ?[0-6]?\d, ?[0-6]?\d\)/)).map((e) => e.textContent.trim().slice(0, 40)).slice(0, 3));
    c.rec(c.T(r.len <= 255 && r.counter.length > 0 && r.alerts.length === 0 && sl <= 255), { typedLen: r.len, counter: r.counter, alerts: r.alerts, savedLen: sl, redBg: red });
  } finally { await c.done(m.pid); }
});
run('p4', async (c) => {
  const m = await c.mk();
  try { await openTask(c, m);
    const r = await c.page.evaluate((t) => [...document.querySelectorAll('textarea,input,[contenteditable],[role=textbox],h1,h2')].filter((e) => (e.value || e.textContent || '').includes(t)).map((e) => e.tagName + '|' + e.getAttribute('role') + '|' + e.getAttribute('aria-label') + '|' + e.getAttribute('contenteditable') + '|' + e.className.slice(0, 50) + '|h' + Math.round(e.getBoundingClientRect().height)), m.task.title);
    c.rec('info', r);
  } finally { await c.done(m.pid); }
});
run('p5', async (c) => {
  const m = await c.mk();
  const a = await c.api('PATCH', `${c.S}/projects/${m.pid}`, { archived: true });
  const b = await c.api('GET', `${c.S}/projects/${m.pid}`);
  c.rec('info', { patch: a.s + ' ' + a.t, archivedNow: JSON.stringify(b.j).match(/"archived[^,]*/g) });
});
run('cleanup', async (c) => {
  let cur = '', all = [], n = 0;
  for (let i = 0; i < 8; i++) { const r = await c.api('GET', c.S + '/projects?limit=100' + (cur ? '&cursor=' + encodeURIComponent(cur) : '')); all = all.concat(r.j.items || []); cur = r.j.next_cursor; if (!cur) break; }
  for (const p of all) if ((p.name || '').startsWith(P)) { const r = await c.api('PATCH', c.AI + '/projects/' + p.id + '/archive', { archived: true }); if (r.s < 300) n++; }
  c.rec('info', { listed: all.length, mine: all.filter((p) => (p.name || '').startsWith(P)).length, archived: n });
});
run('p6', async (c) => {
  const r = await c.api('GET', `${c.S}/projects?limit=100`);
  c.rec('info', { s: r.s, keys: Object.keys(r.j || {}), n: (r.j.items || []).length, next: r.j.next_cursor || r.j.cursor || null, sample: (r.j.items || []).slice(-1).map((p) => Object.keys(p).join(',')) });
});

run('5', async (c) => {
  const m = await c.mk();
  try {
    const lt = P + 'a long task title that has to wrap onto several lines so we can see whether the panel title grows past the old sixty four pixel cap and keeps all of its words visible ' + 'x'.repeat(0);
    const tk = await c.api('POST', c.S + '/tasks', { project_id: m.pid, status_id: m.sts[0].id, title: lt.slice(0, 255) }); m.task = tk.j;
    const res = {};
    for (const w of [1440, 390]) {
      await c.W(w, w === 390 ? 844 : 900); await openTask(c, m); await c.shot('w' + w);
      res[w] = await c.page.evaluate(() => { const e = document.querySelector('textarea[aria-label=Title]'); if (!e) return null; const r = e.getBoundingClientRect(); return { h: Math.round(r.height), scrollH: e.scrollHeight, lines: Math.round(r.height / parseFloat(getComputedStyle(e).lineHeight)) }; });
    }
    c.rec(c.T(Object.values(res).every((r) => r && r.h > 64 && r.h >= r.scrollH - 1)), res);
  } finally { await c.done(m.pid); }
});

run('6', async (c) => {
  const m = await c.mk();
  try {
    for (let i = 0; i < 25; i++) await c.api('POST', `${c.S}/tasks`, { project_id: m.pid, status_id: m.sts[0].id, title: P + 'board filler ' + i });
    for (let i = 0; i < 15; i++) await c.api('POST', c.S + '/tasks', { project_id: m.pid, status_id: m.sts[1].id, title: P + 'board todo ' + i });
    await c.W(1440, 900); await c.go(`/projects/${m.pid}/work`, 3000);
    await c.page.getByRole('button', { name: 'Board', exact: true }).first().click(); await c.page.waitForTimeout(3000); await c.shot('board');
    const r = await c.page.evaluate(() => {
      const main = document.querySelector('main') || document.body;
      const all = [...main.querySelectorAll('*')];
      const cs = (e) => getComputedStyle(e);
      const vs = all.filter((e) => /auto|scroll/.test(cs(e).overflowY) && e.scrollHeight > e.clientHeight + 1 && e.clientHeight > 0);
      const hs = all.filter((e) => /auto|scroll/.test(cs(e).overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0);
      const desc = (e) => e.tagName + '.' + String(e.className).slice(0, 40) + ' ch' + e.clientHeight + ' sh' + e.scrollHeight;
      const colw = vs.map((e) => Math.round(e.parentElement.getBoundingClientRect().width) + '/' + Math.round(e.getBoundingClientRect().width)); const cols = all.filter((e) => /column/i.test(e.getAttribute('aria-label') || '') || /column/i.test(e.getAttribute('data-testid') || '') || e.getAttribute('data-column')).map((e) => Math.round(e.getBoundingClientRect().width));
      const hd = hs.map((e) => e.tagName + '.' + String(e.className).slice(0, 40) + ' cw' + e.clientWidth + ' sw' + e.scrollWidth);
      return { vertical: vs.map(desc).slice(0, 6), vcount: vs.length, horiz: hd.slice(0, 4), hcount: hs.length, scrollerParentAndOwnWidth: colw,  docScrollV: document.documentElement.scrollHeight > innerHeight + 1 };
    });
    c.rec('info', r);
  } finally { await c.done(m.pid); }
});

run('7', async (c) => {
  const m = await c.mk();
  try {
    await openTask(c, m);
    const hdr = await c.page.evaluate(() => [...document.querySelectorAll('button,a')].filter((e) => e.getBoundingClientRect().top < 50 && e.getBoundingClientRect().left > 1000).map((e) => (e.getAttribute('aria-label') || e.title || e.textContent).trim().slice(0, 30) + '|' + (e.getAttribute('href') || '')));
    c.rec('hdr', hdr); await c.page.getByRole('button', { name: 'Open full page' }).or(c.page.getByRole('link', { name: 'Open full page' })).first().click(); await c.page.waitForTimeout(3500); await c.shot('full');
    const url = c.page.url();
    const txt = await c.page.evaluate(() => document.body.innerText);
    const hasBacklog = /Backlog/.test(txt), hasSub = /Sub-tasks/.test(txt);
    const bl = await c.page.evaluate(() => [...document.querySelectorAll('button')].map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 20)).filter(Boolean)); c.rec('btns', bl.slice(0, 30)); await c.page.getByRole('button', { name: /^More/ }).first().click(); await c.page.waitForTimeout(800); await c.shot('menu');
    const it = await items(c);
    await c.page.getByRole('menuitem', { name: /Delete task/ }).click(); await c.page.waitForTimeout(1200); await c.shot('afterdelete'); const aft = await c.page.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog],[data-sonner-toast]')].map((d) => d.innerText.replace(/\n/g, ' ').slice(0, 120)));
    const status = await c.page.evaluate(() => (document.body.innerText.match(/Status\s*\n?\s*([^\n]+)/) || [])[1]);
    c.rec(c.T(hasBacklog && hasSub && it.some((x) => /Move to trash/.test(x))), { status, afterDeleteClick: aft }); c.rec(c.T(hasBacklog && hasSub && it.some((x) => /Move to trash/.test(x))), { url: url.replace(BASE, ''), hdr, hasBacklog, hasSub, menu: it });
  } finally { await c.done(m.pid); }
});
