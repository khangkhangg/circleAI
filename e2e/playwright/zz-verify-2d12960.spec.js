// Verify build 2d12960 on the Pi, part A. Run: sh e2e/playwright/run.sh owner zz-verify-2d12960
// Own data is named "PW test 2026-12-28 2d1 ..." and archived at the end.
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify3');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 2d1 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 500)]); console.log('V3', id, r, String(note).slice(0, 500)); };

test('verify 2d12960 A', async ({ page }) => {
  test.setTimeout(1_800_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const waitText = async (re, max = 240) => { const t0 = Date.now(); for (let i = 0; i < max * 4; i++) { if (re.test(await page.evaluate(() => document.body.innerText))) return (Date.now() - t0) / 1000; await page.waitForTimeout(250); } return null; };
  const cleanP = [], cleanO = [];
  try {
    await page.goto(BASE + '/', { timeout: 120000 });
    if (/login/.test(page.url())) await signInAs(page, 'owner');
    await page.goto(BASE + '/', { timeout: 120000 });
    const ws = (await api('GET', '/api/v1/workspaces')).j;
    const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
    const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`;
    const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
    const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', start: '2026-12-18', access: 'workspace', guests: false, ai: 'off', project: { name: P + n, key: 'VD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' } }); const id = r.j?.project?.id ?? r.j?.id; if (id) cleanP.push(id); else console.log('V3 mk failed', r.s, r.t); return id; };
    const mkTask = async (pid, title, o = {}) => { const r = await api('POST', `${S}/tasks`, { project_id: pid, title: P + title, ...o }); return r.j?.id ?? r.j?.task?.id; };

    await go('/settings', 1500);
    const sha = await page.evaluate(() => (document.body.innerText.match(/[0-9a-f]{7}/g) || []).join(',') + ' | ' + [...document.scripts].map((s) => s.src).filter((s) => /index-/.test(s)).join(','));
    rec('0-deploy', 'INFO', sha); await shot('00-settings');

    // (1) project panel on a NEW project, 3 runs
    await step('1', async () => {
      const secs = [];
      for (let k = 1; k <= 3; k++) {
        const np = await mk('panel new ' + k);
        const t0 = Date.now();
        await page.goto(`${BASE}/projects?project=${np}`, { timeout: 120000 });
        const s = await waitText(/Milestones/, 150);
        secs.push(s); await shot('03-new-project-panel-run' + k);
        await page.waitForTimeout(16000);
      }
      rec('1-milestones-new-project', secs.every((s) => s !== null && s < 5) ? 'PASS' : 'FAIL', 'Milestones row after ' + JSON.stringify(secs) + ' s (was 29 s; limit 5 s)');
    });

    // (2) My tasks status menu: new project and older project
    await step('2', async () => {
      const np = await mk('mytasks new');
      const projs = (await api('GET', `${S}/projects?limit=100`)).j?.items ?? [];
      const old = projs.find((p) => !p.archived && !p.name.startsWith('PW test') && p.id !== np);
      const targets = [['new', np]]; if (old) targets.push(['older', old.id]); else rec('2-older-project', 'NOT TESTED', 'no older non-PW project found');
      for (const [tag, pid] of targets) {
        const tt = await mkTask(pid, 'status ' + tag, { assignee_ids: [meId] });
        await page.goto(BASE + '/tasks?view=mine', { timeout: 120000, waitUntil: 'commit' });
        await page.waitForTimeout(3000);
        const row = page.getByText(P + 'status ' + tag, { exact: true }).first();
        await row.waitFor({ timeout: 60000 }).catch(() => {});
        const stBtn = row.locator('xpath=ancestor::*[./button][1]').locator('button[aria-label*="status" i]').first();
        if (!(await stBtn.count())) { rec('2-status-menu-' + tag, 'FAIL', 'no status button on the row'); continue; }
        await stBtn.click(); await page.waitForTimeout(800);
        const items = await page.locator('[role=menuitem],[role=option]').allInnerTexts();
        await shot('09c-status-menu-' + tag);
        const hasAll = ['To do', 'In progress', 'Done'].every((x) => items.some((i) => i.includes(x)));
        rec('2-menu-items-' + tag, hasAll ? 'PASS' : 'FAIL', JSON.stringify(items.slice(0, 8)));
        const done = page.locator('[role=menuitem],[role=option]').filter({ hasText: /^Done/ }).first();
        if (await done.count()) {
          await done.click(); await page.waitForTimeout(800);
          const to = await page.locator('[data-sonner-toast]').allInnerTexts();
          await shot('09d-done-toast-' + tag);
          rec('2-done-undo-toast-' + tag, to.some((t) => /marked.*done/i.test(t) && /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(to));
        } else rec('2-done-undo-toast-' + tag, 'FAIL', 'no Done item');
        await page.waitForTimeout(5000);
      }
    });

    // (3) Objectives
    await step('3', async () => {
      await go('/objectives', 2500);
      await page.locator('[data-result]').first().waitFor({ timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const m = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('[data-result]')].filter((e) => e.getBoundingClientRect().width > 0);
        const rr = (e) => Math.round(e.getBoundingClientRect().right);
        const txt = (c) => { const r = document.createRange(); r.selectNodeContents(c); return Math.round(r.getBoundingClientRect().right); };
        const actual = rows.map((r) => { const c = r.querySelector('[data-col="actual"]'); return { row: rr(r), actual: c ? txt(c) : null }; });
        const heads = [...document.querySelectorAll('[data-objective]')].filter((e) => e.getBoundingClientRect().width > 0);
        const hd = heads.slice(0, 5).map((h) => { const hr = h.getBoundingClientRect(); const lines = [...document.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 500 && ((parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none' && r.bottom > hr.top && r.bottom < hr.bottom + 60) || (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && r.top > hr.top && r.top < hr.bottom + 60)); }).map(rr); return { head: rr(h), lines: [...new Set(lines)] }; });
        return { n: rows.length, actual: actual.slice(0, 40), heads: hd };
      });
      await shot('08-objectives');
      const ends = new Set(m.actual.map((a) => a.actual));
      rec('3-actual-aligned', m.n > 0 && ends.size === 1 && !ends.has(null) ? 'PASS' : 'FAIL', `rows ${m.n}; actual right x per row ${JSON.stringify(m.actual.map((a) => a.actual))}`);
      const rowEnd = m.actual[0]?.row;
      rec('3-header-line-reaches-row-end', m.heads.length && m.heads.every((h) => h.lines.length && h.lines.every((x) => Math.abs(x - rowEnd) <= 1)) ? 'PASS' : 'FAIL', `row end ${rowEnd}; ${JSON.stringify(m.heads)}`);
    });

    // (6) Projects page first and second load
    await step('6', async () => {
      const out = [];
      for (const run of ['first', 'second']) {
        const t0 = Date.now(); let done = null;
        await page.goto(BASE + '/projects', { timeout: 120000, waitUntil: 'commit' });
        for (let i = 0; i < 480; i++) { const n = await page.evaluate(() => /Showing \d+ of \d+ projects/.test(document.body.innerText) ? 4 : 0).catch(() => 0); if (n > 3) { done = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(250); }
        await page.waitForTimeout(1500); await shot('02-projects-' + run);
        out.push(done);
        await page.waitForTimeout(3000);
      }
      rec('6-projects-load', out.every((s) => s !== null) ? 'INFO' : 'FAIL', 'first ' + out[0] + ' s, second ' + out[1] + ' s (was 6.4 / 5.9 at c1ec9f7)');
    });
  } finally {
    await page.setViewportSize({ width: 1440, height: 900 }).catch(() => {});
    const del = [];
    const w2 = (await api('GET', '/api/v1/workspaces')).j; const wid = (w2.items ?? w2).find((x) => x.name === 'Harbor & Finch')?.id;
    if (wid) {
      const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
      for (const pid of cleanP) { const l = (await api('GET', `${S}/tasks?project_id=${pid}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true })).s); }
      // older-project tasks created above
      const all = (await api('GET', `${S}/tasks?limit=300`)).j?.items ?? [];
      for (const t of all.filter((t) => t.title?.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
    }
    console.log('V3CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results-A.json'), JSON.stringify(res, null, 1));
  }
});
