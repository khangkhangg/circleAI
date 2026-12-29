// Verify round 3 + neo fixes on the Pi (build 0b875c6). Run: sh e2e/playwright/run.sh owner zz-verify-r3
// Own data is named "PW test 2026-12-28 r3 ..." and removed at the end.
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 vfy3 ';
const res = [];
const rec = (id, r, note) => { res.push({ id, r, note: String(note).slice(0, 500) }); console.log('R3', id, r, String(note).slice(0, 400)); };

test('verify r3', async ({ page, browser }) => {
  test.setTimeout(1_800_000); page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 200) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const clean = { projects: [], pages: [] };
  let ws = null;
  try {
    await page.goto(BASE + '/', { timeout: 120000 });
    if (/login/.test(page.url())) await signInAs(page, 'owner');
    await page.goto(BASE + '/', { timeout: 120000 });
    const wl = (await api('GET', '/api/v1/workspaces')).j;
    ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`;
    const members = (await api('GET', `${S}/members`)).j.items;
    const meld = (await api('GET', '/api/v1/auth/me')).j; const meId = meld.id ?? meld.user?.id;

    // project with tasks
    const pr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + 'main', key: 'VR' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' });
    console.log('R3 create', pr.s, pr.t); const pid = pr.j.project?.id ?? pr.j.id; clean.projects.push(pid);
    const sts = (await api('GET', `${S}/projects/${pid}/statuses`)).j.items; const todo = sts[0];
    const mt = async (title, o = {}) => (await api('POST', `${S}/tasks`, { project_id: pid, status_id: todo.id, title: P + title, ...o })).j;
    const t1 = await mt('A task with a rather long title that will need to wrap on a phone screen for sure', { assignee_ids: [meId], due_at: '2026-12-30T00:00:00Z' });
    await mt('second task', { assignee_ids: [meId] });
    const tid = t1.id ?? t1.task?.id;
    rec('setup', tid ? 'PASS' : 'FAIL', 'project ' + pid + ' task ' + tid);

    // (3) Insights first load
    for (const run of [1, 2]) {
      const t0 = Date.now(); await page.goto(BASE + '/insights', { timeout: 120000 });
      let done = null;
      for (let i = 0; i < 480; i++) { const st = await page.evaluate(() => ({ busy: !!document.querySelector('[role=status][aria-busy=true]'), h1: !!document.querySelector('h1'), empty: /Nothing needs you today/.test(document.body.innerText), sec: !!document.querySelector('section[aria-label]') })); if (!st.busy && (st.h1 || st.empty || st.sec)) { done = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(250); }
      await shot('r3-insights-load' + run);
      rec('3-insights-load-' + run, done !== null && done < 15 ? 'PASS' : 'FAIL', `content after ${done} s (was over 60 s)`);
    }
    const linkBtn = page.getByRole('button', { name: /^Link (objective|project)/ }).first();
    if (await linkBtn.count()) {
      await linkBtn.click(); await page.waitForTimeout(1500); await shot('r3-insights-link');
      const opt = page.locator('[role=option]').first();
      if (await opt.count()) { await opt.click(); await page.waitForTimeout(2000); const toasts = await page.locator('[data-sonner-toast]').allInnerTexts(); await shot('r3-insights-link-saved'); rec('3-insights-link-saves', toasts.some((x) => /error|fail|wrong/i.test(x)) ? 'FAIL' : 'PASS', JSON.stringify(toasts)); }
      else rec('3-insights-link-saves', 'NOT TESTED', 'picker had no options');
    } else rec('3-insights-link-saves', 'NOT TESTED', 'no Link row on the Insights page for this workspace');

    // (4) Projects page loads
    for (const run of [1, 2]) {
      const t0 = Date.now(); await page.goto(BASE + '/projects', { timeout: 120000 });
      let done = null;
      for (let i = 0; i < 480; i++) { if (await page.locator('[data-project-row]').count()) { done = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(250); }
      await shot('r3-projects-load' + run);
      rec('4-projects-load-' + run, done !== null && done < 10 ? 'PASS' : 'FAIL', `rows after ${done} s`);
    }

    // (5) N4-16 reload keeps key result panel
    await go('/objectives');
    const kr = page.locator('[data-result]').first();
    if (await kr.count()) {
      await kr.click().catch(() => {}); await page.waitForTimeout(1500); const u1 = page.url();
      const dlg = () => page.evaluate(() => { const d = document.querySelector('[role=dialog],aside,[data-panel]'); return d ? d.innerText.slice(0, 80) : null; });
      const before = await dlg(); await page.reload(); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(3000);
      const after = await dlg(); await shot('r3-n4-16-reload');
      rec('5-N4-16', /[?&](result|objective)=/.test(u1) && after ? 'PASS' : 'FAIL', `url ${u1} panel before ${before} after reload ${after}`);
    } else rec('5-N4-16', 'NOT TESTED', 'no key result row on /objectives');
    // S3-01 at 390
    await page.setViewportSize({ width: 390, height: 844 }); await go('/objectives');
    const ob = await page.evaluate(() => [...document.querySelectorAll('[data-objective] h2,[data-objective] h3,[data-objective] header')].slice(0, 4).map((e) => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height), e.scrollWidth > e.clientWidth + 1]));
    await shot('r3-s3-01-objectives-390');
    rec('5-S3-01', ob.length && ob.every((o) => o[1] >= 120 && !o[3]) ? 'PASS' : (ob.length ? 'FAIL' : 'NOT TESTED'), JSON.stringify(ob));
    // item page at 390: UG12 breadcrumb, UG19, S3-02 board card, UL18
    await go(`/work/${pid}/${tid}`, 2500); await shot('r3-item-390');
    const it = await page.evaluate(() => { const nav = document.querySelector('nav[aria-label*=read],nav'); const bc = nav ? { txt: nav.innerText.replace(/\n+/g, ' | ').slice(0, 120), h: Math.round(nav.getBoundingClientRect().height), cut: nav.scrollWidth > nav.clientWidth + 1 } : null; const lab = [...document.querySelectorAll('button')].find((b) => /Labels/.test(b.getAttribute('aria-label') || '')); return { bc, lab: lab ? lab.innerText.trim() : null, sw: document.documentElement.scrollWidth, skel: !!document.querySelector('[class*=animate-pulse]') }; });
    rec('5-UG12-breadcrumb-390', it.bc && !it.bc.cut ? 'PASS' : 'FAIL', JSON.stringify(it.bc));
    rec('5-UG19-no-labels', it.lab === 'No labels' ? 'PASS' : 'FAIL', JSON.stringify(it));
    await go(`/projects/${pid}/work?view=board`, 2500); await shot('r3-board-390');
    const card = await page.getByText(P + 'A task with', { exact: false }).first().evaluate((e) => { const r = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || 18; return { w: Math.round(r.width), h: Math.round(r.height), lines: Math.round(r.height / lh), fs: getComputedStyle(e).fontSize }; }).catch((e) => String(e).slice(0, 80));
    rec('5-S3-02-card-title-390', card && card.w >= 150 ? 'PASS' : 'FAIL', JSON.stringify(card));
    await page.setViewportSize({ width: 1440, height: 900 });
    // N12-05 Who after view switcher at 1440
    await go(`/projects/${pid}/work?view=list`);
    const xs = await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const x = (re) => { const b = bs.find((b) => re.test((b.getAttribute('aria-label') || '') + ' ' + b.textContent) && b.getBoundingClientRect().width > 0); return b ? Math.round(b.getBoundingClientRect().x) : null; }; return { board: x(/^\s*Board/), list: x(/^\s*List/), timeline: x(/^\s*Timeline/), who: x(/Who/) }; });
    await shot('r3-n12-05-who');
    rec('5-N12-05', xs.who !== null && xs.timeline !== null && xs.who > xs.timeline ? 'PASS' : 'FAIL', JSON.stringify(xs));
    // UL18 doc 390 + S3-03 docs tree header 390
    const wsPages = (await api('POST', `${S}/pages`, { title: P + 'doc with a title long enough to need two lines at 390 px width' })).j; const did = wsPages.id ?? wsPages.page?.id; if (did) clean.pages.push(did);
    await page.setViewportSize({ width: 390, height: 844 });
    await go('/docs/' + did, 2500); await shot('r3-doc-390');
    rec('5-UL18-doc-title-390', 'INFO', JSON.stringify(await page.evaluate(() => { const t = document.querySelector('h1,textarea,[data-title]'); const c = t && getComputedStyle(t); return t && [t.tagName, c.fontSize, Math.round(t.getBoundingClientRect().height)]; })));
    const dt = await page.evaluate(() => { const t = document.querySelector('h1,textarea,[data-title]'); return t ? parseFloat(getComputedStyle(t).fontSize) : null; });
    rec('5-UL18', dt === 24 ? 'PASS' : 'FAIL', 'title px ' + dt);
    await go('/docs'); await shot('r3-docs-390');
    const dh = await page.evaluate(() => [...document.querySelectorAll('h1,h2,[class*=teamspace]')].slice(0, 4).map((e) => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().width), e.scrollWidth > e.clientWidth + 1]));
    rec('5-S3-03-docs-tree-header-390', dh.length && dh.every((d) => d[1] >= 60 && !d[2]) ? 'PASS' : 'FAIL', JSON.stringify(dh));
    // S3-13 My tasks loading
    const seen = [];
    await page.goto(BASE + '/tasks?view=mine', { waitUntil: 'commit', timeout: 120000 });
    for (let i = 0; i < 40; i++) { seen.push(await page.evaluate(() => ({ h1: !!document.querySelector('h1'), skel: document.querySelectorAll('[class*=animate-pulse]').length, loading: /Loading tasks/.test(document.body.innerText) })).catch(() => null)); await page.waitForTimeout(150); }
    const sk = seen.filter((s) => s && s.skel > 0 && s.h1); const ld = seen.filter((s) => s && s.loading);
    rec('5-S3-13', sk.length && !ld.length ? 'PASS' : (sk.length ? 'FAIL' : 'NOT TESTED'), `frames with skeleton+h1 ${sk.length}, with "Loading tasks" text ${ld.length}, of ${seen.length}`);
    await page.setViewportSize({ width: 1440, height: 900 });

    // (6) notes N5-12 / N5-09, inbox
    await go('/notes');
    const nrow = page.locator('a[href^="/notes/"]').first();
    if (await nrow.count()) {
      await nrow.click(); await page.waitForTimeout(2500); await shot('r3-note-1440');
      const fs2 = await page.evaluate(() => { const h = document.querySelector('h1,textarea,[data-title]'); const secs = [...document.querySelectorAll('h2,h3')].slice(0, 4).map((e) => [e.textContent.trim().slice(0, 20), getComputedStyle(e).fontSize]); return { title: h ? getComputedStyle(h).fontSize : null, secs }; });
      rec('6-N5-12-note-title-16', fs2.title === '16px' ? 'PASS' : 'FAIL', JSON.stringify(fs2));
    } else rec('6-N5-12-note-title-16', 'NOT TESTED', 'no notes');
    await go('/inbox'); await shot('r3-inbox');
    const irow = page.locator('a[href^="/inbox/"]').first();
    if (await irow.count()) {
      await irow.click(); await page.waitForTimeout(2500); await shot('r3-inbox-panel');
      const rh = await page.evaluate(() => [...document.querySelectorAll('a[href^="/inbox/"]')].slice(0, 8).map((a) => Math.round(a.getBoundingClientRect().height)));
      rec('6-N5-09-inbox-one-line', rh.length && rh.every((h) => h <= 48) ? 'PASS' : 'FAIL', 'row heights ' + JSON.stringify(rh));
    } else rec('6-N5-09-inbox-one-line', 'NOT TESTED', 'inbox has no rows');
    // UG04 peek headings, UG06, UG09
    await go(`/projects/${pid}/work?view=list`);
    await page.locator('[role=row][data-task-id]').first().click(); await page.waitForTimeout(2000); await shot('r3-peek');
    const hs = await page.evaluate(() => { const d = document.querySelector('[role=dialog],aside'); return d ? [...d.querySelectorAll('h2,h3,h4')].map((e) => [e.textContent.trim().slice(0, 20), getComputedStyle(e).fontSize]) : null; });
    rec('6-UG04-peek-headings-14', hs && hs.length && hs.filter((h) => !/^[A-Z]/.test(h[0]) || h[0].length > 3).every((h) => h[1] === '14px') ? 'PASS' : 'FAIL', JSON.stringify(hs));
    await page.keyboard.press('Escape');
    await go(`/work/${pid}/${tid}`, 2500);
    const st = await page.evaluate(() => { const rows = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Start$/.test(e.textContent.trim())); const r = rows[0]; const row = r && r.parentElement.parentElement; return row ? row.innerText.replace(/\n+/g, ' | ') : null; });
    rec('6-UG06-start-hint', st && /Shift/.test(st) ? 'PASS' : 'FAIL', JSON.stringify(st));
    const due = page.getByText('Due', { exact: true }).first();
    await due.click().catch(() => {}); await page.waitForTimeout(1000); await shot('r3-due-picker');
    const dpt = await page.evaluate(() => (document.querySelector('[role=dialog],[role=listbox],[data-radix-popper-content-wrapper]') || document.body).innerText.replace(/\n+/g, ' | ').slice(0, 300));
    rec('6-UG09-due-picker', /Today/.test(dpt) && /Tomorrow/.test(dpt) && /Next week/.test(dpt) && /No date/.test(dpt) ? 'PASS' : 'FAIL', dpt);
    await page.keyboard.press('Escape');

    // (7) project panel: comment edit/delete, No one yet, focus ring
    const pe = (await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + 'empty', key: 'VS' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' })).j; const pid2 = pe.project?.id ?? pe.id; clean.projects.push(pid2);
    await go(`/projects?project=${pid2}`, 3000); await shot('r3-panel');
    const body = await page.evaluate(() => document.body.innerText);
    rec('7-PD09-no-one-yet', /No one yet/.test(body) ? 'PASS' : 'FAIL', /No one yet/.test(body) ? 'shown' : 'text missing');
    const ta = page.getByLabel('Comment').last();
    if (await ta.count()) {
      await ta.fill(P + 'first comment'); await ta.press('Control+Enter'); await page.waitForTimeout(2000);
      await page.getByText(P + 'first comment').first().hover();
      await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(600); await shot('r3-comment-menu');
      const items = await page.getByRole('menuitem').allInnerTexts();
      await page.getByRole('menuitem', { name: 'Edit' }).click().catch(() => {}); await page.waitForTimeout(600);
      const ed = page.getByLabel('Edit comment').first();
      if (await ed.count()) { await ed.fill(P + 'edited comment'); await ed.press('Enter'); await page.waitForTimeout(2000); }
      const edited = await page.getByText(P + 'edited comment').count();
      await page.getByText(P + 'edited comment').first().hover().catch(() => {});
      await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(500);
      await page.getByRole('menuitem', { name: 'Delete' }).click().catch(() => {}); await page.waitForTimeout(6000); await shot('r3-comment-deleted');
      const gone = await page.getByText(P + 'edited comment').count();
      rec('7-PD19-comment-edit-delete', items.some((x) => /Edit/.test(x)) && items.some((x) => /Delete/.test(x)) && edited && !gone ? 'PASS' : 'FAIL', `menu ${JSON.stringify(items)} edited ${edited} remaining after delete ${gone}`);
    } else rec('7-PD19-comment-edit-delete', 'NOT TESTED', 'no comment box in panel');
    const rm = page.getByRole('link', { name: 'Open roadmap' }).first();
    if (await rm.count()) { await rm.focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await page.waitForTimeout(300); const ring = await rm.evaluate((e) => { const c = getComputedStyle(e); return { focused: document.activeElement === e, outline: c.outlineStyle + ' ' + c.outlineWidth, shadow: c.boxShadow.slice(0, 60) }; }); await shot('r3-roadmap-focus'); rec('7-PD11-focus-ring', ring.focused && (/solid|auto/.test(ring.outline) || ring.shadow !== 'none') ? 'PASS' : 'FAIL', JSON.stringify(ring)); }
    else rec('7-PD11-focus-ring', 'NOT TESTED', 'no Open roadmap link');

    // (8) rail and decisions
    await go('/');
    const rail = await page.locator('a[href="/tasks?view=mine"],a[href^="/tasks"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 4));
    rec('8-rail-my-tasks-name', rail.some((x) => /^My tasks, \d+ open$/.test(x)) ? 'PASS' : 'FAIL', JSON.stringify(rail));
    await go('/decisions'); await shot('r3-decisions');
    const nf = await page.evaluate(() => (document.body.innerText.match(/Newest first[^\n]*/) || [null])[0]);
    rec('8-decisions-newest-first', /^Newest first, \d+ shown\.$/.test(nf || '') ? 'PASS' : (nf ? 'FAIL' : 'NOT TESTED'), JSON.stringify(nf));
  } finally {
    await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
    const del = [];
    for (const p of clean.projects.filter(Boolean)) { const l = (await api('GET', `/api/v1/workspaces/${ws}/tasks?project_id=${p}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `/api/v1/workspaces/${ws}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `/ai/workspaces/${ws}/projects/${p}/archive`, {})).s); }
    for (const d of clean.pages.filter(Boolean)) del.push((await api('DELETE', `/api/v1/workspaces/${ws}/pages/${d}`)).s);
    console.log('R3CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'r3-results.json'), JSON.stringify(res, null, 1));
  }
});
