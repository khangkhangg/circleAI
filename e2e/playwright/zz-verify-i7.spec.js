// Verify build c1ec9f7 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-c1ec9f7
// Own data is named "PW test 2026-12-28 i7 ..." and archived at the end.
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify2');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 i7 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 400)]); console.log('I7', id, r, String(note).slice(0, 400)); };

test('verify i7', async ({ page }) => {
  test.setTimeout(1_800_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { if (!/^(9|10)/.test(n)) return; try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const waitText = async (re, max = 240) => { const t0 = Date.now(); for (let i = 0; i < max * 4; i++) { if (re.test(await page.evaluate(() => document.body.innerText))) return (Date.now() - t0) / 1000; await page.waitForTimeout(250); } return null; };
  const cleanP = [], cleanO = [];
  try {
    await page.goto(BASE + '/', { timeout: 120000 });
    if (/login/.test(page.url())) await signInAs(page, 'owner');
    await page.goto(BASE + '/', { timeout: 120000 });
    const ws = (await api('GET', '/api/v1/workspaces')).j; const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`;
    const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
    const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + n, key: 'VC' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' }); const id = r.j?.project?.id ?? r.j?.id; if (id) cleanP.push(id); else console.log('I7 mk failed', r.s, r.t, JSON.stringify({ n, AI })); return id; };

    // sha and bundle
    await go('/settings', 1500);
    rec('0-deploy', 'INFO', await page.evaluate(() => (document.body.innerText.match(/[0-9a-f]{7}/g) || []).join(',') + ' | ' + [...document.scripts].map((s) => s.src).filter((s) => /index-/.test(s)).join(',')));
    await shot('00-settings');

    // (1) N10-04 points
    const pid = await mk('points');
    const stR = await api('GET', `${S}/projects/${pid}/statuses`); console.log('I7 statuses', pid, stR.s, stR.t.slice(0, 120)); const sts = stR.j.items;
    const prog = sts.find((x) => /In Progress/i.test(x.name)) || sts[1];
    const mkTask = async (pid, title, o = {}) => { const r = await api('POST', `${S}/tasks`, { project_id: pid, title: P + title, ...o }); console.log('I7 mkTask', r.s, r.t.slice(0, 100)); return r.j?.id ?? r.j?.task?.id; };
    const tP = await mkTask(pid, 'points task', { assignee_ids: [meId], estimate: 1, due_at: '2026-12-24T00:00:00Z', status_id: prog.id });
    const labels = () => page.locator('button').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((l) => /Maya\s+\d+\/10/.test(l)));
    const pointsRun = async (tag, pick) => {
      await go(`/projects/${pid}/work?view=board&group=owner`, 2500);
      const before = await labels();
      await page.getByText(P + 'points task', { exact: true }).first().click();
      await page.waitForTimeout(1500);
      const pbtn = page.getByText(/^\d+ pts?$/).last();
      if (!(await pbtn.count())) { rec('1-N10-04-' + tag, 'NOT TESTED', 'no points button'); return; }
      await pbtn.click(); await page.waitForTimeout(400);
      const opt = page.locator('[role=option],[role^=menuitem]').filter({ hasText: new RegExp('^' + pick) }).first();
      const t0 = Date.now(); let changed = null;
      await opt.click();
      for (let i = 0; i < 120; i++) { const l = await labels(); if (JSON.stringify(l) !== JSON.stringify(before)) { changed = Date.now() - t0; break; } await page.waitForTimeout(250); }
      await shot('01-points-' + tag);
      rec('1-N10-04-' + tag, changed !== null && changed < 3000 ? 'PASS' : 'FAIL', `strip changed after ${changed} ms; before ${JSON.stringify(before)}`);
    };
    await step('1-N10-04-a', () => pointsRun('a-fresh', 8));
    await step('1-N10-04-b', () => pointsRun('b-second', 3));
    
    await step('1-N10-04-c', () => pointsRun('c-after-idle', 5));

    // (3) project panel on a NEW project: Milestones row
    await step('3', async () => {
      const np = await mk('panel new');
      const t0 = Date.now();
      await page.goto(`${BASE}/projects?project=${np}`, { timeout: 120000 });
      const s = await waitText(/Milestones/, 150);
      await shot('03-new-project-panel');
      rec('3-milestones-row', s !== null && s < 5 ? 'PASS' : 'FAIL', `Milestones row after ${s} s (was 26 s)`);
    });

    // (4) + (5) panel and objectives at 390
    const obj = (await api('POST', `${AI}/objectives`, { period: '2026-Q4', name: P + 'objective with a rather long name to test wrapping', visible: 'everyone' })).j;
    cleanO.push(obj.id);
    for (const [n, t] of [['Partly met long key result name that must wrap not clip', 10], ['Second KR', 5]]) await api('POST', `${AI}/objectives/${obj.id}/key-results`, { name: P + n, unit: 'number', how: 'typed', start: 0, target: t });
    await step('4', async () => {
      const p2 = await mk('panel kr');
      await page.setViewportSize({ width: 390, height: 900 });
      await page.evaluate(() => localStorage.setItem('circleai.portfolio-layout', 'list')).catch(() => {});
      await page.goto(`${BASE}/projects?project=${p2}`, { timeout: 120000 });
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.getByText('Add an objective').first().waitFor({ state: 'visible', timeout: 120000 });
      await page.waitForTimeout(800);
      await page.getByText('Add an objective').first().click(); await page.waitForTimeout(500);
      await page.locator('[role=option]').filter({ hasText: 'objective with a rather long name' }).first().click();
      await page.getByRole('heading', { name: 'Key results' }).first().waitFor({ timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(2000); await shot('04-panel-picked-390');
      const geo = await page.evaluate(() => { const h = [...document.querySelectorAll('h3')].find((e) => /Key results/.test(e.textContent)); const panel = (h && h.closest('aside,[role=dialog],section')) || document.body; const pr = panel.getBoundingClientRect(); const bad = [...panel.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > pr.right + 1) && getComputedStyle(e).position !== 'fixed'; }); return { pw: Math.round(pr.width), sw: panel.scrollWidth, cw: panel.clientWidth, bad: bad.slice(0, 5).map((e) => e.tagName + ':' + (e.textContent || '').slice(0, 30)), hasKR: !!h }; });
      rec('4-kr-rows-390', geo.hasKR && !geo.bad.length && geo.sw <= geo.cw + 1 ? 'PASS' : 'FAIL', JSON.stringify(geo));
      await page.setViewportSize({ width: 1440, height: 900 });
    });
    await step('5', async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      await go('/objectives', 2500);
      const ob = await page.evaluate(() => [...document.querySelectorAll('[data-objective] h2,[data-objective] h3,[data-objective] header')].slice(0, 4).map((e) => { const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height / lh)]; }));
      await shot('05-objectives-390');
      rec('5-S3-01', ob.length && ob.every((o) => o[1] >= 120 && o[2] <= 2) ? 'PASS' : ob.length ? 'FAIL' : 'NOT TESTED', 'name [text,width px,lines] ' + JSON.stringify(ob));
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    // (8) objectives Actual column and selected band at 1440
    await step('8', async () => {
      await go('/objectives', 2500);
      const row = page.locator('[data-result]').first();
      await row.waitFor({ timeout: 60000 });
      const meas = () => page.evaluate(() => { const rows = [...document.querySelectorAll('[data-result],[data-objective]')]; const out = {}; document.querySelectorAll('[data-col]').forEach((e) => { if (!e.checkVisibility() || !e.getBoundingClientRect().width) return; const k = e.dataset.col; (out[k] ??= []).push(Math.round(e.getBoundingClientRect().right)); }); const spread = {}; for (const k in out) spread[k] = [Math.min(...out[k]), Math.max(...out[k]), out[k].length]; return { spread, rowRights: rows.slice(0, 10).map((r) => Math.round(r.getBoundingClientRect().right)) }; });
      const before = await meas();
      await row.click(); await page.waitForTimeout(1500); await shot('08-objectives-selected');
      const after = await meas();
      const sel = await page.evaluate(() => { const s = document.querySelector('[data-result][aria-selected=true],[data-result][data-selected=true],[data-result][aria-current]'); const rs = [...document.querySelectorAll('[data-result]')].map((r) => Math.round(r.getBoundingClientRect().right)); return { selRight: s ? Math.round(s.getBoundingClientRect().right) : null, rights: rs.slice(0, 8) }; });
      const a = Object.entries(after.spread).filter(([k]) => /actual/i.test(k));
      const txt = await page.evaluate(() => [...document.querySelectorAll('[data-result] [data-col=actual]')].slice(0, 12).map((c) => { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n, r = null; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); const b = g.getBoundingClientRect(); r = [n.textContent.trim().slice(0, 12), Math.round(b.right)]; break; } return r; })); rec('8-actual-text-right-edges', new Set(txt.filter((x) => x && /^[\d.]+$/.test(x[0])).map((x) => x[1])).size <= 1 ? 'PASS' : 'FAIL', JSON.stringify(txt));
      rec('8-actual-aligned', a.length && a.every(([, v]) => v[0] === v[1]) ? 'PASS' : a.length ? 'FAIL' : 'NOT TESTED', 'selected: ' + JSON.stringify(after.spread) + ' | before: ' + JSON.stringify(before.spread));
      rec('8-band-reaches-end', sel.selRight !== null && sel.rights.every((r) => Math.abs(r - sel.selRight) <= 1) ? 'PASS' : 'FAIL', JSON.stringify(sel));
      await page.keyboard.press('Escape');
    });

    // (9) My tasks
    await step('9', async () => {
      const mp = await mk('mytasks'); const mst = (await api('GET', `${S}/projects/${mp}/statuses`)).j.items[0];
      await mkTask(mp, 'mine A', { assignee_ids: [meId], due_at: '2026-12-28T00:00:00Z', status_id: mst.id }); await mkTask(mp, 'mine B', { assignee_ids: [meId], due_at: '2026-12-28T00:00:00Z', status_id: mst.id });
      await page.goto(BASE + '/tasks?view=mine', { waitUntil: 'commit', timeout: 120000 });
      await page.waitForTimeout(250); await shot('09a-mytasks-early');
      const early = await page.evaluate(() => ({ pulse: document.querySelectorAll('[class*=animate-pulse]').length, text: document.body.innerText.slice(0, 120).replace(/\n+/g, ' | ') }));
      await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(2000); await page.getByRole('tab', { name: /^Today/ }).click().catch(() => {}); await page.waitForTimeout(1000); await shot('09b-mytasks-loaded');
      rec('9a-no-grey-band', 'INFO', 'early frame (250 ms) ' + JSON.stringify(early) + ' (judge the picture 09a)');
      const row = page.getByText(P + 'mine A', { exact: true }).first();
      const btns = await row.evaluate((e) => { let r = e; for (let i = 0; i < 6 && r.parentElement; i++) { r = r.parentElement; if (r.querySelectorAll('button').length) break; } return [...r.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30)); });
      rec('9b-one-status-control', 'INFO', 'row buttons ' + JSON.stringify(btns));
      const bb = await row.boundingBox();
      await page.mouse.click(312, bb.y + bb.height / 2 + 10); await page.waitForTimeout(600); await shot('09c-status-menu'); console.log('I7 menu', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[role=menu],[role=listbox],[role=dialog],[data-radix-popper-content-wrapper]')].map((e) => [e.getAttribute('role'), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height), e.innerText.slice(0, 80)]))));
      const done = page.locator('[role=option],[role^=menuitem]').filter({ hasText: /^Done/ }).first();
      if (await done.count()) { await done.click(); await page.waitForTimeout(800); const to = await page.locator('[data-sonner-toast]').allInnerTexts(); await shot('09d-done-toast'); rec('9c-done-undo-toast', to.some((t) => /done/i.test(t) && /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(to)); }
      else rec('9c-done-undo-toast', 'FAIL', 'no Done option after clicking the circle');
    });

    // (6) doc title at 390, (7) rail name
    await step('6', async () => {
      const d = (await api('POST', `${S}/pages`, { title: P + 'doc with a title long enough to need two lines at 390 px width' })).j; const did = d.id ?? d.page?.id; if (did) cleanO.push('page:' + did);
      await page.setViewportSize({ width: 390, height: 844 }); await go('/docs/' + did, 2500);
      const dt = await page.evaluate(() => [...document.querySelectorAll('h1,textarea,input,[contenteditable],[data-title]')].filter((e) => /PW test 2026-12-28/.test(e.value || e.textContent)).map((e) => [e.tagName, getComputedStyle(e).fontSize, Math.round(e.getBoundingClientRect().height)]));
      await shot('06-doc-title-390');
      rec('6-UL18-doc-title-390', dt.some((x) => x[1] === '24px') ? 'PASS' : 'FAIL', JSON.stringify(dt));
      await page.setViewportSize({ width: 1440, height: 900 });
    });
    await step('7', async () => {
      await go('/', 2500);
      const names = await page.getByRole('link', { name: /^My tasks/ }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()));
      rec('7-rail-my-tasks-name', names.some((x) => /^My tasks, \d+ open$/.test(x)) ? 'PASS' : 'FAIL', JSON.stringify(names));
    });

    // (10) PD11 and (11) PD19 on the project panel
    await step('10', async () => {
      const cp = await mk('panel comments');
      await go(`/projects?project=${cp}`, 800); await waitText(/Milestones/, 150); await page.waitForTimeout(800);
      const rm = page.getByRole('link', { name: 'Open roadmap' }).first();
      if (await rm.count()) {
        await rm.scrollIntoViewIfNeeded(); let got = false;
        await rm.focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); got = await rm.evaluate((e) => document.activeElement === e);
        const ring = await rm.evaluate((e) => { const c = getComputedStyle(e); return { focused: document.activeElement === e, outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.replace(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px,? ?/g, '').slice(0, 120) }; });
        await shot('10-roadmap-focus');
        rec('10-PD11-focus-ring', got && ring.focused && ((/solid|auto/.test(ring.outline) && !/ 0px/.test(ring.outline)) || (ring.shadow !== 'none' && ring.shadow !== '')) ? 'PASS' : 'FAIL', JSON.stringify({ got, ...ring }));
      } else rec('10-PD11-focus-ring', 'NOT TESTED', 'no Open roadmap link');
      // PD19
      const ta = page.locator('textarea[aria-label="Comment"]').last();
      if (await ta.count()) {
        await ta.fill(P + 'first'); await page.keyboard.press('Control+Enter'); await page.waitForTimeout(2500);
        await page.getByText(P + 'first').first().hover();
        await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(600);
        await page.getByRole('menuitem', { name: 'Edit' }).click().catch(() => {}); await page.waitForTimeout(800); await shot('11-comment-editing');
        const ed = page.getByText('Enter to save, Esc to cancel').locator('xpath=preceding::textarea[1]'); let enterWorked = false, editedOk = false;
        if (await ed.count()) { await ed.fill(P + 'edited'); await page.keyboard.press('Enter'); await page.waitForTimeout(2500); editedOk = (await page.getByText(P + 'edited').count()) > 0; enterWorked = editedOk; }
        await shot('11-comment-edited');
        await page.getByText(P + 'edited').first().hover().catch(() => {});
        await page.getByRole('button', { name: 'Comment actions' }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(500);
        await page.getByRole('menuitem', { name: 'Delete' }).click().catch(() => {}); await page.waitForTimeout(7000); await shot('11-comment-deleted');
        const gone = (await page.getByText(P + 'edited').count()) === 0;
        rec('11-PD19-comment-edit-delete', enterWorked && gone ? 'PASS' : 'FAIL', `edit box ${await ed.count()} edited ${editedOk} gone ${gone}`);
      } else rec('11-PD19-comment-edit-delete', 'NOT TESTED', 'no comment box');
    });
  } finally {
    await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
    const del = [];
    const w2 = (await api('GET', '/api/v1/workspaces')).j; const wid = (w2.items ?? w2).find((x) => x.name === 'Harbor & Finch')?.id;
    if (wid) {
      const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
      for (const p of cleanP) { const l = (await api('GET', `${S}/tasks?project_id=${p}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `${AI}/projects/${p}/archive`, {})).s); }
      for (const o of cleanO) del.push(String(o).startsWith('page:') ? (await api('DELETE', `${S}/pages/${o.slice(5)}`)).s : (await api('DELETE', `${AI}/objectives/${o}`)).s);
    }
    console.log('I7CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(res, null, 1));
  }
});
