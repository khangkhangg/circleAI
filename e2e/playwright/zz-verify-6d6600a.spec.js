// Verify build 6d6600a on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-6d6600a.spec (ONLY=1|2|3|4|5|6|7)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-verify11');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 ';
const rec = (id, r, note) => console.log('C1E', id, r, String(note).slice(0, 1500));
test('verify 6d6600a', async ({ page }) => {
  test.setTimeout(900_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const only = process.env.ONLY;
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b === undefined ? undefined : JSON.stringify(b) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch { await page.waitForTimeout(3000); } } };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = ws.items ?? ws; const wid = (w.find((x) => x.name === 'Harbor & Finch') || w[0]).id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
  const mine = { obj: null, proj: null };
  try {
    if (only === '1') {
      const mk = await api('POST', `${AI}/objectives`, { name: P + 'objective', period: '2026-Q4', level: 'company' });
      mine.obj = mk.j && (mk.j.id || (mk.j.objective && mk.j.objective.id));
      rec('1-mk', 'INFO', mk.s + ' ' + mine.obj);
      const names = ['Revenue per seat', 'Median response time in hours', 'Net promoter score', 'Signups', 'Weekly active teams with a long name to test truncation', 'Churn'];
      for (const [i, n] of names.entries()) await api('POST', `${AI}/objectives/${mine.obj}/key-results`, { name: P + n, unit: 'number', how: 'typed', start: 0, target: 100 + i * 1000 });
      const meas = () => page.evaluate(() => {
        const main = document.querySelector('[data-objectives-main]');
        const rows = [...main.querySelectorAll('[data-result]')];
        const h = main.querySelector('[data-head] [data-col="actual"]');
        const kids = rows.map((r) => [...r.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim()).map((e) => [e.textContent.trim().slice(0, 14), Math.round(e.getBoundingClientRect().right)]));
        const rights = rows.map((r) => { const c = r.querySelector('[data-col="actual"]'); return c ? Math.round(c.getBoundingClientRect().right) : null; });
        const cy = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; };
        const chips = rows.slice(0, 12).map((r) => { const leaves = [...r.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() && e.getBoundingClientRect().width > 0); const c = leaves.find((e) => /^(Not started|At risk|Done|On track|Behind)$/.test(e.textContent.trim())); const nm = leaves[0]; return c && nm ? Math.round(cy(c) - cy(nm)) : null; });
        const list = main; return { n: rows.length, headRight: h ? Math.round(h.getBoundingClientRect().right) : null, rights, chips, sw: main.scrollWidth, cw: main.clientWidth, doc: document.documentElement.scrollWidth - innerWidth, kids0: kids[0] };
      });
      for (const [vw, panel] of [[1440, false], [1440, true], [1024, true], [390, false]]) {
        await W(vw, vw === 390 ? 844 : 900);
        await go(`/objectives?period=2026-Q4${panel ? '&objective=' + mine.obj : ''}`, 2500);
        await page.locator('[data-result]').first().waitFor({ timeout: 30000 }).catch(() => {});
        await shot(`01-obj-${vw}${panel ? '-panel' : ''}`);
        const m = await meas();
        const uniq = [...new Set(m.rights.filter((x) => x != null))];
        rec('1-' + vw + (panel ? 'p' : ''), vw === 390 ? (m.sw <= m.cw && m.doc <= 1 ? 'PASS' : 'FAIL') : (uniq.length <= 1 && m.sw <= m.cw ? 'PASS' : 'FAIL'), JSON.stringify({ n: m.n, headRight: m.headRight, uniq, chips: m.chips, sw: m.sw, cw: m.cw, doc: m.doc, kids0: m.kids0 }));
      }
    }

    const mkProject = async (preset = 'Blank') => {
      const pr = await api('POST', `${AI}/projects`, { preset, project: { name: P + 'project', key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-30', access: 'workspace', guests: false, ai: 'off' });
      mine.proj = pr.j && pr.j.id; rec('mk-project', mine.proj ? 'INFO' : 'FAIL', pr.s + ' ' + pr.t);
      const sts = (await api('GET', `${S}/projects/${mine.proj}/statuses`)).j; const st = sts.items || sts;
      return st;
    };
    const mkTask = async (st, title, extra) => { const r = await api('POST', `${S}/tasks`, { project_id: mine.proj, status_id: st[0].id, title: P + title, ...extra }); if (r.s >= 400) rec('mk-task', 'INFO', title + ' ' + r.s + ' ' + r.t.slice(0, 150)); return r.j; };
    if (only === '2' || only === '3') {
      const st = await mkProject();
      const t1 = await mkTask(st, 'task one', { due_at: '2027-01-10T00:00:00Z' });
      await mkTask(st, 'task two with a much longer title to push the columns', { due_at: '2027-01-12T00:00:00Z' });
      await mkTask(st, 'task three', {});
      if (only === '2') {
        await W(1024, 800);
        await go(`/projects/${mine.proj}/work`, 3000);
        await shot('02-work-1024-closed');
        await page.locator('[role="row"][data-task-id]').first().click({ position: { x: 150, y: 10 } });
        await page.waitForTimeout(2000);
        await shot('02-work-1024-panel');
        const r = await page.evaluate(() => {
          let el = document.elementFromPoint(innerWidth - 30, 400), pl = null; while (el && el !== document.body) { const b = el.getBoundingClientRect(); if (b.width < innerWidth * 0.6) pl = b.left; el = el.parentElement; }
          const panel = pl == null ? null : { left: pl };
          const hdr = [...document.querySelectorAll('[role="columnheader"],span,div')].filter((e) => !e.children.length && /^(Due|Progress)$/.test(e.textContent.trim()));
          const heads = hdr.map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().right), e.getBoundingClientRect().width > 0]);
          const rowR = [...document.querySelectorAll('[role="row"][data-task-id]')].slice(0, 3).map((r) => [...r.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() && e.getBoundingClientRect().width > 0).map((e) => [e.textContent.trim().slice(0, 12), Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().right)]));
          return { panelLeft: panel ? Math.round(panel.left) : null, heads, rowR };
        });
        const under = r.heads.filter((h) => h[3] && h[1] < r.panelLeft && h[2] > r.panelLeft);
        rec('2-due-progress', r.panelLeft && !under.length ? 'PASS' : 'FAIL', JSON.stringify(r));
      } else {
        await W(1440, 900);
        await go(`/projects/${mine.proj}/work?new=task`, 3000);
        await shot('03-quick-create');
        const has = await page.evaluate(() => /Enter to create more/.test(document.body.innerText));
        rec('3-enter-hint', has ? 'PASS' : 'FAIL', 'visible=' + has);
        const inp = page.getByPlaceholder('New task').first();
        if (await inp.count()) { await inp.fill(P + 'quick one'); await inp.press('Enter'); await page.waitForTimeout(1500); const still = await page.evaluate(() => /Enter to create more/.test(document.body.innerText)); rec('3-after-enter', 'INFO', 'hint still shown=' + still); }
      }
    }
    if (only === '4') {
      await W(390, 844);
      await go('/inbox', 3000);
      await page.getByRole('tab', { name: /tickets/i }).click().catch(() => {});
      await page.waitForTimeout(2500);
      await shot('04-tickets-390');
      const r = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^(low|medium|high|urgent|none)$/i.test(e.textContent.trim())).slice(0, 14).map((chip) => { let row = chip.parentElement; while (row && row.getBoundingClientRect().width < innerWidth * 0.8) row = row.parentElement; const rb = row.getBoundingClientRect(); const leaves = [...row.querySelectorAll('*')].filter((x) => !x.children.length && x.textContent.trim() && x.getBoundingClientRect().width > 0); const first = leaves[0].getBoundingClientRect(); return { h: Math.round(rb.height), lines: [...new Set(leaves.map((x) => Math.round(x.getBoundingClientRect().top / 8)))].length, titleW: Math.round(first.width), ell: leaves[0].scrollWidth > leaves[0].clientWidth, t: leaves[0].textContent.trim().slice(0, 12) }; }));
      const ok = r.length && r.every((x) => x.h >= 44 && x.h <= 48 && x.lines === 1);
      rec('4-tickets-390', ok ? 'PASS' : 'FAIL', JSON.stringify(r));
    }
    if (only === '5') {
      await W(390, 844);
      const list = (await api('GET', `${S}/projects?limit=20`)).j.items || [];
      const pr = list.find((x) => /Meridian/.test(x.name)) || list[0];
      await go(`/projects?project=${pr.id}`, 3500);
      await shot('05-panel-390');
      const r = await page.evaluate(() => {
        const back = [...document.querySelectorAll('button')].find((b) => /^\s*Back\s*$/.test(b.innerText));
        if (!back) return { back: null };
        const row = back.parentElement; const bb = back.getBoundingClientRect();
        const sib = [...row.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() && e !== back && !back.contains(e) && e.getBoundingClientRect().width > 0 && Math.abs(e.getBoundingClientRect().top - bb.top) < 40).map((e) => [e.textContent.trim().slice(0, 40), Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().width)]);
        return { backRight: Math.round(bb.right), backTop: Math.round(bb.top), sib };
      });
      rec('5-pd13', r.sib && r.sib.length && r.sib.some((x) => x[1] >= r.backRight - 2) ? 'PASS' : 'FAIL', JSON.stringify(r) + ' proj=' + pr.name);
    }
    if (only === '6') {
      await mkProject('Product release');
      await mkTask(await (async () => { const s2 = (await api('GET', `${S}/projects/${mine.proj}/statuses`)).j; return s2.items || s2; })(), 'rel task', { due_at: '2027-01-10T00:00:00Z' });
      for (const n of ['release one', 'release two']) { const r = await api('POST', `${AI}/projects/${mine.proj}/releases`, { name: P + n, launch_date: '2027-01-31', milestone_ids: [] }); rec('6-mk-release', 'INFO', r.s + ' ' + r.t.slice(0, 120)); }
      await W(1440, 900);
      await go(`/tasks/projects/${mine.proj}/settings/fields`, 3000);
      const sb = page.getByRole('button', { name: 'Set up quality tracking' });
      await sb.waitFor({ timeout: 40000 }).catch(() => {});
      await shot('06-setup-before'); rec('6-setup-btn', 'INFO', await sb.count());
      if (await sb.count()) await sb.click();
      await page.getByText('Quality tracking is on').first().waitFor({ timeout: 40000 }).catch(() => {});
      await page.waitForTimeout(2500); await shot('06-setup-after'); rec('6-setup-text', 'INFO', (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 700));
      if (process.env.STOP) { await go(`/projects/${mine.proj}/release`, 4000); await shot('06-probe-release'); rec('6-probe', 'INFO', (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 500)); await page.getByRole('link', { name: /project settings/i }).first().click().catch(() => {}); await page.waitForTimeout(3000); await shot('06-probe-settings'); rec('6-probe2', 'INFO', page.url() + ' ' + (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 900)); return; }
      await go(`/projects/${mine.proj}/release`, 4000);
      for (const vw of [390, 640, 700]) {
        await W(vw, 844);
        await go(`/projects/${mine.proj}/release`, 4000);
        await page.getByRole('button', { name: 'Release', exact: true }).first().click().catch((e) => rec('6-click', 'INFO', 'no button ' + String(e.message).slice(0, 80)));
        await page.waitForTimeout(800);
        await shot('06-release-menu-' + vw);
        const r = await page.evaluate(() => { const m = document.querySelector('[role="menu"]'); if (!m) return null; const b = m.getBoundingClientRect(); return { left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width), vw: innerWidth, items: m.querySelectorAll('[role="menuitem"]').length }; });
        rec('6-' + vw, !r ? 'FAIL' : vw < 640 ? (r.w >= r.vw - 4 ? 'PASS' : 'FAIL') : 'INFO', JSON.stringify(r));
      }
    }
    if (only === '7') {
      const st = await mkProject();
      const f = await mkTask(st, 'feature one', {});
      const fid = f && (f.id || (f.task && f.task.id));
      rec('7-feature', 'INFO', (await api('PUT', `${AI}/tasks/${fid}/feature`)).s + ' ' + fid);
      await mkTask(st, 'child a', { parent_task_id: fid, due_at: '2027-01-10T00:00:00Z' });
      await mkTask(st, 'child b', { parent_task_id: fid, due_at: '2027-01-20T00:00:00Z' });
      await W(390, 844);
      await go(`/projects/${mine.proj}/work`, 3500);
      await page.getByText(P + 'feature one').first().click().catch(() => {});
      await page.waitForTimeout(2000);
      await shot('07-item-390');
      const r = await page.evaluate(() => { const l = [...document.querySelectorAll('*')].find((e) => !e.children.length && /^Last due/.test(e.textContent.trim())); if (!l) return null; const b = l.getBoundingClientRect(); return { text: l.textContent.trim(), cut: l.scrollWidth > l.clientWidth, left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width), vw: innerWidth, url: location.pathname }; });
      rec('7-last-due', r && r.text === 'Last due' && !r.cut && r.right <= r.vw ? 'PASS' : 'FAIL', JSON.stringify(r));
    }
  } finally {
    if (mine.proj) rec('cleanup-proj', 'INFO', (await api('PATCH', `${AI}/projects/${mine.proj}/archive`, { archived: true })).s);
    if (mine.obj) rec('cleanup-obj', 'INFO', (await api('DELETE', `${AI}/objectives/${mine.obj}`)).s);
  }
});
