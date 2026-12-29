// Verify 2d12960 follow-up: checks my first run could not make. Run: sh e2e/playwright/run.sh owner zz-v3fix
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify3');
const P = 'PW test 2026-12-28 2d1 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 700)]); console.log('V3C', id, r, String(note).slice(0, 700)); };

test('verify 2d12960 C', async ({ page }) => {
  test.setTimeout(1_200_000);
  page.setDefaultTimeout(20000);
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
  const mk = async (n) => { const r = await api('POST', `${AI}/projects`, { preset: 'Blank', start: '2026-12-18', access: 'workspace', guests: false, ai: 'off', project: { name: P + n, key: 'VD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' } }); const id = r.j?.project?.id ?? r.j?.id; if (id) cleanP.push(id); else console.log('V3C mk failed', r.s, r.t); return id; };
  const mkTask = async (pid, title, o = {}) => { const r = await api('POST', `${S}/tasks`, { project_id: pid, title: P + title, ...o }); return r.j?.id ?? r.j?.task?.id; };
  try {
    // (2) My tasks status menu
    await step('2', async () => {
      const np = await mk('mytasks new');
      const projs = (await api('GET', `${S}/projects?limit=100`)).j?.items ?? [];
      const old = projs.find((p) => !p.archived && !p.name.startsWith('PW test') && p.id !== np);
      const targets = [['new', np]]; if (old) targets.push(['older', old.id]); else rec('2-older', 'NOT TESTED', 'no older project');
      for (const [tag, pid] of targets) {
        await mkTask(pid, 'status ' + tag, { assignee_ids: [meId] });
        await page.goto(BASE + '/tasks?view=mine', { timeout: 120000, waitUntil: 'commit' });
        const row = page.getByText(P + 'status ' + tag, { exact: true }).first();
        await row.waitFor({ timeout: 90000 }).catch(() => {});
        await page.waitForTimeout(1500);
        const st = row.locator('xpath=ancestor::*[.//button[starts-with(@aria-label,"Status")]][1]').locator('button[aria-label^="Status"]').first();
        if (!(await st.count())) { await shot('09c-nobtn-' + tag); rec('2-status-menu-' + tag, 'FAIL', 'no status button for the row'); continue; }
        await st.click(); await page.waitForTimeout(800);
        const items = await page.locator('[role=menuitem],[role=option],[role=menuitemradio]').allInnerTexts();
        await shot('09c-status-menu-' + tag);
        rec('2-menu-items-' + tag, ['To do', 'In progress', 'Done'].every((x) => items.some((i) => i.includes(x))) ? 'PASS' : 'FAIL', JSON.stringify(items.slice(0, 8)));
        const done = page.locator('[role=menuitem],[role=option],[role=menuitemradio]').filter({ hasText: /^Done/ }).first();
        if (await done.count()) {
          await done.click(); await page.waitForTimeout(700);
          const to = await page.locator('[data-sonner-toast]').allInnerTexts();
          await shot('09d-done-toast-' + tag);
          rec('2-done-undo-toast-' + tag, to.some((t) => /marked.*done/i.test(t) && /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify(to));
        } else rec('2-done-undo-toast-' + tag, 'FAIL', 'no Done item');
        await page.waitForTimeout(4000);
      }
    });

    // (3) Actual column: right edge of the number text on each row
    await step('3', async () => {
      await W(1440); await go('/objectives', 3000);
      const m = await page.evaluate(() => [...document.querySelectorAll('[data-result]')].filter((e) => e.getBoundingClientRect().width > 0).slice(0, 60).map((r) => { const c = r.querySelector('[data-col="actual"]'); if (!c) return null; let best = 0; const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); best = Math.max(best, rg.getBoundingClientRect().right); } return [Math.round(best), Math.round(c.getBoundingClientRect().right)]; }));
      const txt = m.map((x) => x && x[0]); const cell = m.map((x) => x && x[1]);
      const spreadTxt = Math.max(...txt) - Math.min(...txt);
      rec('3-actual-text-right-x', spreadTxt <= 1 ? 'PASS' : 'FAIL', `rows ${m.length}; text right x per row ${JSON.stringify(txt)}; cell right x ${JSON.stringify([...new Set(cell)])}`);
    });

    // UI13, R4-01, UJ5: open an objective panel by its title
    for (const [wd, tag] of [[1440, '1440'], [390, '390']]) {
      await step('obj-' + tag, async () => {
        await W(wd, wd === 390 ? 844 : 900); await go('/objectives', 3000);
        await page.evaluate(() => { window.__ls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: 'layout-shift', buffered: false }); });
        const t = page.getByRole('button', { name: /PW seed objective two/ }).first();
        const t2 = (await t.count()) ? t : page.getByText('PW seed objective two', { exact: true }).first();
        await t2.click(); await page.waitForTimeout(3000);
        const ls = await page.evaluate(() => Math.round(window.__ls * 1000) / 1000);
        const url = page.url();
        await shot('16-objective-panel-' + tag);
        const panel = await page.evaluate(() => { const h = [...document.querySelectorAll('h2,h3')].find((e) => /Key results/.test(e.textContent)); const p = h?.closest('aside,[role=dialog],section'); return !!p; });
        rec('UI13-layout-shift-' + tag, /objective=/.test(url) && panel ? (ls <= 0.1 ? 'PASS' : 'FAIL') : 'NOT TESTED', `layout-shift sum ${ls} (limit 0.1); panel open ${panel}; url ${url.replace(BASE, '')}`);
        const g = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^No value yet$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).slice(0, 6).map((e) => { let r = e, title = null; for (let i = 0; i < 5 && r; i++, r = r.parentElement) { const ls = [...r.querySelectorAll('*')].filter((x) => !x.children.length && x !== e && x.textContent.trim().length > 6 && x.getBoundingClientRect().width > 0 && Math.abs(x.getBoundingClientRect().top - e.getBoundingClientRect().top) < 14); if (ls.length) { title = ls.sort((a, b) => b.textContent.length - a.textContent.length)[0]; break; } } if (!title) return null; const tr = title.getBoundingClientRect(), er = e.getBoundingClientRect(); return { t: title.textContent.trim().slice(0, 22), gap: Math.round(er.left - tr.right), sameLine: Math.abs(er.top - tr.top) < 14 }; }));
        rec('R4-01-kr-gap-' + tag, g.length ? (g.every((x) => x && x.gap >= 8) ? 'PASS' : 'FAIL') : 'NOT TESTED', 'gap title to "No value yet" in px (needs 8+, side by side only): ' + JSON.stringify(g));
        const l = await page.evaluate(() => [...document.querySelectorAll('button,a')].filter((b) => /^Link\b/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0).map((b) => { const r = b.getBoundingClientRect(); return b.textContent.trim().slice(0, 14) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); }));
        rec('UJ5-link-button-' + tag, l.length ? (l.every((s) => +s.split('x')[1] >= 32) ? 'PASS' : 'FAIL') : 'NOT TESTED', 'Link buttons ' + JSON.stringify(l) + ' (height 32+ needed)');
      });
    }

    // R4-01 also from a key result panel: click a key result row
    await step('kr', async () => {
      await W(1440); await go('/objectives', 3000);
      await page.locator('[data-result]').nth(3).click(); await page.waitForTimeout(2500); await shot('02-kr-panel-1440');
      const g = await page.evaluate(() => { const nv = [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^No value yet$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().left > 1000); return nv.length; });
      rec('R4-01-kr-panel-open', 'INFO', 'No value yet texts inside the right panel: ' + g + ' (judge 02-kr-panel-1440)');
    });

    // R4-13, R4-14 tickets
    await step('R4-13', async () => {
      await W(390, 844); await go('/inbox?tab=tickets', 3500);
      const m = await page.evaluate(() => { const a = [...document.querySelectorAll('[role=tab],button')].filter((e) => /^Tickets\b/.test(e.textContent.trim()) && e.getBoundingClientRect().top < 140 && e.getBoundingClientRect().width > 0)[0]; if (!a) return null; const r = a.getBoundingClientRect(); const sc = a.closest('div'); return { t: a.textContent.trim(), left: Math.round(r.left), right: Math.round(r.right), vw: innerWidth, selected: a.getAttribute('aria-selected') }; });
      rec('R4-13-active-tab-visible', m && m.left >= 0 && m.right <= 390 ? 'PASS' : 'FAIL', JSON.stringify(m) + ' (judge 20-inbox-tickets-390)');
    });
    await step('R4-14', async () => {
      await W(1440); await go('/inbox?tab=tickets', 3500);
      await page.getByText('REQ-87', { exact: true }).first().click(); await page.waitForTimeout(2500);
      const u1 = page.url(); await shot('21-ticket-open-1440');
      await page.reload({ waitUntil: 'load' }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(3500);
      const u2 = page.url(); await shot('21-ticket-reload-1440');
      const open = await page.evaluate(() => /Reply to/.test(document.body.innerText) && /REQ-87/.test([...document.querySelectorAll('aside,[role=dialog]')].map((e) => e.innerText).join(' ')) );
      rec('R4-14-ticket-in-url', /[?&]ticket=/.test(u1) && /[?&]ticket=/.test(u2) && open ? 'PASS' : 'FAIL', `after click ${u1.replace(BASE, '')} ; after reload ${u2.replace(BASE, '')}; REQ-87 panel open after reload ${open}`);
    });

    // R4-16 / R4-17 activity
    await step('R4-16', async () => {
      await W(390, 844); await go('/activity', 3000);
      const m = await page.evaluate(() => {
        const tabs = [...document.querySelectorAll('*')].filter((e) => /^(All|Unread|Mentions)\s*\d*$/.test(e.textContent.trim().replace(/\n/g, ' ')) && e.getBoundingClientRect().top < 140 && e.getBoundingClientRect().width > 0 && (e.tagName === 'BUTTON' || e.getAttribute('role') === 'tab' || e.tagName === 'A')).map((e) => e.textContent.trim().replace(/\s+/g, ' ') + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
        const small = [...document.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() && e.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.tagName + '.' + String(e.className).slice(0, 30) + ' "' + e.textContent.trim().slice(0, 20) + '" ' + getComputedStyle(e).fontSize);
        const sizes = {}; document.querySelectorAll('main *').forEach((e) => { if (e.children.length || !e.textContent.trim() || e.getBoundingClientRect().width === 0) return; const f = getComputedStyle(e).fontSize; sizes[f] = (sizes[f] ?? 0) + 1; });
        return { tabs, small: small.slice(0, 6), sizes };
      });
      rec('R4-16-activity-tabs-390', m.tabs.length === 3 && m.tabs.every((t) => +t.split('x').pop() >= 44) ? 'PASS' : 'FAIL', JSON.stringify(m.tabs));
      rec('R4-17-activity-text-12px', m.small.length === 0 ? 'PASS' : 'FAIL', 'main text sizes in px (count) ' + JSON.stringify(m.sizes) + '; under 12 px: ' + JSON.stringify(m.small));
    });

    // R4-04 docs chips
    await step('R4-04', async () => {
      await W(1440); await go('/docs', 3000);
      const c = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => /^(Default|Me.*|Meridian.*)$/.test(e.textContent.trim()) && !e.children.length && e.getBoundingClientRect().top < 140 && e.getBoundingClientRect().left < 520 && e.getBoundingClientRect().width > 0).map((e) => ({ t: e.textContent.trim(), w: Math.round(e.getBoundingClientRect().width), cut: e.scrollWidth > e.clientWidth, title: e.getAttribute('title') ?? e.parentElement?.getAttribute('title') })));
      await shot('07-docs-1440');
      rec('R4-04-docs-chips', c.length && c.every((x) => !x.cut && !x.t.endsWith('…') && !x.t.endsWith('...')) ? 'PASS' : (c.some((x) => x.cut || /…|\.\.\./.test(x.t) || x.t.length <= 3) ? 'FAIL' : 'NOT TESTED'), JSON.stringify(c));
    });

    // UF20 workload after the My tasks strip loaded
    await step('UF20', async () => {
      await W(1440); await go('/tasks?view=mine', 5000);
      await page.getByRole('link', { name: /^Projects/ }).first().click(); await page.waitForTimeout(1500);
      const tab = page.getByRole('link', { name: 'Workload' }).first();
      const alt = (await tab.count()) ? tab : page.getByText('Workload', { exact: true }).first();
      const t0 = Date.now(); let s = null;
      await alt.click();
      for (let i = 0; i < 160; i++) { if (await page.locator('button[data-member]').count()) { s = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(100); }
      await shot('13-workload-1440');
      rec('UF20-workload-rows', s !== null && s <= 3 ? 'PASS' : 'FAIL', `member rows ${s} s after the click on Workload (limit 3 s; was 15.2 s). url ${page.url().replace(BASE, '')}`);
    });
  } finally {
    await W(1440).catch(() => {});
    const del = [];
    for (const pid of cleanP) { const l = (await api('GET', `${S}/tasks?project_id=${pid}&limit=200`)).j?.items ?? []; for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`); del.push((await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true })).s); }
    const all = (await api('GET', `${S}/tasks?limit=300`)).j?.items ?? [];
    for (const t of all.filter((t) => t.title?.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
    console.log('V3CLEAN', JSON.stringify(del));
    fs.writeFileSync(path.join(OUT, 'results-C.json'), JSON.stringify(res, null, 1));
  }
});
