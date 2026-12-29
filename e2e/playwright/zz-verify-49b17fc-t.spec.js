// Verify build 49b17fc on the Pi, timing and status menu part. Run: sh e2e/playwright/run.sh owner zz-verify-49b17fc-t
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify4');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 49b ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 700), Date.now()]); console.log('V4T', Date.now(), id, r, String(note).slice(0, 700)); };

test('verify 49b17fc timing', async ({ page }) => {
  test.setTimeout(1_500_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { const r = await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); if (r.s !== 429) return r; await page.waitForTimeout(3000); } return { s: 0, j: null, t: 'fail' }; };
  const waitText = async (re, max = 240) => { const t0 = Date.now(); for (let i = 0; i < max * 4; i++) { if (await page.evaluate((s) => new RegExp(s).test(document.body.innerText), re.source)) return (Date.now() - t0) / 1000; await page.waitForTimeout(250); } return null; };
  const made = [];
  await page.goto('/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto('/', { timeout: 120000 });
  const wl = (await api('GET', '/api/v1/workspaces')).j; const ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch');
  const S = `/api/v1/workspaces/${ws.id}`, AI = `/ai/workspaces/${ws.id}`;
  const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
  const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', start: '2026-12-18', access: 'workspace', guests: false, ai: 'off', project: { name: P + n, key: 'VD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' } }); const id = r.j?.project?.id ?? r.j?.id; if (id) made.push(id); else console.log('mk failed', r.s, r.t); return id; };
  try {
    // 7a: projects page first and second load
    const out = [];
    if (!process.env.SKIPA) for (const run of ['first', 'second']) {
      const t0 = Date.now(); await page.goto('/projects', { timeout: 120000, waitUntil: 'commit' });
      const s = await waitText(/Showing \d+ of \d+ projects/); out.push(s);
      await page.waitForTimeout(1500); await shot('02-projects-' + run); await page.waitForTimeout(3000);
      rec('T1-projects-' + run, 'INFO', (s ?? 'timeout') + ' s, started ' + t0);
    }
    // 7b: new project panel Milestones row, 3 runs
    if (!process.env.SKIPA) for (let k = 1; k <= 3; k++) {
      const np = await mk('panel ' + k);
      const t0 = Date.now(); await page.goto(`/projects?project=${np}`, { timeout: 120000 });
      const s = await waitText(/Milestones/, 150);
      await shot('03-panel-run' + k);
      rec('T2-milestones-run' + k, 'INFO', (s ?? 'timeout') + ' s, started ' + t0);
      await page.waitForTimeout(16000);
    }
    // 7c: workload member rows after opening the tab
    await page.goto('/objectives', { timeout: 120000 }); await page.waitForTimeout(4000);
    if (!process.env.SKIPW) for (let k = 1; k <= 2; k++) {
      if (k > 1) { await page.goto('/objectives', { timeout: 120000 }); await page.waitForTimeout(4000); }
      const link = page.getByText('Workload', { exact: true }).first();
      await link.waitFor({ timeout: 120000 }); const t0 = Date.now(); let s = null; await link.click();
      for (let i = 0; i < 400; i++) { if (await page.locator('[data-member]').count()) { s = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(100); }
      await shot('13-workload-run' + k);
      rec('T3-workload-rows-run' + k, 'INFO', (s ?? 'timeout') + ' s, started ' + t0);
    }
    // 6: status menu
    const np = await mk('mytasks new');
    const projs = ((j) => j?.items ?? j ?? [])((await api('GET', `${S}/projects?limit=100`)).j);
    const old = projs.find((p) => !p.archived && !p.name.startsWith('PW test') && p.id !== np);
    for (const [tag, pid] of [['new', np], ['older', old?.id]]) {
      if (!pid) { rec('S-' + tag, 'NOT TESTED', 'no project'); continue; }
      const title = P + 'status ' + tag;
      const sts = (await api('GET', `${S}/projects/${pid}/statuses`)).j; const sl = sts?.items ?? sts ?? []; const r = await api('POST', `${S}/tasks`, { project_id: pid, status_id: (sl.find((x) => /^to ?do$/i.test(x.name)) ?? sl[0])?.id, title, assignee_ids: [meId] });
      if (!r.j?.id && !r.j?.task?.id) { rec('S-' + tag, 'FAIL', 'task create ' + r.s + ' ' + r.t); continue; }
      await page.goto('/tasks?view=mine', { timeout: 120000, waitUntil: 'commit' }); await page.waitForTimeout(3000);
      const row = page.getByText(title, { exact: true }).first();
      await row.waitFor({ timeout: 60000 }).catch(() => {});
      const btn = row.locator('xpath=ancestor::*[./button[contains(@aria-label,"tatus")]][1]').locator('button[aria-label*="tatus" i]').first();
      if (!(await btn.count())) { rec('S-' + tag, 'FAIL', 'no status button on the row'); continue; }
      await btn.click(); await page.waitForTimeout(800); await shot('09c-status-menu-' + tag);
      const items = await page.locator('[role=menuitem],[role=option]').allInnerTexts();
      const has = ['Backlog', 'Todo', 'In Progress', 'Done'].every((x) => items.some((i) => i.replace(/\s+/g, ' ').toLowerCase().includes(x.toLowerCase().replace('todo', 'to do')) || i.toLowerCase().includes(x.toLowerCase())));
      rec('S-menu-' + tag, has ? 'PASS' : 'FAIL', JSON.stringify(items.slice(0, 8)));
      const done = page.locator('[role=menuitem],[role=option]').filter({ hasText: /^Done/ }).first();
      if (await done.count()) {
        await done.click(); await page.waitForTimeout(800);
        const to = await page.locator('[data-sonner-toast]').allInnerTexts(); await shot('09d-done-toast-' + tag);
        rec('S-done-undo-' + tag, to.some((t) => /done/i.test(t)) && to.some((t) => /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(to));
      } else rec('S-done-undo-' + tag, 'FAIL', 'no Done item');
      await page.waitForTimeout(5000);
    }
  } finally {
    const del = [];
    for (const pid of made) del.push((await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true })).s);
    const all = (await api('GET', `${S}/tasks?limit=300`)).j?.items ?? [];
    for (const t of all.filter((t) => t.title?.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
    console.log('V4T CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results-timing.json'), JSON.stringify(res, null, 1));
  }
});
