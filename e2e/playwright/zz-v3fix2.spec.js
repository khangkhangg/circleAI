// Verify 2d12960 follow-up 2. Run: sh e2e/playwright/run.sh owner zz-v3fix2
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify3');
const P = 'PW test 2026-12-28 2d1 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 700)]); console.log('V3D', id, r, String(note).slice(0, 700)); };
test('verify 2d12960 D', async ({ page }) => {
  test.setTimeout(900_000); page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  const cleanP = [];
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = (ws.items ?? ws).find((w) => w.name === 'Harbor & Finch').id;
  const S = `/api/v1/workspaces/${w}`, AI = `/ai/workspaces/${w}`;
  const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
  const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', start: '2026-12-18', access: 'workspace', guests: false, ai: 'off', project: { name: P + n, key: 'VD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' } }); const id = r.j?.project?.id ?? r.j?.id; if (id) cleanP.push(id); return id; };
  try {
    await step('2', async () => {
      const np = await mk('mytasks new');
      const projs = (await api('GET', `${S}/projects?limit=100`)).j?.items ?? [];
      const old = projs.find((p) => !p.archived && !p.name.startsWith('PW test') && p.id !== np);
      const targets = [['new', np]]; if (old) targets.push(['older', old.id]);
      for (const [tag, pid] of targets) {
        const r = await api('POST', `${S}/tasks`, { project_id: pid, title: P + 'status ' + tag, assignee_ids: [meId], due_date: '2026-12-28T00:00:00Z' });
        await page.goto(BASE + '/tasks?view=mine', { timeout: 120000, waitUntil: 'commit' });
        await page.getByRole('tab', { name: /^Today/ }).or(page.getByText(/^Today\s*\d*$/)).first().click({ timeout: 90000 });
        await page.waitForTimeout(2000);
        const row = page.getByText(P + 'status ' + tag, { exact: true }).first();
        await row.waitFor({ timeout: 30000 }).catch(() => {});
        const dump = await page.evaluate((t) => { const e = [...document.querySelectorAll('*')].find((x) => !x.children.length && x.textContent.trim() === t); let r = e; for (let i = 0; i < 6 && r; i++, r = r.parentElement) { const b = [...r.querySelectorAll('button')]; if (b.length) return b.map((x) => (x.getAttribute('aria-label') || x.textContent.trim()).slice(0, 40)); } return null; }, P + 'status ' + tag);
        console.log('V3D buttons near row', tag, JSON.stringify(dump));
        const st = row.locator('xpath=ancestor::*[.//button[starts-with(@aria-label,"Status")]][1]').locator('button[aria-label^="Status"]').first();
        if (!(await st.count())) { await shot('09c-nobtn-' + tag); rec('2-menu-' + tag, 'FAIL', 'no status button; buttons near row ' + JSON.stringify(dump)); continue; }
        await st.click(); await page.waitForTimeout(800);
        const items = await page.locator('[role=menuitem],[role=option],[role=menuitemradio]').allInnerTexts();
        await shot('09c-status-menu-' + tag);
        rec('2-menu-items-' + tag, ['To do', 'In progress', 'Done'].every((x) => items.some((i) => i.includes(x))) ? 'PASS' : 'FAIL', JSON.stringify(items.slice(0, 8)));
        const done = page.locator('[role=menuitem],[role=option],[role=menuitemradio]').filter({ hasText: /^Done/ }).first();
        if (await done.count()) { await done.click(); await page.waitForTimeout(700); const to = await page.locator('[data-sonner-toast]').allInnerTexts(); await shot('09d-done-toast-' + tag); rec('2-done-undo-toast-' + tag, to.some((t) => /marked.*done/i.test(t) && /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(to)); } else rec('2-done-undo-toast-' + tag, 'FAIL', 'no Done item');
        await page.waitForTimeout(4000);
      }
    });
    await step('3', async () => {
      await W(1440); await go('/objectives', 3000);
      const m = await page.evaluate(() => [...document.querySelectorAll('[data-result]')].filter((e) => e.getBoundingClientRect().width > 0).slice(0, 80).map((r) => { const c = r.querySelector('[data-col="actual"]'); if (!c) return null; const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); return Math.round(rg.getBoundingClientRect().right); } } return null; }));
      const spread = Math.max(...m) - Math.min(...m);
      rec('3-actual-value-right-x', m.length && !m.includes(null) && spread <= 1 ? 'PASS' : 'FAIL', `rows ${m.length}; first text (the value) right x per row ${JSON.stringify(m)}`);
    });
    for (const [wd, tag] of [[1440, '1440'], [390, '390']]) {
      await step('obj-' + tag, async () => {
        await W(wd, wd === 390 ? 844 : 900); await go('/objectives', 3000);
        await page.evaluate(() => { window.__ls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: 'layout-shift', buffered: false }); });
        await page.locator('button[aria-label^="More PW seed objective two"],button[aria-label*="PW seed objective two"]').first().click(); await page.waitForTimeout(600);
        await page.getByRole('menuitem', { name: 'Details' }).click(); await page.waitForTimeout(3000);
        const ls = await page.evaluate(() => Math.round(window.__ls * 1000) / 1000);
        const url = page.url(); await shot('16-objective-panel-' + tag);
        const open = /objective=/.test(url);
        rec('UI13-layout-shift-' + tag, open ? (ls <= 0.1 ? 'PASS' : 'FAIL') : 'NOT TESTED', `layout-shift sum ${ls} (limit 0.1); url ${url.replace(BASE, '')}`);
        const g = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^No value yet$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).slice(0, 8).map((e) => { let r = e, title = null; for (let i = 0; i < 5 && r; i++, r = r.parentElement) { const ls = [...r.querySelectorAll('*')].filter((x) => !x.children.length && x !== e && x.textContent.trim().length > 6 && x.getBoundingClientRect().width > 0 && Math.abs(x.getBoundingClientRect().top - e.getBoundingClientRect().top) < 14); if (ls.length) { title = ls.sort((a, b) => b.textContent.length - a.textContent.length)[0]; break; } } if (!title) return { stacked: true }; const tr = title.getBoundingClientRect(), er = e.getBoundingClientRect(); return { t: title.textContent.trim().slice(0, 22), gap: Math.round(er.left - tr.right) }; }));
        rec('R4-01-kr-gap-' + tag, g.length ? (g.every((x) => x.stacked || x.gap >= 8) ? 'PASS' : 'FAIL') : 'NOT TESTED', 'gap title to "No value yet" px (needs 8+; stacked = title above value): ' + JSON.stringify(g));
        const l = await page.evaluate(() => [...document.querySelectorAll('button,a')].filter((b) => /^Link\b/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0).map((b) => { const r = b.getBoundingClientRect(); return b.textContent.trim().slice(0, 14) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); }));
        rec('UJ5-link-button-' + tag, l.length ? (l.every((s) => +s.split('x')[1] >= 32) ? 'PASS' : 'FAIL') : 'NOT TESTED', 'Link buttons ' + JSON.stringify(l) + ' (height 32+ needed)');
      });
    }
    await step('UF20', async () => {
      await W(1440); await go('/tasks?view=mine', 6000);
      await page.getByRole('link', { name: /^Projects/ }).first().click(); await page.waitForTimeout(2000);
      const links = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /Workload/.test(a.textContent)).map((a) => a.getAttribute('href')));
      const tab = page.locator('a[href$="/workload"]').first();
      const t0 = Date.now(); let s = null;
      await tab.click();
      for (let i = 0; i < 300; i++) { if (await page.locator('button[data-member]').count()) { s = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(100); }
      await shot('13-workload-1440');
      rec('UF20-workload-rows', s !== null && s <= 3 ? 'PASS' : 'FAIL', `member rows ${s} s after the click on the Workload tab (limit 3 s; was 15.2 s); links ${JSON.stringify(links)} url ${page.url().replace(BASE, '')}`);
    });
  } finally {
    await W(1440).catch(() => {});
    const del = [];
    for (const pid of cleanP) { const l = (await api('GET', `${S}/tasks?project_id=${pid}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true })).s); }
    const all = (await api('GET', `${S}/tasks?limit=300`)).j?.items ?? [];
    for (const t of all.filter((t) => t.title?.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
    console.log('V3CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results-D.json'), JSON.stringify(res, null, 1));
  }
});
