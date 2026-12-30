// Verify build e06e043 (redo). Run: sh e2e/playwright/run.sh owner zz-verify-e06e043b.spec ONLY=8 (one case at a time)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-verify12'); fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-30 ';
const only = process.env.ONLY;
const rec = (id, r, note) => console.log('C1E', id, r, String(note).slice(0, 1200));

test('verify e06e043 redo', async ({ page }) => {
  test.setTimeout(600_000); page.setDefaultTimeout(20000);
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b === undefined ? undefined : JSON.stringify(b) });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t: t.slice(0, 300) };
  }, [m, u, b]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j; const w = ws.items ?? ws;
  const wid = (w.find((x) => x.name === 'Harbor & Finch') || w[0]).id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const mkDoc = async (title) => { const r = await api('POST', `${S}/pages`, title === undefined ? {} : { title }); rec('mkdoc', r.s, r.t); return r.j && (r.j.id ?? r.j.page?.id); };
  const delDoc = async (id) => { const g = await api('GET', `${S}/pages/${id}`); return api('DELETE', `${S}/pages/${id}?expected_version=${g.j.version}`); };

  if (only === 'clean') {
    let all = [], cur = ''; for (let i = 0; i < 10; i++) { const r = await api('GET', `${S}/projects?limit=100${cur}`); all = all.concat(r.j?.items || []); if (!r.j?.next_cursor) break; cur = '&cursor=' + encodeURIComponent(r.j.next_cursor); }
    const mine = all.filter((x) => String(x.name).startsWith(P + 'del') && !x.archived_at); const out = [];
    for (const x of mine) { const a = await api('PATCH', `${AI}/projects/${x.id}/archive`, { archived: true }); out.push(a.s); }
    rec('clean', 'INFO', JSON.stringify({ total: all.length, found: mine.length, archived: out }));
  }

  if (only === '8') {
    const id = await mkDoc(P + 'hdr');
    await go('/docs/' + id, 3000);
    const op = () => page.evaluate(() => { const b = document.querySelector('[data-save-status]'); if (!b) return { present: false };
      let o = 1; for (let e = b; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
      return { present: true, op: +o.toFixed(2), text: b.textContent.trim(), status: b.getAttribute('data-save-status') }; });
    rec('8-rest', 'INFO', JSON.stringify(await op()));
    await page.locator('.ProseMirror').first().click();
    await page.keyboard.type('hello save test', { delay: 30 });
    const t0 = Date.now(); const s = [];
    for (const t of [0, 300, 1500, 4500]) { const w2 = t - (Date.now() - t0); if (w2 > 0) await page.waitForTimeout(w2); s.push([t, await op()]); if (t === 300) await shot('8-saving'); }
    rec('8', 'INFO', JSON.stringify(s));
    const ti = page.locator('textarea[placeholder="Untitled"],input[placeholder="Untitled"]').first();
    if (await ti.count()) { await ti.click(); await page.keyboard.type(' x', { delay: 30 }); const u0 = Date.now(); const s2 = []; for (const t of [0, 300, 1500, 4500]) { const w2 = t - (Date.now() - u0); if (w2 > 0) await page.waitForTimeout(w2); const r = await op(); r.hidden = await page.evaluate(() => document.querySelector('[data-save-status]')?.hidden); s2.push([t, r]); } rec('8-title', 'INFO', JSON.stringify(s2)); await ti.click(); await page.keyboard.type('y', { delay: 30 }); const u1 = Date.now(); const tr = []; let last = ''; while (Date.now() - u1 < 6000) { const r = await page.evaluate(() => { const b = document.querySelector('[data-save-status]'); return b ? b.getAttribute('data-save-status') + '/' + (b.hidden ? 'hidden' : b.textContent.trim()) : 'none'; }); if (r !== last) { tr.push([Date.now() - u1, r]); last = r; } await page.waitForTimeout(60); } rec('8-trans', 'INFO', JSON.stringify(tr)); } else rec('8-title', 'INFO', 'no title input');
    rec('8-dbg', 'INFO', JSON.stringify(await page.evaluate(() => ({ pm: [...document.querySelectorAll('.ProseMirror')].map((e) => e.textContent.slice(0, 40) + '|' + e.getAttribute('contenteditable')), active: document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 40), status: [...document.querySelectorAll('[data-save-status],[data-collab-status]')].map((e) => e.outerHTML.slice(0, 200)) }))));
    await delDoc(id);
  }

  if (only === '9' || only === '11') {
    const id1 = await mkDoc(P + 'titled'); const id2 = await mkDoc(undefined);
    if (only === '9') {
      await go('/docs', 3000);
      const st = (loc) => loc.evaluate((e) => { const c = getComputedStyle(e); return { text: e.textContent.trim().slice(0, 40), w: c.fontWeight, color: c.color, cls: String(e.className).slice(0, 80) }; });
      const titled = page.locator('span.truncate', { hasText: P + 'titled' }).first();
      await titled.waitFor({ timeout: 20000 }).catch(() => {});
      const un = page.locator('span.truncate', { hasText: /^Untitled$/ }).first();
      const a = await titled.count() ? await st(titled) : null, b = await un.count() ? await st(un) : null;
      await shot('9-tree');
      rec('9', a && b ? (a.w !== b.w || a.color !== b.color ? 'PASS' : 'FAIL') : 'NOT TESTED', JSON.stringify({ titled: a, untitled: b }));
    } else {
      await go('/docs/' + id1, 3500);
      rec('11', 'INFO', JSON.stringify({ title: await page.title(), url: page.url().replace(BASE, '') }));
    }
    await delDoc(id1); await delDoc(id2);
  }

  if (only === '13' || only === '12b') {
    if (only === '12b') {
      const t0 = Date.now(); await page.goto(BASE + '/insights', { timeout: 120000 }); let again = null, loaded = null, seen = false;
      for (let i = 0; i < 80; i++) {
        const r = await page.evaluate(() => ({ again: !![...document.querySelectorAll('button')].find((b) => /Try again/.test(b.textContent)), busy: !!document.querySelector('[aria-busy="true"]') }));
        if (r.again && again === null) again = ((Date.now() - t0) / 1000).toFixed(1);
        if (r.busy) seen = true; if (!r.busy && (seen || Date.now() - t0 > 4000) && loaded === null) loaded = ((Date.now() - t0) / 1000).toFixed(1);
        if (loaded !== null) break; await page.waitForTimeout(500);
      }
      let real = null; for (let i = 0; i < 60 && real === null; i++) { const q = await page.evaluate(() => !document.querySelector('[aria-busy="true"]') && ![...document.querySelectorAll('button')].some((b) => /Try again/.test(b.textContent))); if (q) real = ((Date.now() - t0) / 1000).toFixed(1); else await page.waitForTimeout(500); }
      rec('12b-real', 'INFO', 'content at s ' + real);
      await shot('12b-insights');
      rec('12b', 'INFO', JSON.stringify({ loadedAt_s: loaded, tryAgainAt_s: again, sawSkeleton: seen, head: (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 200) }));
    } else {
      const lr = await page.context().request.post(BASE + '/api/v1/auth/login', { data: { email: process.env.CIRCLEAI_EMAIL, password: process.env.CIRCLEAI_PASSWORD } });
      const lg = { s: lr.status() }; const tok = (await lr.json().catch(() => ({}))).session_token;
      if (tok) await page.context().addCookies([{ name: 'orbit_session_dev', value: tok, url: BASE }]);
      rec('13-login', lg.s, 'token ' + !!tok);
      const name = P + 'del';
      const cr = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name, key: 'VD' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-30', access: 'workspace', guests: false, ai: 'off' });
      rec('13-create', cr.s, cr.t);
      const pid = cr.j && (cr.j.project?.id ?? cr.j.id);
      if (!pid) { rec('13', 'NOT TESTED', 'create failed ' + cr.s); }
      else {
        await go('/projects?project=' + pid, 3500); await page.waitForFunction(() => !/does not exist/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => rec('13-panel', 'INFO', 'still not found')); await page.waitForTimeout(1000);
        await page.getByRole('button', { name: 'Actions for ' + name, exact: true }).first().click().catch(() => {});
        rec('13-menu', 'INFO', JSON.stringify({ btn: await page.locator('button[aria-label^="Actions for"]').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')).slice(-3)), items: await page.getByRole('menuitem').allInnerTexts() })); await page.getByRole('menuitem', { name: /^Delete/ }).first().click().catch(() => {});
        await page.waitForTimeout(600);
        await page.getByRole('alertdialog').getByRole('button', { name: /^Delete$/ }).click().catch(() => {});
        await page.waitForTimeout(1200);
        const toast = await page.locator('[data-sonner-toast]').allInnerTexts();
        await shot('13-toast');
        const inPf = async () => ((await api('GET', `${AI}/portfolio?period=2026-Q4&project=${pid}`)).j?.projects || []).some((x) => x.id === pid); const undo = page.getByRole('button', { name: /^Undo$/ }).first();
        const hasUndo = await undo.count();
        const net = []; page.on('response', (r) => { if (r.request().method() !== 'GET') net.push(r.request().method() + ' ' + r.status() + ' ' + r.url().replace(BASE, '').slice(0, 90)); }); const before = await inPf(); rec('13-before-undo', 'INFO', 'inPortfolio ' + before); await undo.click().catch(() => {}); await page.waitForTimeout(5000); rec('13-net', 'INFO', JSON.stringify(net));
        const lst = []; const back = await inPf(); const one = await api('GET', `${S}/projects/${pid}`); const ui = await page.evaluate((n) => document.body.innerText.includes(n), name); rec('13-dbg', 'INFO', JSON.stringify({ n: lst.length, one: one.s, oneBody: one.t.slice(0, 160), ui, reqs: 0 }));
        rec('13', hasUndo && back ? 'PASS' : 'FAIL', JSON.stringify({ toast, hasUndo, backInList: back }));
        await api('PATCH', `${AI}/projects/${pid}/archive`, { archived: true });
        const d = await api('DELETE', `${S}/projects/${pid}`); rec('13-cleanup', d.s, d.t);
      }
    }
  }
});
