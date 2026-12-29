// Second pass for build 0b875c6 with fixed selectors. Run: sh e2e/playwright/run.sh owner zz-verify-r3b
// Own data is named "PW test 2026-12-28 vfy3b ..." and removed at the end.
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 vfy3b ';
const rec = (id, r, note) => console.log('R3B', id, r, String(note).slice(0, 450));

test('verify r3b', async ({ page }) => {
  test.setTimeout(1_800_000); page.setDefaultTimeout(20000);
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

    // (3) Insights first load: real content, not skeleton
    for (const run of [1, 2]) {
      const t0 = Date.now(); await page.goto(BASE + '/insights', { timeout: 120000 });
      const s = await waitText(/Nothing needs you today|\d+ problems?|\d+ improvements?|Due soon|Problems|Improvements/, 150);
      await shot('r3b-insights-' + run); rec('3-insights-load-' + run, s !== null && s < 15 ? 'PASS' : 'FAIL', `real content after ${s} s (was over 60 s)`);
    }
    const lk = page.getByRole('button', { name: /^Link (objective|project)/ }).first();
    if (await lk.count()) { await lk.click(); await page.waitForTimeout(1500); await shot('r3b-link-picker'); const o = page.locator('[role=option]').first(); if (await o.count()) { await o.click(); await page.waitForTimeout(2500); const to = await page.locator('[data-sonner-toast]').allInnerTexts(); await shot('r3b-link-saved'); rec('3-insights-link-saves', to.some((x) => /error|fail|wrong/i.test(x)) ? 'FAIL' : 'PASS', JSON.stringify(to)); } else rec('3-insights-link-saves', 'NOT TESTED', 'no picker options'); }
    else rec('3-insights-link-saves', 'NOT TESTED', 'no Link button on rows; body ' + (await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\n+/g, ' | '))));

    // (7) project panel on a fresh empty project
    const t0 = Date.now(); await page.goto(`${BASE}/projects?project=${pid}`, { timeout: 120000 });
    const pl = await waitText(/Milestones/, 150); await page.waitForTimeout(800); await shot('r3b-panel');
    rec('7-panel-load', pl !== null ? 'INFO' : 'FAIL', `panel body after ${pl} s`);
    const body = await page.evaluate(() => document.body.innerText);
    rec('7-PD09-no-one-yet', /No one yet/.test(body) ? 'PASS' : 'FAIL', (body.match(/People[^\n]*\n[^\n]*/) || ['no People row'])[0]);
    const ta = page.getByLabel('Comment').last();
    if (await ta.count()) {
      await ta.fill(P + 'first'); await ta.press('Control+Enter'); await page.waitForTimeout(2500);
      await page.getByText(P + 'first').first().hover();
      await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(600); await shot('r3b-comment-menu');
      const items = await page.getByRole('menuitem').allInnerTexts();
      await page.getByRole('menuitem', { name: 'Edit' }).click().catch(() => {}); await page.waitForTimeout(600);
      const ed = page.getByLabel('Edit comment').first();
      if (await ed.count()) { await ed.fill(P + 'edited'); await ed.press('Enter'); await page.waitForTimeout(2500); }
      const edited = await page.getByText(P + 'edited').count(); await shot('r3b-comment-edited');
      await page.getByText(P + 'edited').first().hover().catch(() => {});
      await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(500);
      await page.getByRole('menuitem', { name: 'Delete' }).click().catch(() => {}); await page.waitForTimeout(7000); await shot('r3b-comment-deleted');
      const gone = await page.getByText(P + 'edited').count();
      rec('7-PD19-comment-edit-delete', items.some((x) => /Edit/.test(x)) && items.some((x) => /Delete/.test(x)) && edited && !gone ? 'PASS' : 'FAIL', `menu ${JSON.stringify(items)} edited ${edited} left after delete ${gone}`);
    } else rec('7-PD19-comment-edit-delete', 'NOT TESTED', 'no comment box');
    const rm = page.getByRole('link', { name: 'Open roadmap' }).first();
    if (await rm.count()) { await rm.scrollIntoViewIfNeeded(); await page.keyboard.press('Tab'); for (let i = 0; i < 40; i++) { if (await rm.evaluate((e) => document.activeElement === e)) break; await page.keyboard.press('Tab'); } const ring = await rm.evaluate((e) => { const c = getComputedStyle(e); return { focused: document.activeElement === e, outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 60) }; }); await shot('r3b-roadmap-focus'); rec('7-PD11-focus-ring', ring.focused && ((/solid|auto/.test(ring.outline) && !/ 0px/.test(ring.outline)) || ring.shadow !== 'none') ? 'PASS' : 'FAIL', JSON.stringify(ring)); }
    else rec('7-PD11-focus-ring', 'NOT TESTED', 'no Open roadmap link in panel');

    // (6) UG04 peek headings, UG09 due picker
    await go(`/projects/${pid}/work?view=list`);
    await page.locator('[role=row][data-task-id]').first().click(); await page.waitForTimeout(2500); await shot('r3b-peek');
    const hs = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^(Description|Sub-tasks|Linked tasks|Comments|Activity|Comments and activity)$/i.test(e.textContent.trim()) && e.getBoundingClientRect().x > 900).map((e) => [e.textContent.trim(), getComputedStyle(e).fontSize, getComputedStyle(e).textTransform]));
    rec('6-UG04-peek-headings-14', hs.length && hs.every((h) => h[1] === '14px' && h[2] === 'none') ? 'PASS' : 'FAIL', JSON.stringify(hs));
    await page.keyboard.press('Escape');
    await go(`/work/${pid}/${tid}`, 2500);
    await page.getByText('Wed 30 Dec').first().click().catch(() => {}); await page.waitForTimeout(1200); await shot('r3b-due-picker');
    const dp = await page.evaluate(() => (document.querySelector('[role=dialog]:not([data-task-id]),[role=listbox],[data-radix-popper-content-wrapper]') || document.body).innerText.replace(/\n+/g, ' | ').slice(0, 300));
    rec('6-UG09-due-picker', /Today/.test(dp) && /Tomorrow/.test(dp) && /Next week/.test(dp) && /No date/.test(dp) ? 'PASS' : 'FAIL', dp);
    await page.keyboard.press('Escape');
    // UL18 doc title at 390
    const d = (await api('POST', `${S}/pages`, { title: P + 'doc with a title long enough to need two lines at 390 px width' })).j; const did = d.id ?? d.page?.id; if (did) clean.push('page:' + did);
    await page.setViewportSize({ width: 390, height: 844 }); await go('/docs/' + did, 2500);
    const dt = await page.evaluate(() => { const el = [...document.querySelectorAll('h1,textarea,input,[contenteditable],[data-title]')].filter((e) => /PW test 2026-12-28/.test(e.value || e.textContent)).map((e) => [e.tagName, getComputedStyle(e).fontSize, Math.round(e.getBoundingClientRect().height)]); return el; });
    await shot('r3b-doc-390'); rec('5-UL18-doc-title-390', dt.length && dt.some((x) => x[1] === '24px') ? 'PASS' : 'FAIL', JSON.stringify(dt));
    // N5-09 inbox rows with proposal open (1440), rows measured by text
    await page.setViewportSize({ width: 1440, height: 900 });
    await go('/inbox'); await page.getByText(/^Name 3 speakers/).first().click().catch(() => {}); await page.waitForTimeout(2500); await shot('r3b-inbox-panel');
    const rows = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^(Name 3 speakers|Time to check in)/.test(e.textContent.trim())).slice(0, 8).map((e) => { const r = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return [Math.round(r.height), Math.round(r.height / lh)]; }));
    rec('6-N5-09-inbox-one-line', rows.length && rows.every((r) => r[1] <= 1) ? 'PASS' : 'FAIL', 'text [height, lines] ' + JSON.stringify(rows));
    await page.keyboard.press('Escape');
    // (8) rail name, decisions line on the project decisions tab
    await go('/');
    const names = await page.getByRole('link', { name: /^My tasks/ }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()));
    rec('8-rail-my-tasks-name', names.some((x) => /^My tasks, \d+ open$/.test(x)) ? 'PASS' : 'FAIL', JSON.stringify(names));
    const lbl = await page.evaluate(() => [...document.querySelectorAll('a[href*="tasks"]')].map((a) => [a.getAttribute('aria-label'), a.getAttribute('title')]));
    rec('8-rail-attrs', 'INFO', JSON.stringify(lbl.slice(0, 4)));
    const seedProj = (await api('GET', `${S}/projects?limit=100`)).j.items.find((p) => /Meridian|Hotel PMS/.test(p.name));
    if (seedProj) { await go(`/projects/${seedProj.id}/decisions`, 2500); await shot('r3b-decisions-project'); const nf = await page.evaluate(() => (document.body.innerText.match(/[^\n]*(Newest first|newest, from)[^\n]*/) || [null])[0]); rec('8-decisions-newest-first', /Newest first, 3 shown\./.test(nf || '') ? 'PASS' : (nf ? 'FAIL' : 'NOT TESTED'), JSON.stringify(nf) + ' on ' + seedProj.name); }
  } finally {
    await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
    const del = [];
    for (const p of clean.filter((x) => x && !String(x).startsWith('page:'))) { const l = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${p}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `/api/v1/workspaces/${ws}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `/ai/workspaces/${ws}/projects/${p}/archive`, {})).s); }
    for (const d of clean.filter((x) => String(x).startsWith('page:'))) del.push((await api('DELETE', `/api/v1/workspaces/${ws}/pages/${d.slice(5)}`)).s);
    console.log('R3BCLEAN', JSON.stringify(del));
  }
});
