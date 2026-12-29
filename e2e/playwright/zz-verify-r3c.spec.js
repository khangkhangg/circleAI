// Second pass for build 0b875c6 with fixed selectors. Run: sh e2e/playwright/run.sh owner zz-verify-r3b
// Own data is named "PW test 2026-12-28 vfy3c ..." and removed at the end.
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 vfy3c ';
const rec = (id, r, note) => console.log('R3B', id, r, String(note).slice(0, 450));

test('verify r3b', async ({ page }) => {
  test.setTimeout(1_800_000); page.setDefaultTimeout(60000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 200) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const waitText = async (re, max = 240) => { const t0 = Date.now(); for (let i = 0; i < max * 4; i++) { if (re.test(await page.evaluate(() => document.body.innerText))) return (Date.now() - t0) / 1000; await page.waitForTimeout(250); } return null; };
  const clean = []; let ws = null;
  try {
    await page.goto(BASE + '/', { timeout: 120000 });
    if (/login/.test(page.url())) await signInAs(page, 'owner');
    await page.goto(BASE + '/', { timeout: 120000 });
    const wl = (await api('GET', '/api/v1/workspaces')).j; ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`;
    const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
    const mk = async (n, access) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + n, key: 'VT' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access, guests: false, ai: 'off' }); const id = r.j.project?.id ?? r.j.id; clean.push(id); return id; };
    const pid = await mk('main', 'workspace');
    const todo = (await api('GET', `${S}/projects/${pid}/statuses`)).j.items[0];
    const t1 = (await api('POST', `${S}/tasks`, { project_id: pid, status_id: todo.id, title: P + 'task one', assignee_ids: [meId], due_at: '2026-12-30T00:00:00Z' })).j; const tid = t1.id ?? t1.task?.id;

    await page.goto(`${BASE}/projects?project=${pid}`, { timeout: 120000 });
    await waitText(/Milestones/, 150); await page.waitForTimeout(800);
    const ta = page.getByLabel('Comment').last();
    await ta.fill(P + 'first'); await ta.press('Control+Enter'); await page.waitForTimeout(2500);
    await page.getByText(P + 'first').first().hover();
    await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }); await page.waitForTimeout(600);
    const items = await page.getByRole('menuitem').allInnerTexts();
    await page.getByRole('menuitem', { name: 'Edit' }).click(); await page.waitForTimeout(800); await shot('r3c-comment-editing');
    const ed = page.locator('textarea').filter({ hasText: P + 'first' }).first();
    const edn = await ed.count();
    if (edn) { await ed.fill(P + 'edited'); await page.keyboard.press('Enter'); await page.waitForTimeout(2500); }
    const edited = await page.getByText(P + 'edited').count(); await shot('r3c-comment-edited');
    await page.getByText(P + 'edited').first().hover().catch(() => {});
    await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(500);
    await page.getByRole('menuitem', { name: 'Delete' }).click().catch(() => {}); await page.waitForTimeout(7000); await shot('r3c-comment-deleted');
    const gone = await page.getByText(P + 'edited').count();
    rec('7-PD19-comment-edit-delete', items.length === 2 && edn && edited && !gone ? 'PASS' : 'FAIL', `menu ${JSON.stringify(items)} editbox ${edn} edited ${edited} left after delete ${gone}`);
    await page.getByText('Maya Okafor').last().click().catch(() => {});
    const rm = page.getByRole('link', { name: 'Open roadmap' }).first();
    let got = false;
    for (let i = 0; i < 150 && !got; i++) { await page.keyboard.press('Tab'); got = await rm.evaluate((e) => document.activeElement === e); }
    const ring = await rm.evaluate((e) => { const c = getComputedStyle(e); return { focused: document.activeElement === e, outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 60) }; });
    await shot('r3c-roadmap-focus'); rec('7-PD11-focus-ring', ring.focused && ((/solid|auto/.test(ring.outline) && !/ 0px/.test(ring.outline)) || ring.shadow !== 'none') ? 'PASS' : 'FAIL', JSON.stringify(ring));
    await go('/inbox'); await page.getByText(/^Time to check in on/).first().click(); await page.waitForTimeout(3000); await shot('r3c-inbox-open');
    const url = page.url();
    const rows = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Time to check in on/.test(e.textContent.trim())).slice(0, 8).map((e) => { const r = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return [Math.round(r.x), Math.round(r.height), Math.round(r.height / lh)]; }));
    rec('6-N5-09-inbox-one-line', rows.length && rows.every((r) => r[2] <= 1) ? 'PASS' : 'FAIL', url + ' [x, height, lines] ' + JSON.stringify(rows));
  } finally {
    await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
    const del = [];
    for (const p of clean.filter((x) => x && !String(x).startsWith('page:'))) { const l = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${p}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `/api/v1/workspaces/${ws}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `/ai/workspaces/${ws}/projects/${p}/archive`, {})).s); }
    for (const d of clean.filter((x) => String(x).startsWith('page:'))) del.push((await api('DELETE', `/api/v1/workspaces/${ws}/pages/${d.slice(5)}`)).s);
    console.log('R3CCLEAN', JSON.stringify(del));
  }
});
