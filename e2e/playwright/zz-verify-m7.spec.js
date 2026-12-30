// Verify BUILT-UNSEEN rows on the Pi. Run one case: ONLY=<id> sh e2e/playwright/run.sh zz-verify-rows-30dec.spec
const path = require('path'), fs = require('fs');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-m7');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 m7 ';
const rec = (id, r, note) => console.log('M7', id, r, (typeof note === 'string' ? note : JSON.stringify(note)).slice(0, 700));
const only = process.env.ONLY;
const run = (id, fn) => test('m7 ' + id, async ({ page }) => {
  if (only && only !== id) test.skip();
  test.setTimeout(300_000); page.setDefaultTimeout(20000);
  const shot = (n) => page.screenshot({ path: path.join(OUT, id + '-' + n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 200) }; }, [m, u, b]); } catch { await page.waitForTimeout(3000); } } };
  const go = async (u, w = 2500) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(w); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  const ws = await api('GET', '/api/v1/workspaces'); const wl = ws.j.items || ws.j;
  const wid = (wl.find((x) => x.name === 'Harbor & Finch') || wl[0]).id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
  const ps = (await api('GET', `${S}/projects?limit=100`)).j.items;
  const mer = ps.find((x) => /Meridian/.test(x.name)) || ps[0];
  // one throwaway project, named for cleanup (archived at the end)
  const mk = async () => { const k = 'V' + Math.random().toString(36).slice(2, 6).toUpperCase(); const name = P + id; const cr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name, key: k, color: '#5e6ad2' }, start: '2026-12-30', access: 'workspace', guests: false, ai: 'off' }); const pid = cr.j && (cr.j.project?.id || cr.j.id); if (!pid) throw new Error('project create ' + cr.s + ' ' + cr.t); const sts = (await api('GET', `${S}/projects/${pid}/statuses`)).j.items; const task = await api('POST', `${S}/tasks`, { project_id: pid, status_id: sts[0].id, title: P + id + ' task', due_at: '2026-12-31T12:00:00Z' }); const ms = await api('POST', `${S}/projects/${pid}/milestones`, { name: 'PW milestone', due_at: '2026-12-31' }); const fm = await api('POST', `${AI}/projects/${pid}/intake`, { title: 'PW intake', intro: 'x', kind: 'bug', access: 'guests', milestone_id: (ms.j && (ms.j.id || (ms.j.milestone && ms.j.milestone.id))) || null, post_to: null, show_email: false, limit_hour: 5, public: true, fields: [] }); console.log('M7 seed', ms.s, JSON.stringify(ms.j || ms.t).slice(0, 120), fm.s, JSON.stringify(fm.j || fm.t).slice(0, 200)); const fg = fm.j && fm.j.id ? await api('GET', `${AI}/intake/${fm.j.id}`) : {}; return { pid, name, task: task.j, form: fg.j }; };
  const done = async (pid) => { if (pid) await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true }).catch(() => {}); };
  const ctx = { page, api, go, W, shot, S, AI, mer, mk, done, rec: (r, n) => rec(id, r, n) };
  try { await fn(ctx); } catch (e) { rec(id, 'NOT TESTED', 'error ' + e.message.split('\n')[0]); }
});
const kit = async (c, pid) => { await c.go(`/tasks/projects/${pid}/settings/fields`, 3000); const b = c.page.getByRole('button', { name: 'Set up quality tracking' }).first(); if (await b.count()) { await b.click(); await c.page.waitForTimeout(6000); } };
const T = (ok) => (ok ? 'PASS' : 'FAIL');
const openTask = async ({ page, go, mer }, title, pid) => { await go(`/projects/${pid || mer.id}/work`, 3500); await page.getByText(title, { exact: true }).first().click(); await page.waitForTimeout(2500); };
const targets = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0).map((e) => ({ t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30), w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) })), sel);

run('ver', async (c) => {
  await c.go('/settings', 3000);
  const t = await c.page.evaluate(() => document.body.innerText);
  const m = t.match(/\b[0-9a-f]{7}\b/g);
  const b = await c.page.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src.split('/').pop()));
  c.rec(T(/1889b2d/.test(t)), { hashes: (m || []).slice(-5), b });
});
run('c1', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await c.go(`/projects?project=${m.pid}`, 3500);
    const acts = () => c.page.getByRole('button', { name: 'Actions for ' + m.name, exact: true }).first();
    await acts().click(); await c.page.waitForTimeout(800);
    const items = await c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((x) => x.textContent.trim()));
    await c.page.getByRole('menuitem', { name: /^Complete/ }).first().click(); await c.page.waitForTimeout(1200);
    const dlg = await c.page.evaluate(() => (document.querySelector('[role=alertdialog]') || {}).innerText || null);
    await c.shot('dlg');
    await c.page.getByRole('button', { name: 'Complete anyway' }).click(); await c.page.waitForTimeout(4000);
    await c.shot('done'); console.log('dlghtml', await c.page.locator('[role=alertdialog]').first().evaluate((e) => e.outerHTML.slice(0, 300) + ' || parent ' + e.parentElement.outerHTML.slice(0, 200))); await c.page.waitForTimeout(3000); console.log('after3s', await c.page.locator('[role=alertdialog]').count()); console.log('dlgopen', await c.page.locator('[role=alertdialog]').count(), await c.page.locator('[role=alertdialog]').evaluateAll((l) => l.map((e) => e.getAttribute('data-state') + '|' + getComputedStyle(e).opacity + '|' + getComputedStyle(e).display)));
    const badge = await c.page.getByText('Completed', { exact: true }).count();
    const api = (await c.api('GET', `${c.S}/projects/${m.pid}`)).j;
    const stuck = await c.page.locator('[role=alertdialog]').count(); await c.page.keyboard.press('Escape'); await c.page.waitForTimeout(1000); const nb = await c.page.getByRole('button', { name: /Actions for|Actions/ }).evaluateAll((l) => l.map((e) => e.getAttribute('aria-label') + '|' + Math.round(e.getBoundingClientRect().x))); console.log('btns', JSON.stringify(nb.slice(0, 8))); await acts().click({ force: true, timeout: 5000 }); await c.page.waitForTimeout(600);
    const items2 = await c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((x) => x.textContent.trim()));
    await c.page.getByRole('menuitem', { name: /^Reopen/ }).first().click(); await c.page.waitForTimeout(2500);
    const api2 = (await c.api('GET', `${c.S}/projects/${m.pid}`)).j;
    await c.shot('reopened');
    c.rec(T(!stuck && /anyway/.test(dlg || '') && /1 task/.test(dlg || '') && /Complete|Reopen/.test(items.join()) && badge > 0 && items2.some((x) => /^Reopen/.test(x)) && api2 && !api2.completed_at), { dlgStillOpenAfterComplete: stuck, dlg, items, badge, items2, done: JSON.stringify(api).slice(0, 200), reopened: JSON.stringify(api2).slice(0, 200) });
  } finally { await c.done(m.pid); }
});
run('c2', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await c.go(`/projects?project=${m.pid}`, 3500);
    await c.page.getByRole('button', { name: 'Actions for ' + m.name, exact: true }).first().click(); await c.page.waitForTimeout(600);
    await c.page.getByRole('menuitem', { name: /^Archive/ }).first().click(); await c.page.waitForTimeout(1200);
    const dlg = await c.page.evaluate(() => (document.querySelector('[role=alertdialog]') || {}).innerText || null);
    const before = (await c.api('GET', `${c.S}/projects?limit=100`)).j.items.find((x) => x.id === m.pid);
    await c.shot('dlg');
    const archivedBefore = before && before.archived;
    await c.page.getByRole('button', { name: 'Cancel' }).click(); await c.page.waitForTimeout(800);
    c.rec(T(dlg && dlg.startsWith('Archive ' + m.name + '?') && !archivedBefore), { dlg, archivedBefore });
  } finally { await c.done(m.pid); }
});
run('c3', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await c.go(`/projects?project=${m.pid}`, 3500);
    const teams = (await c.api('GET', `${c.AI}/workload/teams`)).j;
    const row = await c.page.evaluate(() => { const l = [...document.querySelectorAll('aside,[role=dialog],section')].find((e) => /Team/.test(e.innerText) && e.querySelector('h1,h2,[contenteditable]')); return null; });
    const lab = await c.page.getByText('Team', { exact: true }).count();
    const filt = await c.page.getByRole('combobox', { name: /team/i }).count();
    const btns = await c.page.evaluate(() => [...document.querySelectorAll('button')].map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter((x) => /team/i.test(x)).slice(0, 8));
    await c.shot('a');
    await c.page.getByText('No team', { exact: true }).first().click(); await c.page.waitForTimeout(700);
    const opts = await c.page.evaluate(() => [...document.querySelectorAll('[role=option],[role=menuitem]')].map((x) => x.textContent.trim()).slice(0, 8));
    await c.page.getByRole('option', { name: /UX test 2026-12-30 Growth/ }).first().click(); await c.page.waitForTimeout(2000);
    const setTeam = await c.page.getByText('UX test 2026-12-30 Growth', { exact: true }).count();
    await c.shot('b');
    await c.go('/projects', 3000);
    await c.page.getByRole('combobox', { name: /team/i }).first().click().catch(() => c.page.getByRole('button', { name: 'All teams' }).first().click()); await c.page.waitForTimeout(600);
    await c.page.getByRole('option', { name: /UX test 2026-12-30 Growth/ }).first().click(); await c.page.waitForTimeout(2500);
    await c.shot('c');
    const snap = () => c.page.evaluate(() => ({ hdr: [...document.querySelectorAll('h1,h2,p')].map((e) => e.innerText).find((x) => /projects\./.test(x)), showing: (document.body.innerText.match(/Showing \d+ of \d+ projects/) || [''])[0], rows: document.querySelectorAll('[data-project-row]').length, first: (document.querySelector('[data-project-row]') || {}).innerText, mine: [...document.querySelectorAll('[data-project-row]')].filter((e) => e.innerText.includes('m7 c3')).length, url: location.search }));
    const g = await snap();
    const mineRow = await c.page.locator('[data-project-row]', { hasText: m.name }).count();
    await c.page.getByRole('combobox', { name: /team/i }).first().click().catch(() => c.page.getByText('UX test 2026-12-30 Growth', { exact: true }).first().click()); await c.page.waitForTimeout(600);
    await c.page.getByRole('option', { name: /UX test 2026-12-30 Platform/ }).first().click(); await c.page.waitForTimeout(2500);
    await c.shot('d');
    const pl = await snap();
    const lst = (await c.api('GET', `${c.S}/projects?limit=100`)).j.items; console.log('API', lst.length, JSON.stringify(lst.slice(-2).map((x) => [x.name, x.team_id])), 'withTeam', lst.filter((x) => x.team_id).length, 'keys', Object.keys(lst[0]).join());
    c.rec(T(setTeam > 0 && g.rows !== pl.rows || g.hdr !== pl.hdr), { setTeam, growth: g, mineRowInGrowth: mineRow, platform: pl });
  } finally { await c.done(m.pid); }
});

run('clean', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const r0 = await c.api('GET', `${c.S}/projects?limit=100`);
  console.log('keys', r0.s, JSON.stringify(Object.keys(r0.j || {})), JSON.stringify(r0.j).slice(-200));
  const all = []; let cur = null;
  for (let i = 0; i < 20; i++) { const r = (await c.api('GET', `${c.S}/projects?limit=100${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).j; all.push(...(r.items || [])); cur = r.next_cursor || r.cursor || (r.page && r.page.next) || null; if (!cur) break; }
  const mine = all.filter((x) => /^PW test 2026-12-30 m7 /.test(x.name));
  for (const x of mine) await c.done(x.id);
  c.rec('INFO', { total: all.length, archivedNow: mine.length });
});
run('c4', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await c.go('/chat', 3500);
    const nb = c.page.getByRole('button', { name: /^New channel/ }).first();
    if (!(await nb.count())) { await c.page.getByRole('button', { name: /New message|New channel/ }).first().click(); }
    else await nb.click();
    await c.page.waitForTimeout(800);
    if (await c.page.getByRole('menuitem', { name: 'New channel' }).count()) { await c.page.getByRole('menuitem', { name: 'New channel' }).first().click(); await c.page.waitForTimeout(800); }
    const dlg = c.page.getByRole('dialog').first();
    const lab = await dlg.getByText('Project', { exact: true }).count();
    await c.shot('dlg');
    const cname = 'pw-test-2026-12-30-m7-c4';
    await dlg.getByLabel('Name').fill(cname);
    await dlg.getByLabel('Project').click(); await c.page.waitForTimeout(600);
    const opts = await c.page.evaluate(() => [...document.querySelectorAll('[role=option]')].length);
    await c.page.getByRole('option', { name: m.name }).first().click(); await c.page.waitForTimeout(500);
    await c.shot('filled');
    await dlg.getByRole('button', { name: /^Create/ }).click(); await c.page.waitForTimeout(3500);
    await c.shot('created');
    const chip = await c.page.getByText(m.name).count();
    const chipLink = await c.page.evaluate((n) => { const e = [...document.querySelectorAll('a,button')].find((x) => x.innerText && x.innerText.includes(n)); return e ? e.tagName + ' ' + (e.getAttribute('href') || '') + ' ' + Math.round(e.getBoundingClientRect().y) : null; }, m.name);
    c.rec(T(lab > 0 && opts > 1 && chip > 0), { lab, opts, chip, chipLink, url: c.page.url().slice(-60) });
    try {
      await c.page.getByRole('button', { name: /^(More|Channel actions|Actions|Channel options)/ }).last().click({ timeout: 4000 }); await c.page.waitForTimeout(600);
      const its = await c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((x) => x.textContent.trim()));
      console.log('chmenu', JSON.stringify(its));
      const arch = c.page.getByRole('menuitem', { name: /Archive|Delete/ }).first();
      if (await arch.count()) { await arch.click(); await c.page.waitForTimeout(800); const b = c.page.getByRole('button', { name: /^(Archive|Delete)/ }).last(); if (await b.count()) await b.click(); await c.page.waitForTimeout(1500); console.log('chan cleanup', c.page.url().slice(-40)); }
    } catch (e) { console.log('chan cleanup failed', e.message.split('\n')[0]); }
  } finally { await c.done(m.pid); }
});
run('chclean', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  for (let i = 0; i < 4; i++) {
    await c.go('/chat', 3000);
    const row = c.page.getByRole('link', { name: /pw-test-2026-12-30-m7-c4/ }).first();
    if (!(await row.count())) break;
    await row.click(); await c.page.waitForTimeout(1500);
    await c.page.mouse.click(1411, 28); await c.page.waitForTimeout(700);
    const its = await c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((x) => x.textContent.trim()));
    console.log('items', JSON.stringify(its));
    const a = c.page.getByRole('menuitem', { name: /Archive|Delete/ }).first();
    if (!(await a.count())) break;
    await a.click(); await c.page.waitForTimeout(800);
    const b = c.page.getByRole('button', { name: /^(Archive|Delete)/ }).last(); if (await b.count()) await b.click(); await c.page.waitForTimeout(1500);
  }
  c.rec('INFO', 'done');
});
run('c5', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await c.page.goto(c.page.url());
    await kit(c, m.pid).catch((e) => console.log('kit', e.message.split('\n')[0]));
    await openTask(c, m.task.title, m.pid);
    const lab = await c.page.getByText('Type', { exact: true }).count();
    await c.shot('panel');
    await c.page.getByRole('button', { name: 'Type', exact: true }).first().click(); await c.page.waitForTimeout(700);
    const opts = await c.page.evaluate(() => [...document.querySelectorAll('[role=option],[role=menuitem],[role=menuitemradio]')].map((x) => x.textContent.trim()));
    await c.shot('opts');
    await c.page.getByRole('option', { name: 'Bug' }).or(c.page.getByRole('menuitem', { name: 'Bug' })).first().click(); await c.page.waitForTimeout(1500);
    const val = await c.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Bug/.test(x.innerText)); return b ? b.innerText.trim() : null; });
    await c.page.keyboard.press('Escape'); await c.page.waitForTimeout(500);
    await c.go(`/projects/${m.pid}/work`, 3500);
    await c.shot('list');
    const row = await c.page.evaluate((t) => { const r = [...document.querySelectorAll('[role=row],li,[data-task-row],tr,div')].filter((e) => e.innerText && e.innerText.trim().startsWith(t.slice(0, 20)) === false && e.innerText.includes(t) && e.innerText.length < 200).sort((a, b) => a.innerText.length - b.innerText.length)[0]; if (!r) return null; return { text: r.innerText.replace(/\n/g, ' | '), icons: [...r.querySelectorAll('svg,[aria-label],[title]')].map((e) => (e.getAttribute('aria-label') || e.getAttribute('title') || e.tagName)).slice(0, 8) }; }, m.task.title);
    c.rec(T(lab > 0 && opts.includes('Bug') && opts.includes('Story') && opts.includes('Task') && val), { lab, opts, val, row });
  } finally { await c.done(m.pid); }
});
run('c6', async (c) => {
  await c.go('/projects', 1000); await c.page.waitForSelector('[data-project-row]', { timeout: 40000 }).catch(() => {}); await c.page.waitForTimeout(1500);
  const snap = () => c.page.evaluate(() => ({ hdr: [...document.querySelectorAll('h1,h2,p')].map((e) => e.innerText).find((x) => /projects\./.test(x)), showing: (document.body.innerText.match(/Showing \d+ of \d+ projects/) || [''])[0], rows: document.querySelectorAll('[data-project-row]').length }));
  const a = await snap();
  await c.shot('before');
  const btn = c.page.getByRole('button', { name: 'Show more' });
  const had = await btn.count();
  if (had) { await btn.first().click(); await c.page.waitForFunction(() => document.querySelectorAll('[data-project-row]').length > 50, null, { timeout: 25000 }).catch(() => {}); await c.page.waitForTimeout(1000); }
  await c.shot('after');
  const b = await snap();
  const gone = await c.page.getByRole('button', { name: 'Show more' }).count();
  const total = +(a.showing.match(/of (\d+)/) || [0, 0])[1];
  c.rec(T(had && a.rows < b.rows && a.hdr === b.hdr), { a, b, hadBtn: had, btnAfter: gone, total });
});
run('c8', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await openTask(c, m.task.title, m.pid);
    await c.page.getByRole('button', { name: 'Owner', exact: true }).first().click(); await c.page.waitForTimeout(1000);
    await c.shot('a');
    const txt = await c.page.evaluate(() => { const d = document.querySelector('[role=dialog]:not([aria-hidden]),[role=listbox],[role=menu],[data-popup],[data-slot=popover-content]'); return d ? d.innerText.replace(/\n/g, ' | ').slice(0, 400) : null; });
    const heads = await c.page.evaluate(() => document.body.innerText.match(/Suggested|Everyone else/g));
    c.rec(T(heads && heads.includes('Suggested') && heads.includes('Everyone else')), { txt, heads });
  } finally { await c.done(m.pid); }
});
run('c7', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  let oid = null; let per = null;
  try {
    per = '2026-Q4'; for (const pr of []) { const r = await c.api('GET', `${c.AI}/objectives?period=${encodeURIComponent(pr)}`); if (r.s === 200) { per = pr; break; } }
    const oname = P + 'c7 objective';
    const cr = await c.api('POST', `${c.AI}/objectives`, { period: per, name: oname });
    oid = cr.j && (cr.j.objective ? cr.j.objective.id : cr.j.id);
    console.log('OBJC', per, cr.s, JSON.stringify(cr.j).slice(0, 300));
    const bad = await c.api('POST', `${c.AI}/objectives/${oid}/key-results`, { name: P + 'c7 kr no target' });
    const bad2 = await c.api('POST', `${c.AI}/objectives/${oid}/key-results`, { name: P + 'c7 kr blank', target: '' });
    await c.go('/objectives', 4000);
    console.log('SVC', bad.s, JSON.stringify(bad.j).slice(0, 200), '|', bad2.s, JSON.stringify(bad2.j).slice(0, 200));
    await c.page.waitForTimeout(6000); console.log('NADD', await c.page.locator('[data-add-kr]').count(), await c.page.locator('[data-add-kr]').last().getAttribute('aria-label')); await c.shot('pre'); const plus = c.page.locator(`[data-add-kr][aria-label="Add to ${oname}"]`); await plus.waitFor({ state: 'attached', timeout: 30000 }); await plus.scrollIntoViewIfNeeded(); await plus.click(); await c.page.waitForTimeout(1200);
    const toast = await c.page.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]')].map((e) => e.innerText));
    await c.shot('plus');
    const after = await c.page.getByLabel('Target of New key result').count();
    const krs = await c.api('GET', `${c.AI}/objectives?period=${per}`);
    const mine = JSON.stringify(krs.j).includes(oname) ? (krs.j.objectives || krs.j.items || []).filter((o) => o.name === oname).map((o) => (o.key_results || []).length) : 'n/a';
    c.rec(T(bad.s === 400 && bad2.s === 400 && toast.some((x) => /target/i.test(x))), { per, svcNoTarget: bad.s + ' ' + JSON.stringify(bad.j), svcBlank: bad2.s + ' ' + JSON.stringify(bad2.j), toast, krsOnMyObjective: mine });
  } finally {
    if (oid) { const d = await c.api('DELETE', `${c.AI}/objectives/${oid}`); console.log('objdel', d.s); }
  }
});
run('c9', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await c.go('/workload', 1000); await c.page.waitForTimeout(5000);
  const b = c.page.getByRole('button', { name: /Rebalance/ }).first();
  const n = await b.count();
  if (!n) return c.rec('NOT TESTED', { note: 'no Rebalance button', btns: await c.page.evaluate(() => [...document.querySelectorAll('button')].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 20)) });
  await b.click(); await c.page.waitForTimeout(4000);
  await c.shot('dlg');
  const t = await c.page.evaluate(() => (document.querySelector('[role=dialog]') || {}).innerText || null);
  c.rec(T(t && /\d{1,2} \w{3}/.test(t.split('\n').slice(0, 4).join(' '))), { t: t && t.replace(/\n/g, ' | ').slice(0, 400) });
});
run('c10', async (c) => {
  const m = await c.mk();
  try {
    await c.go(`/projects/${m.pid}/home`, 4000);
    await c.shot('a');
    const t = await c.page.evaluate(() => document.body.innerText.split('\n').filter((x) => /launch/i.test(x)).slice(0, 5));
    c.rec(T(t.some((x) => /No launch date/.test(x))), { t });
  } finally { await c.done(m.pid); }
});
run('c12', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  let oid;
  try {
    const cr = await c.api('POST', `${c.AI}/objectives`, { period: '2026-Q4', name: P + 'c12 objective' }); oid = cr.j.id;
    await c.go('/objectives', 1000);
    const plus = c.page.locator(`[data-add-kr][aria-label="Add to ${P}c12 objective"]`); await plus.waitFor({ state: 'attached', timeout: 40000 }); await plus.scrollIntoViewIfNeeded();
    const tl = c.page.locator('[data-sonner-toast]', { hasText: 'Enter a target.' });
    await plus.click(); await c.page.waitForFunction(() => /Enter a target\./.test(document.body.innerText), null, { timeout: 15000 }); const t0 = Date.now();
    const info = await c.page.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]')].map((e) => e.innerText.replace(/\n/g, ' | ') + ' close:' + !!e.querySelector('[data-close-button]')));
    await plus.click({ force: true }); await c.page.waitForTimeout(1000); await plus.click({ force: true }); await c.page.waitForTimeout(800);
    const n1 = await tl.count(); let max = n1; let gone = null;
    for (let i = 0; i < 300; i++) { const n = await tl.count(); max = Math.max(max, n); if (!n) { gone = Date.now() - t0; break; } await c.page.waitForTimeout(100); }
    c.rec(T(max === 1 && gone && gone >= 5000 && gone <= 11000), { info, toastsAfter3Clicks: n1, maxAtOnce: max, goneMsFromFirstToast: gone, note: 'extra clicks at about 0, 1 and 2 s after the first toast' });
  } finally { if (oid) await c.api('DELETE', `${c.AI}/objectives/${oid}`); }
});
run('c14', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await c.go('/workload', 1000); await c.page.waitForTimeout(8000);
  const sel = c.page.getByRole('combobox', { name: /team/i }).first();
  const ok = await sel.count();
  if (!ok) return c.rec('NOT TESTED', { note: 'no team picker', btns: await c.page.evaluate(() => [...document.querySelectorAll('button')].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 14)) });
  await sel.click(); await c.page.waitForTimeout(500);
  const opts = await c.page.evaluate(() => [...document.querySelectorAll('[role=option]')].map((x) => x.textContent.trim()));
  await c.page.getByRole('option', { name: /UX test 2026-12-30 Platform/ }).first().click();
  const seen = []; const ops = [];
  for (let i = 0; i < 80; i++) { const r = await c.page.evaluate(() => { const e = [...document.querySelectorAll('[role=status]')].find((x) => /Loading this team/.test(x.innerText)); let op = null; if (e) { let n = e; while (n && n !== document.body) { const o = getComputedStyle(n).opacity; if (o !== '1') { op = o; break; } n = n.parentElement; } const lst = document.querySelector('main ul, main table, main [role=list]'); } return { has: !!e, op }; }).catch(() => ({})); seen.push(r.has ? 1 : 0); if (r.has) { ops.push(r.op); if (ops.length === 1) await c.shot('loading'); } await c.page.waitForTimeout(100); }
  await c.page.waitForTimeout(2000); await c.shot('loaded');
  c.rec(T(seen.some(Boolean)), { opts, loadingSamples: seen.join('').slice(0, 80), opacityDuringLoad: ops.slice(0, 3) });
});
run('c15', async (c) => {
  await c.go('/guest/zz-no-such-token/intake/zz-none', 3000);
  await c.shot('a');
  const r = await c.page.evaluate(() => ({ txt: document.body.innerText.slice(0, 200).replace(/\n/g, ' | '), links: [...document.querySelectorAll('a,button')].map((a) => a.innerText.trim() + ' > ' + (a.getAttribute('href') || '')).slice(0, 5) }));
  c.rec(T(r.links.some((x) => /^Go to the CircleAI home page/.test(x))), r);
});
run('c16', async (c) => {
  await c.W(390, 844); await c.go('/', 3000);
  const l = c.page.getByRole('link', { name: /^My tasks/ }).first(); const href = await l.getAttribute('href');
  await c.go(href, 1000); await c.page.waitForTimeout(6000);
  await c.shot('a');
  const r = await c.page.evaluate(() => { const bs = [...document.querySelectorAll('main button,main a')].filter((e) => e.getBoundingClientRect().width > 80 && e.getBoundingClientRect().height > 10 && e.getBoundingClientRect().top < 900 && e.innerText.trim().length > 6).slice(0, 14).map((e) => [e.innerText.trim().slice(0, 22), e.tagName, Math.round(e.getBoundingClientRect().height)]); return { url: location.pathname, bs }; });
  c.rec(T(r.bs.length && r.bs.every((x) => x[2] >= 44)), { href, ...r });
});
run('c12b', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const m = await c.mk();
  try {
    await c.page.route('**/projects/*/complete', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ title: 'Server error', detail: 'Test failure', status: 500 }) }));
    await c.go(`/projects?project=${m.pid}`, 3500);
    const doit = async () => { await c.page.getByRole('button', { name: 'Actions for ' + m.name, exact: true }).first().click(); await c.page.waitForTimeout(500); await c.page.getByRole('menuitem', { name: /^Complete/ }).first().click(); await c.page.waitForTimeout(700); };
    const tl = c.page.locator('[data-sonner-toast][data-type=error]');
    await doit(); await c.page.waitForFunction(() => document.querySelectorAll('[data-sonner-toast][data-type=error]').length > 0, null, { timeout: 15000 }); const t0 = Date.now();
    const txt = await tl.first().innerText();
    await c.shot('t1');
    await c.page.waitForTimeout(1200); await doit(); await c.page.waitForTimeout(1200); await doit(); await c.page.waitForTimeout(800);
    const n = await tl.count(); let max = n; let gone = null;
    for (let i = 0; i < 200; i++) { const k = await tl.count(); max = Math.max(max, k); if (!k) { gone = Date.now() - t0; break; } await c.page.waitForTimeout(100); }
    c.rec(T(max === 1 && gone && gone >= 5000 && gone <= 11000), { txt: txt.replace(/\n/g, ' | '), toastsAfter3Triggers: n, maxAtOnce: max, goneMsFromFirst: gone, note: 'triggers at 0, 1.2, 2.4 s; last one restarts the timer so expect about 2.4 + 6 s' });
  } finally { await c.page.unroute('**/projects/*/complete').catch(() => {}); await c.done(m.pid); }
});
run('c11p', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await c.go('/docs', 1000); await c.page.waitForTimeout(5000);
  await c.shot('docs');
  console.log('BTNS', JSON.stringify(await c.page.evaluate(() => [...document.querySelectorAll('button,a')].map((x) => (x.getAttribute('aria-label') || x.innerText || '').trim()).filter((x) => /new|doc|page|create/i.test(x)).slice(0, 14))));
  c.rec('INFO', 'x');
});
run('c13', async (c) => { await c.W(390, 844);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await c.go('/docs', 1000); await c.page.waitForTimeout(5000);
  const lk = c.page.getByText('Clinic staff roles').first(); if (await lk.count()) { await lk.click(); await c.page.waitForTimeout(3000); }
  await c.shot('a');
  const r = await c.page.evaluate(() => { const h = [...document.querySelectorAll('h1,[data-title],[aria-label*=itle]:not(button),textarea,input,[contenteditable=true]')].map((e) => { const cs = getComputedStyle(e); return { tag: e.tagName, txt: (e.innerText || e.value || '').slice(0, 20), fs: cs.fontSize, lh: cs.lineHeight, y: Math.round(e.getBoundingClientRect().y), h: Math.round(e.getBoundingClientRect().height) }; }).filter((x) => x.y > 100 && x.y < 300 && /px/.test(x.fs)); return h.slice(0, 4); });
  c.rec(T(r.some((x) => x.fs === '20px' && x.lh === '25px') || r.some((x) => parseFloat(x.fs) >= 20 && x.lh === '25px')), r);
});
run('c11', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await c.go('/docs', 1000); await c.page.waitForTimeout(5000);
  await c.page.mouse.click(491, 28); await c.page.waitForTimeout(3500);
  const ti = c.page.locator('textarea').first(); await ti.click(); await ti.fill('PW test 2026-12-30 m7 c11 doc'); await c.page.waitForTimeout(1500);
  await c.page.keyboard.press('Enter'); await c.page.waitForTimeout(800);
  await c.page.keyboard.type('Release notes for the Atlas portal. See also: '); await c.page.keyboard.type('/Link a page'); await c.page.waitForTimeout(900);
  await c.shot('slash');
  await c.page.keyboard.press('Enter'); await c.page.waitForTimeout(1200);
  await c.shot('picker');
  const inp = c.page.getByPlaceholder(/Search pages/).first(); const had = await inp.count();
  if (had) { await inp.fill('Clinic'); await c.page.waitForTimeout(1500); await c.page.keyboard.press('Enter'); await c.page.waitForTimeout(1500); }
  await c.shot('linked');
  const ae = await c.page.evaluate(() => { const a = document.activeElement; return { tag: a.tagName, ce: a.isContentEditable, inEditor: !!a.closest('[contenteditable=true]'), txt: document.querySelector('[contenteditable=true]') ? document.querySelector('[contenteditable=true]').innerText.slice(0, 120) : null }; });
  await c.page.keyboard.type(' typed after link'); await c.page.waitForTimeout(800);
  const txt = await c.page.evaluate(() => (document.querySelector('[contenteditable=true]') || {}).innerText || '');
  c.rec(T(had && ae.inEditor && /typed after link/.test(txt)), { had, ae, txt: txt.replace(/\n/g, ' | ').slice(0, 160) });
});
run('dclean', async (c) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  for (let i = 0; i < 6; i++) {
    await c.go('/docs', 1000); await c.page.waitForTimeout(5000);
    const it = c.page.getByText(/PW test 2026-12-30 m7 c11/).first();
    if (!(await it.count())) break;
    await it.click(); await c.page.waitForTimeout(2500);
    await c.page.mouse.click(1411, 24); await c.page.waitForTimeout(700);
    const its = await c.page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((x) => x.textContent.trim()));
    console.log('DM', JSON.stringify(its));
    const d = c.page.getByRole('menuitem', { name: /trash|Delete/i }).first(); if (!(await d.count())) break;
    await d.click(); await c.page.waitForTimeout(1500);
    const cf = c.page.getByRole('button', { name: /^(Move to trash|Delete)/ }).last(); if (await cf.count()) await cf.click().catch(() => {}); await c.page.waitForTimeout(1500);
  }
  c.rec('INFO', 'ok');
});
