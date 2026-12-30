// Verify build e06e043 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-e06e043.spec (ONLY=1|2|...|13)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-verify11');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 ';
const rec = (id, r, note) => console.log('C1E', id, r, String(note).slice(0, 1500));
test('verify e06e043', async ({ page }) => {
  test.setTimeout(900_000);
  page.setDefaultTimeout(20000);
  const only = process.env.ONLY;
  const on = (n) => !only || only.split('|').includes(String(n));
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b === undefined ? undefined : JSON.stringify(b) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) }; }, [m, u, b]); } catch { await page.waitForTimeout(3000); } } return { s: 0 }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  const txt = () => page.evaluate(() => document.body.innerText);
  const ovf = () => page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).map((e) => (e.getAttribute('data-slot') || e.className.toString().slice(0, 30)) + ':' + e.scrollWidth + '/' + e.clientWidth).slice(0, 6));
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = ws.items ?? ws;
  const wid = (w.find((x) => x.name === 'Harbor & Finch') || w[0]).id;
  const S = `/api/v1/workspaces/${wid}`;
  const step = async (n, f) => { if (!on(n)) return; try { await f(); } catch (e) { rec(n, 'FAIL', 'error ' + e.message.split('\n')[0]); } };

  await step(1, async () => {
    for (const vw of [1440, 1024, 390]) {
      await W(vw); await go('/objectives', 2500); await shot('01-obj-' + vw);
      const a = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, st: [...document.querySelectorAll('[data-slot*="list"],main,[class*="overflow"]')].map((e) => e.scrollWidth - e.clientWidth).filter((x) => x > 0).slice(0, 5) }));
      rec('1-nopanel-' + vw, a.sw <= a.cw && !a.st.length ? 'PASS' : 'FAIL', JSON.stringify(a));
      if (vw !== 390) {
        const rows = await page.evaluate(() => [...document.querySelectorAll('[data-objective-row],[data-slot="objective-row"],[data-kr-row],[data-slot="key-result-row"]')].map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.right), w: Math.round(r.width) }; }));
        rec('1-rows-' + vw, 'INFO', JSON.stringify({ n: rows.length, rights: [...new Set(rows.map((r) => r.x))], w: rows.slice(0, 3).map((r) => r.w) }));
      }
      const first = page.locator('[data-objective-row],[data-slot="objective-row"],h3 a,li button').first();
      await first.click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(1500); await shot('01-obj-panel-' + vw);
      const b = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, o: [...document.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).length }));
      rec('1-panel-' + vw, b.sw <= b.cw ? 'PASS' : 'FAIL', JSON.stringify(b));
      rec('1-chip', 'INFO', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[class*="chip"],[data-slot*="status"],[class*="badge"]')].slice(0, 4).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 15), h: Math.round(r.height), lines: Math.round(r.height / parseFloat(getComputedStyle(e).lineHeight || 16)) }; }))));
    }
  });

  await step(2, async () => {
    await W(1024); await go('/work', 2500);
    await page.locator('[data-task-row],[data-slot="task-row"],button[role="row"],[role="row"]').nth(1).click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1500); await shot('02-work-panel-1024');
    const r = await page.evaluate(() => {
      const panel = document.querySelector('[role="complementary"],[data-slot="panel"],aside'); const pl = panel ? Math.round(panel.getBoundingClientRect().left) : null;
      const hs = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^(Due|Progress)$/.test(e.textContent.trim())).map((e) => ({ t: e.textContent.trim(), x: Math.round(e.getBoundingClientRect().left), r: Math.round(e.getBoundingClientRect().right) }));
      return { pl, hs };
    });
    rec('2-xrange', r.pl && r.hs.length && r.hs.every((h) => h.r <= r.pl) ? 'PASS' : 'FAIL', JSON.stringify(r));
  });

  await step(3, async () => {
    await W(1440); await go('/work', 2500);
    const t = await txt();
    rec('3-hint', /Enter to create more/i.test(t) ? 'PASS' : 'FAIL', (t.match(/.{0,40}Enter to create.{0,20}/i) || ['none'])[0]);
    await shot('03-quick-create');
  });

  await step(4, async () => {
    await W(390, 844); await go('/inbox', 2500);
    await page.getByRole('tab', { name: /tickets/i }).first().click().catch(() => {}); await page.waitForTimeout(2000); await shot('04-tickets-390');
    const rows = await page.locator('button,[role="row"]').filter({ hasText: /REQ-\d+/ }).evaluateAll((els) => els.slice(0, 8).map((e) => { const t = [...e.querySelectorAll('*')].find((x) => x.children.length === 0 && x.textContent.length > 8); const cs = t && getComputedStyle(t); return { h: Math.round(e.getBoundingClientRect().height), ell: cs && cs.textOverflow === 'ellipsis', ws: cs && cs.whiteSpace }; }));
    rec('4-rows', rows.length && rows.every((r) => r.h >= 44 && r.h <= 48 && r.ell) ? 'PASS' : 'FAIL', JSON.stringify(rows));
  });

  await step(5, async () => {
    await W(390, 844); await go('/projects', 2500);
    await page.locator('[data-project-row]').first().click().catch(() => {}); await page.waitForTimeout(1500); await shot('05-panel-390');
    const l = await page.evaluate(() => { const b = document.querySelector('[role="complementary"],[data-slot="panel"],aside'); return b ? [...b.querySelectorAll('button')].slice(0, 3).map((x) => (x.getAttribute('aria-label') || '') + '|' + x.textContent.trim().slice(0, 40)) : null; });
    rec('5-back', l && l.some((s) => /back/i.test(s) && s.split('|')[1].length > 4) ? 'PASS' : 'FAIL', JSON.stringify(l));
  });

  await step(6, async () => {
    await W(640, 900); await go('/projects', 2500);
    await page.getByRole('button', { name: /release|scope/i }).first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(800); await shot('06-release-menu');
    const m = await page.evaluate(() => { const e = document.querySelector('[role="menu"],[role="listbox"]'); return e ? { w: Math.round(e.getBoundingClientRect().width), vw: innerWidth } : null; });
    rec('6-menu', m && m.w >= m.vw - 24 ? 'PASS' : 'FAIL', JSON.stringify(m));
  });

  await step(7, async () => {
    await W(390, 844); await go('/projects', 2500);
    await page.locator('[data-project-row]').first().click().catch(() => {}); await page.waitForTimeout(1500);
    const t = await txt();
    const i = page.getByText(/Last due/).first();
    const ok = await i.count() ? await i.evaluate((e) => ({ cut: e.scrollWidth > e.clientWidth, t: e.textContent.trim() })) : null;
    await shot('07-last-due');
    rec('7-lastdue', ok && !ok.cut ? 'PASS' : 'FAIL', JSON.stringify({ ok, hasLabel: /Last due/.test(t) }));
  });

  await step(8, async () => {
    await W(1440); await go('/docs', 2500);
    await page.locator('a[href*="/docs/"],button').filter({ hasText: /./ }).locator('visible=true').first();
    const d = await api('POST', `${S}/docs`, { title: P + 'doc' });
    rec('8-create', 'INFO', JSON.stringify({ s: d.s, id: d.j && d.j.id }));
    const id = d.j && (d.j.id || (d.j.item && d.j.item.id));
    if (id) {
      await go('/docs/' + id, 2500);
      const read = () => page.evaluate(() => { const e = [...document.querySelectorAll('*')].find((x) => x.children.length === 0 && /^(Saving|Saved)/.test(x.textContent.trim())); return e ? { t: e.textContent.trim(), o: getComputedStyle(e).opacity } : { t: 'absent' }; });
      const rest = await read();
      const ed = page.locator('[contenteditable="true"]').last(); await ed.click(); await page.keyboard.type('hello', { delay: 50 });
      const seen = []; for (let i = 0; i < 12; i++) { seen.push((await read()).t); await page.waitForTimeout(250); }
      await page.waitForTimeout(3500); const after = await read();
      rec('8-saved', (rest.t === 'absent' || rest.o === '0') && seen.some((s) => /Saving/.test(s)) && /Saved/.test([...seen, after.t].join()) ? 'PASS' : 'FAIL', JSON.stringify({ rest, seen: [...new Set(seen)], after }));
      await shot('08-docs-header');
      await api('DELETE', `${S}/docs/${id}`);
    }
  });

  await step(9, async () => {
    await W(1440); await go('/docs', 2500); await shot('09-docs-list');
    const r = await page.evaluate(() => [...document.querySelectorAll('a[href*="/docs/"]')].slice(0, 30).map((e) => { const t = [...e.querySelectorAll('*')].find((x) => x.children.length === 0 && x.textContent.trim()) || e; const cs = getComputedStyle(t); return { t: t.textContent.trim().slice(0, 20), fw: cs.fontWeight, c: cs.color }; }));
    const u = r.filter((x) => /^Untitled/.test(x.t)), n = r.filter((x) => !/^Untitled/.test(x.t));
    rec('9-untitled', u.length && n.length && u.every((x) => x.fw !== n[0].fw || x.c !== n[0].c) ? 'PASS' : u.length ? 'FAIL' : 'INFO', JSON.stringify({ u: u[0], n: n[0], nu: u.length }));
  });

  await step(10, async () => {
    await W(390, 844); await go('/work', 2500);
    await page.locator('[data-task-row],[role="row"]').nth(1).click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(1500); await shot('10-task-390');
    const f = await page.evaluate(() => { const e = document.querySelector('[role="complementary"] textarea,aside textarea,[data-slot="panel"] textarea'); return e ? getComputedStyle(e).fontSize : null; });
    rec('10-title', f === '24px' ? 'PASS' : 'FAIL', f);
  });

  await step(11, async () => {
    await W(1440); await go('/workload', 2500);
    const t1 = await page.title(); rec('11-workload', t1 === 'Workload · CircleAI' ? 'PASS' : 'FAIL', t1);
    const d = await api('POST', `${S}/docs`, { title: P + 'title' }); const id = d.j && (d.j.id || (d.j.item && d.j.item.id));
    if (id) { await go('/docs/' + id, 2500); const t2 = await page.title(); rec('11-doc', t2.includes(P + 'title') ? 'PASS' : 'FAIL', t2); await api('DELETE', `${S}/docs/${id}`); }
  });

  await step(12, async () => {
    await W(1440); const t0 = Date.now();
    await page.goto(BASE + '/insights', { timeout: 120000 }); let seen = null;
    for (let i = 0; i < 30; i++) { if (await page.getByText(/Try again/i).count()) { seen = Date.now() - t0; break; } await page.waitForTimeout(1000); }
    await shot('12-insights');
    rec('12-retry', 'INFO', JSON.stringify({ retryMs: seen, loadedMs: Date.now() - t0, note: seen ? 'Try again shown' : 'not shown (loaded fast or no button)' }));
  });

  await step(13, async () => {
    await W(1440);
    const name = P + 'del';
    const c = await api('POST', `${S}/projects`, { name }); const id = c.j && (c.j.id || (c.j.item && c.j.item.id));
    rec('13-create', 'INFO', JSON.stringify({ s: c.s, id }));
    if (!id) return;
    await go('/projects?project=' + id, 3000);
    await page.getByRole('button', { name: /more|actions|menu|options/i }).last().click().catch(() => {});
    await page.getByRole('menuitem', { name: /^delete/i }).first().click().catch(() => {}); await page.waitForTimeout(800);
    await page.getByRole('button', { name: /^delete/i }).last().click().catch(() => {}); await page.waitForTimeout(800); await shot('13-toast');
    const und = page.getByRole('button', { name: /^Undo$/ }).first();
    const has = await und.count(); rec('13-undo-shown', has ? 'PASS' : 'FAIL', has);
    if (has) { await und.click(); await page.waitForTimeout(2000); const g = await api('GET', `${S}/projects?limit=500`); const back = (g.j.items || []).some((x) => x.name === name); rec('13-undo-restores', back ? 'PASS' : 'FAIL', back); }
    const g2 = await api('GET', `${S}/projects?limit=500`); const p = (g2.j.items || []).find((x) => x.name === name);
    if (p) { await api('PATCH', `${S}/projects/${p.id}`, { status: 'archived' }); const del = await api('DELETE', `${S}/projects/${p.id}`); rec('13-cleanup', 'INFO', del.s); }
  });
});
