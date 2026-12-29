// Verify build ee0cf23 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-ee0cf23
// Own data is named "PW test 2026-12-27 vfy ..." and removed at the end.
const fs = require('fs'), path = require('path');
const { test, expect, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-verify');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-27 vfy ';
const res = [];
const rec = (id, r, note) => { res.push({ id, r, note: String(note).slice(0, 600) }); console.log('VFY', id, r, String(note).slice(0, 300)); };

test('verify ee0cf23', async ({ page, browser }) => {
  test.setTimeout(1_500_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (pg, n) => pg.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const mk = (pg) => async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await pg.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch (e) { await pg.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const api = mk(page);
  const wl = (await api('GET', '/api/v1/workspaces')).j; const ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch').id;
  const S = `/api/v1/workspaces/${ws}`, AI = `/ai/workspaces/${ws}`;
  const members = (await api('GET', `${S}/members`)).j.items;
  const me = (await api('GET', '/api/v1/auth/me')).j;
  const meId = me.id ?? me.user?.id;
  const nm = (m) => m.display_name ?? m.user?.display_name ?? m.name;
  const other = members.find((m) => m.user_id !== meId);
  const mem1 = members.find((m) => (m.email || m.user?.email) === 'circleai.member1@example.test');
  const cleanup = { projects: [], objs: [] };
  try {
    // private project: invited, no guests
    const pr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + 'private', key: 'VF' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'invited', guests: false, ai: 'off' });
    const pid = pr.j?.id ?? pr.j?.project?.id; cleanup.projects.push(pid);
    rec('setup', pid ? 'PASS' : 'FAIL', 'project ' + pid + ' status ' + pr.s + ' ' + pr.t);
    const sts = (await api('GET', `${S}/projects/${pid}/statuses`)).j.items;
    const todo = sts[0], prog = sts.find((x) => x.name === 'In Progress') || sts[1];
    const task = async (title, o = {}) => { const r = await api('POST', `${S}/tasks`, { project_id: pid, status_id: todo.id, title: P + title, ...o }); return r.j?.id; };
    const tA = await task('undated mine', { assignee_ids: [meId] });
    const tB = await task('undated mine 2', { assignee_ids: [meId] });
    const tP = await task('points task', { assignee_ids: [meId], estimate: 1, due_at: '2026-12-24T00:00:00Z', status_id: prog.id });
    const tD = await task('drag me', { assignee_ids: [meId], due_at: '2026-12-30T00:00:00Z', status_id: prog.id });
    const go = async (pg, q = '') => { await pg.goto(`${BASE}/projects/${pid}/work?view=board${q}`, { timeout: 120000 }); await pg.waitForLoadState('networkidle').catch(() => {}); await pg.waitForTimeout(2500); };

    // (1) Display panel
    await go(page);
    await page.getByRole('button', { name: /^Display/ }).first().click();
    await page.waitForTimeout(600);
    await shot(page, '01-display-open');
    const comp = page.getByRole('button', { name: 'Completed tasks' }).first();
    await comp.click();
    await page.waitForTimeout(500);
    const items = await page.getByRole('menuitem').allInnerTexts();
    await shot(page, '02-completed-menu');
    rec('1a-completed-menu', items.length >= 4 && items.some((t) => /All/.test(t)) ? 'PASS' : 'FAIL', 'menuitems ' + JSON.stringify(items));
    if (items.length) { await page.getByRole('menuitem', { name: /^All/ }).first().click().catch(() => {}); await page.waitForTimeout(1200); }
    rec('1b-completed-picks-all', /done=all/.test(page.url()) ? 'PASS' : 'FAIL', page.url());
    await shot(page, '03-completed-all');
    await go(page);
    const grp = page.getByRole('button', { name: /^Group by/ }).first();
    if (await grp.count()) {
      await grp.click(); await page.waitForTimeout(500);
      const gi = await page.locator('[role^=menuitem]').allInnerTexts();
      await shot(page, '04-groupby-menu');
      rec('1c-groupby-menu', gi.length >= 2 ? 'PASS' : 'FAIL', 'menuitems ' + JSON.stringify(gi));
      const o = page.locator('[role^=menuitem]').filter({ hasText: /Owner/ }).first();
      if (await o.count()) await o.click(); await page.waitForTimeout(1200);
      rec('1d-groupby-picks-owner', /group=owner/.test(page.url()) ? 'PASS' : 'FAIL', page.url());
      await page.keyboard.press('Escape');
      await grp.click().catch(() => {}); await page.waitForTimeout(400);
      const back = page.locator('[role^=menuitem]').filter({ hasNotText: /Owner/ }).first();
      if (await back.count()) await back.click().catch(() => {}); await page.waitForTimeout(1000);
      rec('1e-groupby-picks-other', /group=owner/.test(page.url()) ? 'FAIL' : 'PASS', page.url());
    } else rec('1c-groupby-menu', 'FAIL', 'no Group by button');
    await page.keyboard.press('Escape');

    // (3) not counted
    await go(page, '&group=owner');
    await shot(page, '10-uncounted-board-owner');
    const pill = page.getByText(/\+\d+ not counted/);
    const pn = await pill.count();
    const txt = pn ? await pill.allInnerTexts() : [];
    const title = pn ? await pill.first().getAttribute('title') : null;
    rec('3a-pill-or-lane-hint', pn ? 'PASS' : 'FAIL', `count ${pn} texts ${JSON.stringify(txt)} title ${title}`);
    rec('3b-tooltip-text', title === 'Not counted in the load yet: no date and not started.' ? 'PASS' : 'FAIL', title);
    const who = page.getByRole('button', { name: /^Who/ }).first();
    if (await who.count()) { await who.click(); await page.waitForTimeout(700); await shot(page, '11-who-row'); const wt = await page.locator('[role=dialog],[role=listbox],[data-radix-popper-content-wrapper]').allInnerTexts(); rec('3c-who-row', wt.some((t) => /not counted/.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(wt).slice(0, 300)); await page.keyboard.press('Escape'); }
    else rec('3c-who-row', 'NOT TESTED', 'no Who button');
    await go(page, '&view=list'); await shot(page, '12-uncounted-list');

    // (5) N10-04 points timing
    await go(page);
    const strip = () => page.locator('button[aria-pressed][aria-label*="points"], button[aria-pressed][aria-label*="hours"]').allInnerTexts();
    const stripLabels = async () => page.locator('button[aria-pressed]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || '').filter((l) => /^(Maya|Role)/.test(l) && /points|hours/.test(l)));
    const before = await stripLabels();
    const card = page.getByText(P + 'points task', { exact: true }).first().locator('xpath=ancestor::div[./descendant::button][1]');
    await page.getByText(P + 'points task', { exact: true }).first().click();
    await page.waitForTimeout(1500);
    await shot(page, '20-points-panel');
    const pbtn = page.getByText('1 pt', { exact: true }).last();
    let t0 = 0, changed = null;
    if (await pbtn.count()) {
      await pbtn.click(); await page.waitForTimeout(400);
      t0 = Date.now();
      await page.locator('[role=option],[role^=menuitem]').filter({ hasText: /^8/ }).first().click();
      for (let i = 0; i < 120; i++) { const l = await stripLabels(); if (JSON.stringify(l) !== JSON.stringify(before)) { changed = Date.now() - t0; break; } await page.waitForTimeout(250); }
    }
    await shot(page, '21-points-after'); console.log('VFY pointsmenu', JSON.stringify(await page.locator('[role=option],[role^=menuitem]').allInnerTexts()).slice(0,200));
    const est = (await api('GET', `${S}/tasks/${tP}`)).j?.estimate;
    rec('5-N10-04-points-timing', changed !== null && changed < 3000 ? 'PASS' : (changed === null ? 'FAIL' : 'FAIL'), `strip changed after ${changed} ms; before ${JSON.stringify(before)}; estimate now ${est}`);
    await page.keyboard.press('Escape');

    // (6) drag caption
    await go(page, '&group=owner');
    const src = page.locator('section[aria-label*="task"] div.group.relative', { hasText: 'drag me' }).first();
    const lanes = page.getByText('Drop a task here').nth(1);
    const sb = await src.boundingBox(), lb = await lanes.boundingBox();
    if (sb && lb) {
      await page.mouse.move(sb.x + 60, sb.y + 20); await page.mouse.down();
      await page.mouse.move(sb.x + 70, sb.y + 5, { steps: 4 }); await page.mouse.move(lb.x + 120, lb.y + 15, { steps: 12 });
      await page.waitForTimeout(700);
      const cap = await page.locator('p[aria-hidden].fixed').allInnerTexts();
      await shot(page, '30-drag-caption');
      rec('6-N11-07-drag-caption', cap.some((c) => /Assign to/.test(c)) ? 'PASS' : 'FAIL', JSON.stringify(cap) + ' other=' + (other ? nm(other) : '?') + ' me=' + nm(me.user ?? me));
      await page.mouse.move(sb.x + 60, sb.y + 20, { steps: 6 }); await page.keyboard.press('Escape'); await page.mouse.up();
    } else rec('6-N11-07-drag-caption', 'NOT TESTED', 'no lane or card box ' + JSON.stringify({ sb, lb }));

    // (2) assign picker on the private project, owner
    await go(page);
    const cardOf = (k) => page.getByText(P + k, { exact: true }).first().locator('xpath=ancestor::div[./descendant::button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]');
    const ob = cardOf('undated mine 2').locator('button[aria-label^="Owner:"], button[aria-label^="No owner"]').first();
    await ob.click(); await page.waitForTimeout(800);
    const opts = await page.locator('[role=option]').allInnerTexts();
    await shot(page, '40-owner-picker-private');
    const outsiders = members.filter((m) => /Member One|Member Two|Guest/.test(nm(m))).map(nm);
    const leaked = outsiders.filter((n) => opts.some((o) => o.includes(n)));
    rec('2a-picker-private-lists', opts.length && !leaked.length ? 'PASS' : 'FAIL', `options ${JSON.stringify(opts)}; ws members ${members.length}; outsiders ${JSON.stringify(outsiders)}; leaked ${JSON.stringify(leaked)}`);
    await page.keyboard.press('Escape');
    // refused assignee: PATCH is not the UI; try the UI with an outsider via API-free route is impossible, so test the toast by picking outsider when picker lists one
    await page.route('**/tasks/*', async (route) => { const rq = route.request(); if (rq.method() === 'PATCH' && /assignee_ids/.test(rq.postData() || '')) await route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ code: 'validation_failed', title: 'Validation failed', status: 422, detail: 'assignee_ids' }) }); else await route.continue(); });
    await go(page);
    await ob.click(); await page.waitForTimeout(600);
    await page.locator('[role=option]').filter({ hasText: 'Role Admin' }).first().click(); await page.waitForTimeout(1500);
    const tt = await page.locator('[data-sonner-toast]').allInnerTexts();
    await shot(page, '43-refused-toast-mocked-422');
    rec('2b-refused-toast', tt.some((t) => /Role Admin can't see this project\. Add them to the project first\./.test(t)) ? 'PASS' : 'FAIL', 'MOCKED 422 on PATCH, so this proves the client message only; toasts ' + JSON.stringify(tt));
    await page.unroute('**/tasks/*');
    // 2c: cheap refusal proof via API (the toast text itself needs the picker to offer an outsider)
    if (outsiders.length) { const out = members.find((m) => /Member One/.test(nm(m))); const r = await api('PATCH', `${S}/tasks/${tA}`, { assignee_ids: [out.user_id], expected_version: (await api('GET', `${S}/tasks/${tA}`)).j.version }); rec('2c-api-refuses-outsider', r.s === 400 || r.s === 422 || r.s === 403 ? 'PASS' : 'FAIL', r.s + ' ' + r.t); }
    else rec('2c-api-refuses-outsider', 'NOT TESTED', 'everyone in the workspace can see the project');

    // member1 flow on a project they can open
    if (mem1) {
      const oc = await browser.newContext({ storageState: { cookies: [], origins: [] }, baseURL: BASE });
      const mp = await oc.newPage();
      try {
        await signInAs(mp, 'member1'); await mp.goto(BASE + '/', { timeout: 120000 });
        const mapi = mk(mp);
        const plist = (await mapi('GET', `${S}/projects?limit=100`)).j?.items || [];
        const open = plist.find((p) => !/^PW test/.test(p.name)) || plist[0];
        rec('2d-member1-projects', plist.length ? 'PASS' : 'NOT TESTED', 'member1 can list ' + plist.length + ' projects; using ' + open?.name);
        if (open) {
          const mst = (await mapi('GET', `${S}/projects/${open.id}/statuses`)).j.items;
          const m1id = mem1.user_id;
          const mt = await mapi('POST', `${S}/tasks`, { project_id: open.id, status_id: mst[0].id, title: P + 'm1 task', assignee_ids: [m1id] });
          rec('2e-member1-creates-task', mt.s < 300 ? 'PASS' : 'FAIL', mt.s + ' ' + mt.t);
          if (mt.j?.id) {
            await mp.goto(`${BASE}/projects/${open.id}/work?view=board`, { timeout: 120000 }); await mp.waitForLoadState('networkidle').catch(() => {}); await mp.waitForTimeout(2500);
            const mc = mp.getByText(P + 'm1 task', { exact: true }).first().locator('xpath=ancestor::div[./descendant::button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]');
            await mc.locator('button[aria-label^="Owner:"], button[aria-label^="No owner"]').first().click(); await mp.waitForTimeout(800);
            const mo = await mp.locator('[role=option]').allInnerTexts();
            await shot(mp, '41-member1-picker');
            const o2 = mo.find((x) => /Role Admin/.test(x));
            let toasts = [];
            if (o2) { await mp.locator('[role=option]').filter({ hasText: 'Role Admin' }).first().click(); await mp.waitForTimeout(1800); toasts = await mp.locator('[data-sonner-toast]').allInnerTexts(); await shot(mp, '42-member1-assign-other'); }
            const ow = (await mapi('GET', `${S}/tasks/${mt.j.id}`)).j?.assignee_ids;
            rec('2f-member1-assign-flow', o2 && !toasts.some((t) => /error|failed|wrong/i.test(t)) ? 'PASS' : (o2 ? 'FAIL' : 'NOT TESTED'), `options ${JSON.stringify(mo)}; picked ${o2}; toasts ${JSON.stringify(toasts)}; owners ${JSON.stringify(ow)}`);
            await mapi('DELETE', `${S}/tasks/${mt.j.id}?expected_version=${mt.j.version}`);
          }
        }
        // private project is 404 for member1 (not a member)
        const pv = await mapi('GET', `${S}/projects/${pid}/statuses`);
        rec('2g-member1-cannot-open-private', pv.s === 404 || pv.s === 403 ? 'PASS' : 'FAIL', 'status ' + pv.s);
      } finally { await oc.close(); }
    }

    // (4) project panel
    const obj = (await api('POST', `${AI}/objectives`, { period: '2026-Q4', name: P + 'objective with a rather long name to test wrapping', visible: 'everyone' })).j;
    cleanup.objs.push(obj?.id);
    for (const [n, tg] of [['Partly met long key result name that must wrap not clip', 10], ['Second KR', 5]]) await api('POST', `${AI}/objectives/${obj.id}/key-results`, { name: P + n, unit: 'number', how: 'typed', start: 0, target: tg });
    const pub = (await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + 'panel', key: 'VP' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' })).j;
    const pid2 = pub?.id ?? pub?.project?.id; cleanup.projects.push(pid2);
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.evaluate(() => localStorage.setItem('circleai.portfolio-layout', 'list')).catch(() => {});
      await page.goto(`${BASE}/projects?project=${pid2}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(4000);
      await page.waitForTimeout(1800);
      await shot(page, `50-panel-open-${w}`);
      await page.getByText('Add an objective').first().waitFor({ state: 'visible', timeout: 120000 }).catch(() => {}); await page.waitForTimeout(800);
      const add = page.getByText('Add an objective').first();
      let t0 = Date.now(), chip = null;
      if (await add.count()) {
        await add.click(); await page.waitForTimeout(500);
        await shot(page, `51-panel-picker-${w}`);
        await page.locator('[role=option]').filter({ hasText: 'objective with a rather long name' }).first().click();
        t0 = Date.now();
        for (let i = 0; i < 60; i++) { if (await page.getByRole('heading', { name: 'Key results' }).count() || await page.getByText('Partly met long key result').count()) { chip = Date.now() - t0; break; } await page.waitForTimeout(250); }
      }
      await page.waitForTimeout(1500);
      await shot(page, `52-panel-picked-${w}`);
      const links = await page.getByRole('link', { name: 'Open objectives' }).count();
      const geo = await page.evaluate(() => {
        const h = [...document.querySelectorAll('h3')].find((e) => /Key results/.test(e.textContent));
        const panel = (h || document.body).closest('aside,[role=dialog],section') || document.body;
        const pr = panel.getBoundingClientRect();
        const bad = [...panel.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > pr.right + 1 && getComputedStyle(e).position !== 'fixed'; }).map((e) => e.tagName + ':' + (e.textContent || '').slice(0, 30));
        return { pr: Math.round(pr.width), sw: panel.scrollWidth, cw: panel.clientWidth, bad: bad.slice(0, 5), hasKR: !!h };
      });
      rec(`4a-chip-at-${w}`, chip !== null && chip < 3000 ? 'PASS' : 'FAIL', `chip after ${chip} ms`);
      rec(`4b-kr-rows-fit-${w}`, geo.hasKR && !geo.bad.length && geo.sw <= geo.cw + 1 ? 'PASS' : 'FAIL', JSON.stringify(geo));
      rec(`4c-one-open-objectives-${w}`, links === 1 ? 'PASS' : 'FAIL', 'links ' + links);
      await page.keyboard.press('Escape');
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  } finally {
    const del = [];
    for (const p of cleanup.projects.filter(Boolean)) { const l = (await api('GET', `${S}/tasks?project_id=${p}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('DELETE', `${S}/projects/${p}`)).s); await api('PATCH', `${AI}/projects/${p}/archive`, {}); }
    for (const o of cleanup.objs.filter(Boolean)) del.push((await api('DELETE', `${AI}/objectives/${o}`)).s);
    console.log('CLEANUP', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(res, null, 1));
  }
});
