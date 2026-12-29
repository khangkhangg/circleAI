// Verify build a61b872 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-a61b872.spec (ONLY=chat|projects|panel|workload|regress). Own data is named "PW test 2026-12-28 v8 ..." and cleaned at the end.
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify8');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 v8 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 400)]); console.log('C1E', id, r, String(note).slice(0, 400)); };

test('verify a61b872', async ({ page }) => {
  test.setTimeout(1_800_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const waitText = async (re, max = 240) => { const t0 = Date.now(); for (let i = 0; i < max * 4; i++) { if (re.test(await page.evaluate(() => document.body.innerText))) return (Date.now() - t0) / 1000; await page.waitForTimeout(250); } return null; };
  const cleanP = [], cleanO = [];
  try {
    await page.goto(BASE + '/', { timeout: 120000 });
    if (/login/.test(page.url())) await signInAs(page, 'owner');
    await page.goto(BASE + '/', { timeout: 120000 });
    const ws = (await api('GET', '/api/v1/workspaces')).j; const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`;
    const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
    const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + n, key: 'VC' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' }); const id = r.j?.project?.id ?? r.j?.id; if (id) cleanP.push(id); else console.log('C1E mk failed', r.s, r.t, JSON.stringify({ n, AI })); return id; };

    // sha and bundle
    await go('/settings', 1500);
    rec('0-deploy', 'INFO', await page.evaluate(() => (document.body.innerText.match(/[0-9a-f]{7}/g) || []).join(',') + ' | ' + [...document.scripts].map((s) => s.src).filter((s) => /index-/.test(s)).join(',')));
    await shot('00-settings');
    const mkTask = async (pid, title, o = {}) => { const r = await api('POST', `${S}/tasks`, { project_id: pid, title: P + title, ...o }); return r.j?.id ?? r.j?.task?.id; };
const only = process.env.ONLY || '';
const on = (k) => !only || only.split(',').includes(k);
const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
if (on('chat')) for (const w of [1440, 1300, 1200, 1100, 1024, 900, 768, 390]) await step('N4-19-' + w, async () => {
  await W(w, w === 390 ? 844 : 900); await go('/chat', 3500);
  const link = page.getByText(/^ux-test-intake-12-17-14-17/).first();
  await link.waitFor({ timeout: 30000 }).catch(() => {}); await link.click({ force: true }).catch(() => {}); await page.waitForTimeout(3000);
  await shot('09-chat-' + w);
  const r = await page.evaluate(() => {
    const h = document.querySelector('[data-slot="conversation-header"]'); if (!h) return null;
    const t = h.querySelector('h1'), s = h.querySelector('form[role=search]'), hr = h.getBoundingClientRect(), tr = t && t.getBoundingClientRect(), sr = s && s.getBoundingClientRect();
    const cut = t && [t, ...t.querySelectorAll('*')].find((e) => e.scrollWidth > e.clientWidth + 1);
    const vw = innerWidth;
    const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const over = [...h.querySelectorAll('*')].filter((e) => vis(e) && e.getBoundingClientRect().right > vw + 0.5).map((e) => e.tagName + ':' + (e.getAttribute('aria-label') || e.textContent.trim().slice(0, 14)) + ':r' + Math.round(e.getBoundingClientRect().right)).slice(0, 8);
    const icon = [...h.querySelectorAll('button')].filter((b) => /search/i.test(b.getAttribute('aria-label') || '') && vis(b)).map((b) => Math.round(b.getBoundingClientRect().width));
    return { title: t ? t.textContent.trim().slice(0, 30) : null, headerW: Math.round(hr.width), titleW: tr && Math.round(tr.width), titleCut: !!cut, titleScroll: cut ? cut.scrollWidth + '/' + cut.clientWidth : (t ? t.scrollWidth + '/' + t.clientWidth : null), searchW: sr ? Math.round(sr.width) : null, searchDisplay: s ? getComputedStyle(s).display : null, searching: s && s.getAttribute('data-searching'), iconBtn: icon, overflowRight: over, docScroll: document.documentElement.scrollWidth + '/' + vw };
  });
  const sw = r && r.searchW;
  rec('N4-19-' + w, !r ? 'NOT TESTED' : (!r.titleCut && (sw > 96 || r.iconBtn.length || !sw) && !r.overflowRight.length ? 'PASS' : 'FAIL'), JSON.stringify(r));
});
if (on('projects')) await step('C1-projects', async () => {
  await W(1440); await page.goto(BASE + '/', { timeout: 120000 });
  for (const run of ['first', 'second']) {
    if (run === 'second') await page.waitForTimeout(10000);
    const t0 = Date.now(); let done = null, txt = '';
    await page.goto(BASE + '/projects', { timeout: 120000, waitUntil: 'commit' });
    for (let i = 0; i < 480; i++) { txt = await page.evaluate(() => (document.body.innerText.match(/Showing \d+ of \d+ projects/) || [''])[0]).catch(() => ''); if (txt) { done = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(250); }
    await page.waitForTimeout(1500); await shot('11-projects-' + run);
    rec('C1-projects-' + run, done == null ? 'FAIL' : 'INFO', 'rows line at ' + done + ' s: ' + txt);
  }
});
if (on('panel')) await step('C2-panel', async () => {
  await W(1440); await page.goto(BASE + '/', { timeout: 120000 }); await page.evaluate(() => localStorage.setItem('circleai-portfolio-layout', 'list')).catch(() => {});
  for (let i = 1; i <= 3; i++) {
    const pid = await mk('ms ' + i); await page.waitForTimeout(10000);
    const t0 = Date.now(); await page.goto(`${BASE}/projects?project=${pid}`, { timeout: 120000, waitUntil: 'commit' });
    const secs = await waitText(/Milestones/, 150); const tm = Date.now() - t0;
    await page.waitForTimeout(1200); await shot('12-panel-ms-' + i);
    const ctx = await page.evaluate(() => { const l = [...document.querySelectorAll('span,div,h2,h3,p')].filter((e) => e.children.length === 0 && e.textContent.trim() === 'Milestones').pop(); return l ? l.parentElement.innerText.replace(/\n+/g, ' | ').slice(0, 120) : null; });
    rec('C2-panel-milestones-run' + i, secs == null ? 'FAIL' : 'INFO', 'Milestones row visible ' + tm / 1000 + ' s after navigation start (poll ' + secs + ' s); row text ' + ctx);
  }
});
if (on('workload')) await step('C3-workload', async () => {
  await W(1440);
  for (const run of ['cold', 'second']) {
    if (run === 'second') { await page.goto(BASE + '/objectives', { timeout: 120000 }); await page.waitForTimeout(10000); }
    const t0 = Date.now(); let done = null, n = 0;
    await page.goto(BASE + '/workload', { timeout: 120000, waitUntil: 'commit' });
    for (let i = 0; i < 480; i++) { n = await page.locator('[data-member]').count().catch(() => 0); if (n) { done = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(250); }
    await page.waitForTimeout(1500); await shot('13-workload-' + run);
    rec('C3-workload-' + run, done == null ? 'FAIL' : 'INFO', 'member rows ' + n + ' at ' + done + ' s');
  }
});
if (on('regress')) {
await W(1440);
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
      rec('8-actual-aligned', a.length && a.every(([, v]) => v[0] === v[1]) ? 'PASS' : a.length ? 'FAIL' : 'NOT TESTED', 'selected: ' + JSON.stringify(after.spread) + ' | before: ' + JSON.stringify(before.spread));
      rec('8-band-reaches-end', sel.selRight !== null && sel.rights.every((r) => Math.abs(r - sel.selRight) <= 1) ? 'PASS' : 'FAIL', JSON.stringify(sel));
      await page.keyboard.press('Escape');
    });

    // (9) My tasks
    await step('9', async () => {
      const mp = await mk('mytasks');
      const sts0 = (await api('GET', `${S}/projects/${mp}/statuses`)).j.items; const sid0 = (sts0.find((x) => /to ?do|backlog|open/i.test(x.name)) || sts0[0]).id; await mkTask(mp, 'mine A', { assignee_ids: [meId], due_at: '2020-01-01T00:00:00Z', status_id: sid0 }); await mkTask(mp, 'mine B', { assignee_ids: [meId], due_at: '2020-01-01T00:00:00Z', status_id: sid0 });
      await page.goto(BASE + '/tasks?view=mine', { waitUntil: 'commit', timeout: 120000 });
      await page.waitForTimeout(250); await shot('09a-mytasks-early');
      const early = await page.evaluate(() => ({ pulse: document.querySelectorAll('[class*=animate-pulse]').length, text: document.body.innerText.slice(0, 120).replace(/\n+/g, ' | ') }));
      await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(2000); await shot('09b-mytasks-loaded');
      rec('9a-no-grey-band', 'INFO', 'early frame (250 ms) ' + JSON.stringify(early) + ' (judge the picture 09a)');
      const row = page.getByText(P + 'mine A', { exact: true }).first();
      const btns = await row.evaluate((e) => { let r = e; for (let i = 0; i < 6 && r.parentElement; i++) { r = r.parentElement; if (r.querySelectorAll('button').length) break; } return [...r.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30)); });
      rec('9b-one-status-control', 'INFO', 'row buttons ' + JSON.stringify(btns));
      const stBtn = page.locator('[role=row]', { hasText: P + 'mine A' }).locator('button[aria-label*="tatus" i]').first();
      if (await stBtn.count()) {
        await stBtn.click(); await page.waitForTimeout(500);
        const done = page.locator('[role=option],[role^=menuitem]').filter({ hasText: /^Done/ }).first();
        if (await done.count()) { await done.click(); await page.waitForTimeout(800); const to = await page.locator('[data-sonner-toast]').allInnerTexts(); await shot('09c-done-toast'); rec('9c-done-undo-toast', to.some((t) => /done/i.test(t) && /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(to)); }
        else rec('9c-done-undo-toast', 'FAIL', 'no Done option in the menu');
      } else rec('9c-done-undo-toast', 'NOT TESTED', 'no button with status in its name; see 9b');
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

  for (const w of [1440, 390]) await step('R4-04-' + w, async () => {
    await W(w, w === 390 ? 844 : 900); await go('/docs', 3000); await shot('01-docs-' + w);
    const r = await page.evaluate(() => {
      const el = [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^Meridian/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0)[0];
      if (!el) return null;
      let chip = el; for (let i = 0; i < 4 && chip.parentElement; i++) { const c = getComputedStyle(chip); if (/rounded|chip|badge/.test(chip.className) || c.borderRadius !== '0px') break; chip = chip.parentElement; }
      const row = el.closest('[data-section],[data-page-id]') || chip.parentElement;
      const named = [...row.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() && !/^Meridian/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0);
      const nm = named.find((e) => e.getBoundingClientRect().top < chip.getBoundingClientRect().bottom) || named[0];
      const cr = chip.getBoundingClientRect(), rr = row.getBoundingClientRect(), nr = nm ? nm.getBoundingClientRect() : null;
      return { text: el.textContent.trim(), full: el.scrollWidth <= el.clientWidth, sw: el.scrollWidth, cw: el.clientWidth, ellipsis: getComputedStyle(el).textOverflow, chipW: Math.round(cr.width), chipH: Math.round(cr.height), chipTop: Math.round(cr.top), rowH: Math.round(rr.height), rowW: Math.round(rr.width), name: nm ? nm.textContent.trim().slice(0, 24) : null, nameBottom: nr ? Math.round(nr.bottom) : null, wrapsUnder: nr ? cr.top >= nr.bottom - 1 : null, chipTruncOverflow: chip.scrollWidth > chip.clientWidth };
    });
    rec('R4-04-' + w, !r ? 'NOT TESTED' : (r.full && !r.chipTruncOverflow && (w === 1440 || r.wrapsUnder) ? 'PASS' : 'FAIL'), JSON.stringify(r));
  });
}
  } finally {
    await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
    const del = [];
    const w2 = (await api('GET', '/api/v1/workspaces')).j; const wid = (w2.items ?? w2).find((x) => x.name === 'Harbor & Finch')?.id;
    if (wid) {
      const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
      for (const p of cleanP) { const l = (await api('GET', `${S}/tasks?project_id=${p}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `${AI}/projects/${p}/archive`, {})).s); }
      for (const o of cleanO) del.push(String(o).startsWith('page:') ? (await api('DELETE', `${S}/pages/${o.slice(5)}`)).s : (await api('DELETE', `${AI}/objectives/${o}`)).s);
    }
    console.log('C1ECLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(res, null, 1));
  }
});
