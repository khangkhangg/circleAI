// Verify build b427388 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-b427388.spec  (ONLY=ue07|inbox|rank|panel390|docs|regress)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify9');
fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-28 v9 ';
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 900)]); console.log('C1E', id, r, String(note).slice(0, 900)); };
test('verify b427388', async ({ page, browser }) => {
  test.setTimeout(1_800_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n, pg = page) => pg.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b === undefined ? undefined : JSON.stringify(b) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { return { s: r.status, t: t.slice(0, 300) }; } return { s: r.status, j }; }, [m, u, b]); } catch (e) { await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fail' }; };
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  const on = (k) => { const o = process.env.ONLY || ''; return !o || o.split(',').includes(k); };
  const cleanP = (process.env.CLEAN_PAGES || '').split(',').filter(Boolean).map((x) => 'page:' + x);
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = (await api('GET', '/api/v1/workspaces')).j;
  const w = ws.items ?? ws; const wid = w.find((x) => x.name === 'Harbor & Finch').id;
  const S = `/api/v1/workspaces/${wid}`, AI = `/ai/workspaces/${wid}`;

  // throwaway load + sha
  await go('/objectives', 3000);
  await go('/settings', 1500);
  const foot = await page.evaluate(() => (document.body.innerText.match(/[0-9a-f]{7}/g) || []).join(',') + ' | ' + [...document.scripts].map((s) => s.src).filter((s) => /index-/.test(s)).join(','));
  rec('0-deploy', 'INFO', foot);
  await shot('00-settings');

  // 1 UE07
  if (on('ue07')) await step('1-UE07', async () => {
    await W(1440);
    const meas = () => {
      return (sel) => [...document.querySelectorAll(sel)].map((r) => {
        const b = r.querySelector('[data-row-menu]'); if (!b) return null;
        let o = 1; for (let e = b; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
        const bb = b.getBoundingClientRect();
        return { op: +o.toFixed(2), vis: getComputedStyle(b).visibility, w: Math.round(bb.width) };
      });
    };
    const opOf = (b) => { let o = 1; for (let e = b; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return +o.toFixed(2); };
    const restFn = (sel) => [...document.querySelectorAll(sel)].map((b) => { let o = 1; for (let e = b; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return +o.toFixed(2); });
    const rowsOf = async (pg, sel) => { await pg.waitForSelector(sel, { timeout: 90000 }).catch(() => {}); await pg.waitForTimeout(1500); return pg.evaluate(restFn, sel); };
    for (const [name, url, sel] of [['workload', '/workload', '[data-row-menu]'], ['objectives', '/objectives', '[data-objective] [aria-label^="More for"]']]) {
      await go(url, 2500);
      const rest = await rowsOf(page, sel);
      const n = rest.length;
      const hov = [];
      for (let i = 0; i < Math.min(n, 4); i++) {
        const btn = page.locator(sel).nth(i); await btn.scrollIntoViewIfNeeded().catch(() => {});
        const bb = await btn.evaluate((b) => { const r = (b.closest('[data-objective]') || b.parentElement).getBoundingClientRect(); return { x: r.x, y: r.y, height: r.height }; });
        await page.mouse.move(bb.x + 10, bb.y + bb.height / 2);
        await page.waitForTimeout(400);
        hov.push(await btn.evaluate((b) => { let o = 1; for (let e = b; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return +o.toFixed(2); }));
        if (i === 0) await shot('01-' + name + '-hover-1440');
      }
      await page.mouse.move(2, 2); await page.waitForTimeout(400);
      await shot('01-' + name + '-rest-1440');
      // focus via Tab
      await page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {});
      
      let focused = null, tabs = 0;
      await page.locator(sel).first().evaluate((b) => { (b.closest('[data-objective]') || b.parentElement).querySelector('button,a').focus(); });
      for (let t = 0; t < 12; t++) {
        await page.keyboard.press('Tab'); tabs++;
        focused = await page.evaluate((sel) => { const a = document.activeElement; if (!a || !a.matches(sel)) return null; let o = 1; for (let e = a; e && e !== document.body; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return +o.toFixed(2); }, sel);
        if (focused !== null) break;
      }
      await shot('01-' + name + '-focus-1440');
      // touch
      const ctx = await browser.newContext({ storageState: await page.context().storageState(), hasTouch: true, viewport: { width: 1440, height: 900 } });
      const tp = await ctx.newPage(); tp.setDefaultTimeout(20000);
      await tp.goto(BASE + url, { timeout: 120000 });
      const touch = await rowsOf(tp, sel);
      await shot('01-' + name + '-touch-1440', tp);
      await ctx.close();
      rec('1-' + name, name === 'workload' ? ((n > 0 && rest.every((x) => x === 0) && hov.every((x) => x === 1) && focused === 1 && touch.every((x) => x === 1)) ? 'PASS' : 'FAIL') : 'INFO',
        JSON.stringify({ rows: n, restOpacity: [...new Set(rest)], hoverOpacity: hov, focusOpacity: focused, tabsToReach: tabs, touchOpacity: [...new Set(touch)], touchRows: touch.length }));
    }
  });

  // 2 Inbox 390
  if (on('inbox')) await step('2-inbox', async () => {
    await W(390, 844);
    await go('/inbox', 4000);
    await page.waitForTimeout(3000);
    await shot('02-inbox-390');
    const r = await page.evaluate(() => {
      const all = [...document.querySelectorAll('*')];
      const sideways = all.filter((e) => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX) && e.clientWidth > 0).map((e) => e.tagName + '.' + String(e.className).slice(0, 60) + ' ' + e.scrollWidth + '/' + e.clientWidth + ' ox=' + getComputedStyle(e).overflowX + ' sb=' + getComputedStyle(e).scrollbarWidth + (e.classList.contains('no-scrollbar') ? ' no-scrollbar' : ''));
      const tabs = [...document.querySelectorAll('[role=tablist]')].map((e) => ({ cls: String(e.className).slice(0, 80), ns: e.classList.contains('no-scrollbar'), sb: getComputedStyle(e).scrollbarWidth, ox: getComputedStyle(e).overflowX, sw: e.scrollWidth, cw: e.clientWidth, parentSb: getComputedStyle(e.parentElement).scrollbarWidth, parentNs: e.parentElement.classList.contains('no-scrollbar') }));
      const note = all.filter((e) => e.children.length === 0 && /unconfirmed speakers/.test(e.textContent) && /Name \d+ speakers?/.test(e.textContent)).map((e) => ({ tag: e.tagName, text: e.textContent.trim().slice(0, 80), to: getComputedStyle(e).textOverflow, ws: getComputedStyle(e).whiteSpace, ov: getComputedStyle(e).overflowX, sw: e.scrollWidth, cw: e.clientWidth, cut: e.scrollWidth > e.clientWidth, parent: String(e.parentElement.className).slice(0, 60) }));
      return { sideways, tabs, note, doc: document.documentElement.scrollWidth + '/' + innerWidth, body: document.body.scrollWidth };
    });
    rec('2-inbox', 'INFO', JSON.stringify(r));
    const tabsOk = r.tabs.length > 0 && r.tabs.every((t) => t.ns || t.sb === 'none' || t.parentNs || t.parentSb === 'none');
    rec('2a-tabs-no-scrollbar', tabsOk ? 'PASS' : 'FAIL', JSON.stringify(r.tabs));
    rec('2b-no-sideways-containers', r.sideways.filter((s) => !/no-scrollbar|sb=none/.test(s)).length === 0 ? 'PASS' : 'FAIL', JSON.stringify(r.sideways));
    rec('2c-doc-no-sideways', r.doc.split('/')[0] <= r.doc.split('/')[1] ? 'PASS' : 'FAIL', r.doc);
    rec('2d-note-ellipsis', r.note.length === 0 ? 'NOT TESTED' : (r.note.some((n) => n.to === 'ellipsis') ? 'PASS' : 'FAIL'), JSON.stringify(r.note));
  });

  // 3 rank + 4 panel at 390
  let list = null;
  const getList = async () => { if (list) return list; const pr = page.waitForResponse((x) => /portfolio\?period=/.test(x.url()) && x.status() === 200 && !/project=/.test(x.url()), { timeout: 120000 }); await page.goto(BASE + '/projects', { timeout: 120000 }); const r = await (await pr).json(); list = r; return r; };
  if (on('rank')) await step('3-rank', async () => {
    await W(1440);
    const pf = await getList();
    const pr = (pf.projects || []).slice().sort((x, y) => x.rank - y.rank);
    const inList = new Set(pr.map((x) => x.id));
    rec('3-list-info', 'INFO', 'list rows ' + pr.length + ' of ' + pf.total_projects + ' (ranks ' + pr[0].rank + '..' + pr[pr.length - 1].rank + ')');
    const all = (await api('GET', `${S}/projects?limit=500`)).j; const items = all.items ?? all;
    let far = items.filter((x) => !inList.has(x.id) && !x.archived_at && x.name !== 'General'); const good = []; for (const x of far.slice(0, 70)) { await page.waitForTimeout(150); const one = (await api('GET', `${AI}/portfolio?period=2026-Q4&project=${x.id}`)).j; if (one && one.total_projects > 1 && one.projects && one.projects[0]) { good.push(x); break; } } far = good.length ? good : far;
    rec('3-far-info', 'INFO', 'core projects ' + items.length + ', not in list ' + far.length);
    const read = () => page.evaluate((nm) => {
      const t = document.body.innerText; const m = t.match(/Rank\s+(\d+)\s+of\s+(\d+)/);
      const el = [...document.querySelectorAll('*')].find((e) => !e.children.length && /^Rank \d+ of \d+$/.test(e.textContent.trim()));
      let anc = el; for (let i = 0; i < 12 && anc && !(anc.innerText.includes(nm) && anc.innerText.length > 80); i++) anc = anc.parentElement;
      const txt = anc ? anc.innerText : '';
      const head = txt.slice(0, 600).replace(/\n+/g, ' | ');
      return { pos: (t.match(/\b\d+ of \d+\b(?! projects)/g) || []).slice(0, 4), all: (t.match(/Rank\s+\d+\s+of\s+\d+/g) || []).map((x) => x.replace(/\s+/g, ' ')), details: m ? [m[1], m[2]] : null, tokens: (head.match(/(Rank|#)\s*\d+(\s+of\s+\d+)?|\bof \d+\b/g) || []), head: head.slice(0, 260) };
    }, '');
    const settle = async () => { let last = '', r; for (let i = 0; i < 20; i++) { await page.waitForTimeout(1000); r = await read(); const k = JSON.stringify(r.details); if (k === last && r.details) break; last = k; } return r; };
    const cases = [['first', 0], ['sixth', 5], ['beyond50', -1]];
    for (const [label, idx] of cases) {
      if (!(process.env.CASES || 'first,sixth,beyond50').split(',').includes(label)) continue;
      let listRank = null, name, apiRank = null, id;
      if (idx >= 0) {
        await go('/projects', 1500);
        await page.waitForFunction(() => document.querySelectorAll('[data-project-row]').length > 0, null, { timeout: 90000 }).catch(() => {});
        await page.waitForTimeout(1500);
        const info = await page.evaluate((i) => { const rows = [...document.querySelectorAll('[data-project-row]')]; const r = rows[i]; const b = r.querySelector('[aria-label^="Rank "]'); return { n: rows.length, rank: b ? b.textContent.trim() : null, label: b ? b.getAttribute('aria-label') : null, name: r.innerText.split('\n').filter((x) => x.trim() && !/^\d+$/.test(x.trim()))[0] }; }, idx);
        listRank = info; name = info.name;
        await page.locator('[data-project-row]').nth(idx).click({ position: { x: 250, y: 12 } });
      } else {
        const p = far[0]; id = p.id; name = p.name;
        await page.goto(BASE + `/projects?project=${id}`, { timeout: 120000, waitUntil: 'commit' });
      }
      await page.waitForFunction(() => /Rank \d+ of \d+/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
      const r = await settle();
      await shot('03-panel-rank-' + label);
      if (idx < 0) { const one = (await api('GET', `${AI}/portfolio?period=2026-Q4&project=${id}`)).j; apiRank = one && one.projects && one.projects[0] && [one.projects[0].rank, one.total_projects]; }
      const lr = listRank && listRank.rank && +listRank.rank;
      const pass = r.details && (lr === null || lr === +r.details[0]) && +r.details[1] === pf.total_projects && r.all.every((x) => x === 'Rank ' + r.details[0] + ' of ' + r.details[1]);
      rec('3-rank-' + label, pass ? 'PASS' : 'FAIL', JSON.stringify({ name, listRow: listRank, apiOneRead: apiRank, panelDetails: r.details, allRankTexts: r.all, headerPosition: r.pos, panelHeaderTokens: r.tokens, head: r.head }));
    }
  });

  if (on('panel390')) await step('4-panel390', async () => {
    await W(390, 844);
    const prj = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + 'ms', key: 'VC' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' });
    const pid = prj.j?.project?.id ?? prj.j?.id; if (pid) cleanP.push(pid);
    await api('POST', `${S}/projects/${pid}/milestones`, { name: P + 'milestone with a long name so the line has to wrap', target_at: '2027-02-01T00:00:00Z' });
    await api('POST', `${S}/projects/${pid}/milestones`, { name: P + 'second', target_at: '2027-03-01T00:00:00Z' });
    const mer = ((await api('GET', `${S}/projects?limit=500`)).j.items || []).find((x) => /Meridian patient portal/.test(x.name));
    for (const [lab, id] of [['own', pid], ['meridian', mer && mer.id]]) {
    if (!id) continue;
    await page.goto(BASE + `/projects?project=${id}`, { timeout: 120000, waitUntil: 'commit' });
    await page.waitForFunction(() => /\d+ milestones/.test(document.body.innerText) && /Open roadmap/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const l = [...document.querySelectorAll('a')].filter((a) => /Open roadmap/.test(a.textContent)).pop();
      if (!l) return null;
      const lr = l.getBoundingClientRect();
      let row = l; for (let i = 0; i < 5 && row.parentElement; i++) { row = row.parentElement; if (/Milestones/.test(row.innerText) && row.innerText.length < 300) break; }
      const rr = row.getBoundingClientRect();
      const txt = [...row.querySelectorAll('span')].find((x) => x.children.length === 0 && /milestone/.test(x.textContent));
      const tr = txt ? txt.getBoundingClientRect() : null;
      const lh = txt ? parseFloat(getComputedStyle(txt).lineHeight) : 0;
      const rc = (b) => b && [b.left, b.top, b.right, b.bottom, b.width, b.height].map(Math.round);
      const clip = []; for (let e = l.parentElement; e && e !== document.body; e = e.parentElement) { const st = getComputedStyle(e); if (/hidden|clip/.test(st.overflowX) && (e.getBoundingClientRect().right < lr.right - 0.5 || e.getBoundingClientRect().left > lr.left + 0.5)) clip.push(e.tagName + '.' + String(e.className).slice(0, 40)); }
      return { rowText: row.innerText.replace(/\n+/g, ' | ').slice(0, 200), link: rc(lr), linkOverflow: l.scrollWidth > l.clientWidth, row: rc(rr), text: rc(tr), textLines: tr && lh ? Math.round(tr.height / lh) : null, vw: innerWidth, clippedBy: clip, linkOwnLineBelowText: tr ? lr.top >= tr.bottom - 1 : null, docScroll: document.documentElement.scrollWidth + '/' + innerWidth };
    });
    await shot('04-panel-390-' + lab);
    const ok = r && r.link[0] >= 0 && r.link[2] <= r.vw && r.link[2] <= r.row[2] + 0.5 && !r.linkOverflow && r.clippedBy.length === 0;
    rec('4-panel-390-' + lab, !r ? 'NOT TESTED' : ok ? 'PASS' : 'FAIL', JSON.stringify(r));
    }
  });

  // 5 docs
  if (on('docs')) await step('5-docs', async () => {
    await W(1440);
    await go('/docs', 2500);
    const newBtn = page.getByRole('button', { name: /new page|new doc|^new$/i }).first();
    const vis = () => page.evaluate(() => { const g = document.querySelector('[role=group][aria-label="Start with a template"]'); const e = g || [...document.querySelectorAll('span')].find((s) => /Start with a template/.test(s.textContent) && !s.children.length); if (!e) return { present: false }; const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { present: true, visible: b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none', chips: g ? g.querySelectorAll('button').length : null }; });
    let d = null;
    try {
      const r = await api('POST', `${S}/pages`, { title: P + 'doc empty' }); d = r.j.id ?? r.j.page?.id;
    } catch {}
    // Need a NEW (untitled) page: use the UI New page
    await page.getByRole('button', { name: /new page/i }).first().click({ timeout: 8000 }).catch(async () => { await page.getByText(/New page/i).first().click({ timeout: 8000 }).catch(() => {}); });
    await page.waitForTimeout(2500);
    await shot('05-docs-new-before');
    const before = await vis();
    const title = page.locator('textarea, input[placeholder*="itle" i], [data-slot=title], h1[contenteditable]').first();
    await title.click({ timeout: 8000 }).catch(() => {});
    await page.keyboard.type(P + 'tpl', { delay: 60 });
    await page.waitForTimeout(800);
    await shot('05-docs-new-after');
    const after = await vis();
    rec('5-docs-template-chips', 'INFO', 'before typing ' + JSON.stringify(before) + ' | after typing ' + JSON.stringify(after) + ' | url ' + page.url().replace(BASE, ''));
    const m = page.url().match(/\/docs\/([^/?#]+)/); if (m) cleanP.push('page:' + m[1]);
    if (d) cleanP.push('page:' + d);
  });

  // 6 regress
  if (on('regress')) {
    await step('6a-objectives-actual', async () => {
      await W(1440);
      await go('/objectives', 2500);
      await page.locator('[data-result]').first().waitFor({ timeout: 60000 });
      await page.waitForTimeout(1500);
      const out = await page.evaluate(() => { const o = {}; document.querySelectorAll('[data-col]').forEach((e) => { if (!e.checkVisibility() || !e.getBoundingClientRect().width) return; (o[e.dataset.col] ??= []).push(Math.round(e.getBoundingClientRect().right)); }); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [Math.min(...v), Math.max(...v), v.length]])); });
      await shot('06-objectives-1440');
      const a = Object.entries(out).filter(([k]) => /actual/i.test(k));
      rec('6a-actual-one-x', a.length && a.every(([, v]) => v[0] === v[1]) ? 'PASS' : 'FAIL', JSON.stringify(out));
    });
    await step('6b-mytasks', async () => {
      const prj = await api('POST', `${AI}/projects`, { preset: 'Blank', project: { name: P + 'mp', key: 'VC' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-18', access: 'workspace', guests: false, ai: 'off' });
      const mp = prj.j?.project?.id ?? prj.j?.id; if (mp) cleanP.push(mp); else rec('6b-create', 'FAIL', JSON.stringify(prj).slice(0, 300));
      const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
      const sts = (await api('GET', `${S}/projects/${mp}/statuses`)).j.items;
      const sid = (sts.find((x) => /to ?do|backlog|open/i.test(x.name)) || sts[0]).id;
      await api('POST', `${S}/tasks`, { project_id: mp, title: P + 'mine A', assignee_ids: [meId], due_at: '2020-01-01T00:00:00Z', status_id: sid });
      await go('/tasks?view=mine', 2500);
      const row = page.getByText(P + 'mine A', { exact: true }).first();
      await row.waitFor({ timeout: 60000 });
      let r = row; for (let i = 0; i < 8; i++) { r = r.locator('..'); if (await r.locator('button[aria-label*="status" i]').count()) break; }
      const stBtn = r.locator('button[aria-label*="status" i]').first();
      if (!(await stBtn.count())) { rec('6b-done-undo-toast', 'FAIL', 'no status button; buttons ' + JSON.stringify(await r.locator('button').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label') || x.textContent.trim().slice(0, 20))))); return; }
      await stBtn.click(); await page.waitForTimeout(600);
      const opts = await page.locator('[role=option],[role^=menuitem]').allInnerTexts();
      const done = page.locator('[role=option],[role^=menuitem]').filter({ hasText: /^\s*Done/ }).first();
      if (await done.count()) {
        await done.click(); await page.waitForTimeout(800);
        const to = await page.locator('[data-sonner-toast]').allInnerTexts();
        await shot('06-mytasks-done-toast');
        rec('6b-done-undo-toast', to.some((t) => /done/i.test(t) && /undo/i.test(t)) ? 'PASS' : 'FAIL', JSON.stringify({ opts, toasts: to }));
      } else rec('6b-done-undo-toast', 'FAIL', 'no Done option; options ' + JSON.stringify(opts));
      await page.keyboard.press('Escape');
    });
    await step('6c-chat-header', async () => {
      await W(1440);
      await go('/chat', 3500);
      const link = page.getByText(/^ux-test-intake-12-17-14-17/).first();
      await link.waitFor({ timeout: 30000 }).catch(() => {});
      await link.click({ force: true }).catch(() => {});
      await page.waitForTimeout(3000);
      await shot('06-chat-1440');
      const r = await page.evaluate(() => { const h = document.querySelector('[data-slot="conversation-header"]'); if (!h) return null; const t = h.querySelector('h1'); const cut = t && t.scrollWidth > t.clientWidth; const tr = t && t.getBoundingClientRect(); return { title: t && t.textContent.trim().slice(0, 40), titleW: t && Math.round(tr.width), cut: !!cut, sw: t && t.scrollWidth, cw: t && t.clientWidth, to: t && getComputedStyle(t).textOverflow, hdrW: Math.round(h.getBoundingClientRect().width), docScroll: document.documentElement.scrollWidth + '/' + innerWidth }; });
      rec('6c-chat-title-1440', !r ? 'NOT TESTED' : (!r.cut ? 'PASS' : 'FAIL'), JSON.stringify(r));
    });
  }
  // cleanup
  await W(1440);
  const del = [];
  for (const o of cleanP) {
    if (String(o).startsWith('page:')) { const pg = (await api('GET', `${S}/pages/${o.slice(5)}`)).j; const ok = pg && String(pg.title || '').startsWith(P); del.push(['page', o.slice(5), ok ? (await api('DELETE', `${S}/pages/${o.slice(5)}?expected_version=${pg.version}`)).s : 'skip-not-mine']); }
    else {
      const l = (await api('GET', `${S}/tasks?project_id=${o}&limit=200`)).j?.items ?? [];
      for (const t of l.filter((t) => t.title.startsWith(P))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
      del.push(['project', o, (await api('PATCH', `${AI}/projects/${o}/archive`, { archived: true })).s]);
    }
  }
  console.log('C1ECLEAN', JSON.stringify(del));
  fs.writeFileSync(path.join(OUT, 'results-' + (process.env.ONLY || 'all').replace(/,/g, '_') + '.json'), JSON.stringify({ res, del }, null, 1));
});
