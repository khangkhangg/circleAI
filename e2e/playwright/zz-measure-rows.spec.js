// Measures blocked GAPS rows on the Pi. Run: sh e2e/playwright/run.sh owner zz-measure-rows.spec (ONLY=name)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-measure');
fs.mkdirSync(OUT, { recursive: true });
const rec = (id, r, note) => console.log('M30', id, r, (typeof note === 'string' ? note : JSON.stringify(note)).slice(0, 2500));
test('measure rows', async ({ page }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(20000);
  const only = process.env.ONLY;
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const go = async (u, w = 2500) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(w); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');

  const api = async (m, u, b) => page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); try { return JSON.parse(t); } catch { return { s: r.status, t: t.slice(0, 200) }; } }, [m, u, b]);
  const ws = (await api('GET', '/api/v1/workspaces')); const wl = ws.items ?? ws; const wid = (wl.find(x => x.name === 'Harbor & Finch') || wl[0]).id; const S = `/api/v1/workspaces/${wid}`;
  if (only === 'findproj') {
    const ps = (await api('GET', `${S}/projects?limit=100`)).items; const out = [];
    for (const p of ps.slice(0, 40)) { const t = await api('GET', `${S}/tasks?project_id=${p.id}&limit=1`); out.push(p.id + ' ' + p.name.slice(0, 24) + ' ' + (t.total ?? t.count ?? (t.items || []).length)); }
    rec('findproj', 'INFO', out);
  }
  const MID = '01a2812a-17cd-7117-8fc1-08f4a8cfc58c';
  if (only === 'n402') {
    for (const vw of [1613, 1024]) {
      await W(vw); await go(`/projects/${MID}/work`, 3500);
      await page.getByText('Neo task three', { exact: true }).first().click().catch(e => rec('n4-02', 'CLICKFAIL', e.message.slice(0, 80)));
      await page.waitForTimeout(3000); await shot(`n4-02-work-panel-${vw}`);
      rec('n4-02-' + vw, 'M', await page.evaluate(() => {
        const q = (t) => [...document.querySelectorAll('body *')].find(e => e.children.length === 0 && e.textContent.trim() === t && e.getBoundingClientRect().width > 0);
        const r = (t) => { const e = q(t); if (!e) return 'absent'; const b = e.getBoundingClientRect(); return Math.round(b.left) + '-' + Math.round(b.right) + ' sw' + e.scrollWidth + '/' + e.clientWidth; };
        const names = ['Neo ms past', 'Neo feat b', 'Neo task three'].map(t => t + ' ' + r(t));
        const a = [...document.querySelectorAll('aside,[role=complementary],[data-slot*=panel]')].map(e => Math.round(e.getBoundingClientRect().left) + 'w' + Math.round(e.getBoundingClientRect().width));
        return { vw: innerWidth, cols: { Owner: r('Owner'), Due: r('Due'), Progress: r('Progress') }, names, panels: a, trunc: [...document.querySelectorAll('.truncate')].filter(e => e.scrollWidth > e.clientWidth && e.getBoundingClientRect().width > 0).map(e => e.textContent.trim().slice(0, 20)).slice(0, 8) };
      }));
    }
  }
  if (only === 'n417') {
    await W(1440); await go('/objectives', 3500);
    const m = () => page.evaluate(() => {
      const f = (t) => { const e = [...document.querySelectorAll('body *')].find(e => e.children.length <= 1 && e.textContent.trim() === t && e.getBoundingClientRect().width > 0); if (!e) return 'absent'; const b = e.getBoundingClientRect(); return Math.round(b.left) + '-' + Math.round(b.right); };
      const filt = [...document.querySelectorAll('button')].find(b => /All key results/.test(b.textContent));
      const h = [...document.querySelectorAll('body *')].find(e => e.children.length === 0 && /^Q4 2026: /.test(e.textContent));
      return { Progress: f('Progress'), State: f('State'), Actual: f('Actual'), filterTop: filt && Math.round(filt.getBoundingClientRect().top), titleTop: h && Math.round(h.getBoundingClientRect().top), titleH: h && Math.round(h.getBoundingClientRect().height), titleLines: h && Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)), panel: [...document.querySelectorAll('aside,[role=complementary],[role=dialog]')].map(e => Math.round(e.getBoundingClientRect().left) + 'w' + Math.round(e.getBoundingClientRect().width)) };
    });
    rec('n4-17', 'BEFORE', await m());
    await page.getByText('Tasks done in a milestone', { exact: true }).first().click().catch(e => rec('n4-17', 'CLICKFAIL', e.message.slice(0, 80)));
    await page.waitForTimeout(3000); await shot('n4-17-objectives-panel-1440');
    rec('n4-17', 'PANEL', await m());
    await W(1024); await page.waitForTimeout(1500); await shot('n4-17-objectives-panel-1024'); rec('n4-17-1024', 'PANEL', await m());
  }
  if (only === 'n420') {
    await W(1440); await page.goto(BASE + `/projects/${MID}/work`, { timeout: 120000 });
    const t0 = Date.now(); await page.getByText('Neo task three', { exact: true }).first().waitFor({ timeout: 60000 }); rec('n4-20', 'LOAD_MS', Date.now() - t0);
    await page.waitForTimeout(6000);
    const st = () => page.evaluate(() => ({ active: document.activeElement.tagName, create: /Create more/i.test(document.body.innerText), tmpl: [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Template'), add: [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Add'), inputs: [...document.querySelectorAll('input')].filter(i => i.getBoundingClientRect().width > 0 && /title|task|name/i.test((i.placeholder || '') + i.getAttribute('aria-label'))).map(i => i.placeholder).slice(0, 3) }));
    rec('n4-20', 'BEFORE', await st());
    await page.keyboard.press('c'); await page.waitForTimeout(1500); await shot('n4-20-after-c-first');
    const a = await st(); rec('n4-20', 'AFTER_FIRST_C', a);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    await page.mouse.click(900, 700); await page.keyboard.press('c'); await page.waitForTimeout(1500); await shot('n4-20-after-click-c');
    rec('n4-20', 'AFTER_CLICK_C', await st());
  }
  if (only === 'uf12') {
    const m = () => page.evaluate(() => { const ul = document.querySelector('ul[aria-label="Team load"]'); if (!ul) return 'no list'; const ur = ul.getBoundingClientRect(); const lis = [...ul.querySelectorAll(':scope > li')]; return { vw: innerWidth, docW: document.documentElement.scrollWidth, ulW: Math.round(ur.width), n: lis.length, rows: lis.slice(0, 5).map(li => { const b = li.getBoundingClientRect(); const spans = [...li.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => { const c = e.getBoundingClientRect(); return e.textContent.trim().slice(0, 16) + ' h' + Math.round(c.height) + ' w' + Math.round(c.width) + ' x' + Math.round(c.left); }); return { w: Math.round(b.width), h: Math.round(b.height), spans: spans.slice(0, 6) }; }), panel: [...document.querySelectorAll('aside,[role=dialog],[role=complementary]')].map(e => Math.round(e.getBoundingClientRect().left) + 'w' + Math.round(e.getBoundingClientRect().width)) }; });
    await W(1024); await go('/workload', 4000); await shot('uf12-workload-1024-nopanel'); rec('uf12', 'NOPANEL', await m());
    await page.locator('ul[aria-label="Team load"] li').first().locator('button,a').first().click().catch(e => rec('uf12', 'CLICKFAIL', e.message.slice(0, 80)));
    await page.waitForTimeout(3000); await shot('uf12-workload-1024-panel'); rec('uf12', 'PANEL', await m());
    await W(1440); await page.waitForTimeout(1500); await shot('uf12-workload-1440-panel'); rec('uf12-1440', 'PANEL', await m());
    await W(390, 844); await go('/workload', 4000); await shot('uf12-workload-390'); rec('uf12-390', 'ROLE', await page.evaluate(() => { const e = [...document.querySelectorAll('ul[aria-label="Team load"] li')][0]; return e ? e.innerText.slice(0, 120) : 'none'; }));
  }
  if (only === 'uf20') {
    await W(1440); await go('/tasks?view=mine', 3000); await page.waitForTimeout(6000);
    await page.getByRole('link', { name: 'Projects', exact: true }).first().click(); await page.waitForTimeout(2000);
    const tab = page.getByRole('link', { name: 'Workload', exact: true }).first();
    const tabEl = await tab.elementHandle();
    const r = await page.evaluate((a) => new Promise((res) => {
      const t0 = performance.now(); let skel = null; const q = () => document.querySelectorAll('ul[aria-label="Team load"] li').length;
      const chk = () => { const t = performance.now() - t0; if (skel === null && document.querySelector('[class*=skeleton],[class*=animate-pulse],[aria-busy=true]')) skel = Math.round(t); if (q()) { res({ rowsMs: Math.round(t), skelMs: skel }); return true; } if (t > 40000) { res({ rowsMs: null, skelMs: skel }); return true; } };
      const iv = setInterval(() => { if (chk()) clearInterval(iv); }, 20); a.click();
    }), tabEl);
    rec('uf20-owner', r.rowsMs !== null && r.rowsMs <= 3000 ? 'PASS' : 'FAIL', r);
    await shot('uf20-workload-owner-1440');
  }
  if (only === 'uf20c') {
    await W(1440);
    await page.addInitScript(() => { window.__m = {}; const mark = (k) => { if (!(k in window.__m)) window.__m[k] = Math.round(performance.now()); }; const chk = () => { const b = document.body; if (!b) return; if (/Your load/.test(b.innerText)) mark('yourLoad'); if (document.querySelector('[class*=skeleton],[class*=animate-pulse],[aria-busy=true]')) mark('skeleton'); if (document.querySelectorAll('ul[aria-label="Team load"] li').length) mark('teamRows'); if (/Maya|Role/.test(b.innerText) && document.querySelector('[data-task-row],a[href*="/work/"]')) mark('taskRows'); }; setInterval(chk, 20); });
    for (const u of ['/workload', '/tasks?view=mine']) {
      await page.goto(BASE + u, { timeout: 120000 }); await page.waitForTimeout(25000);
      rec('uf20c', u, await page.evaluate(() => ({ ...window.__m, text: (document.body.innerText.match(/Your load[^\n]*/) || [''])[0], url: location.pathname })));
      await shot('uf20c-' + u.replace(/\W+/g, '-'));
    }
  }
  if (only === 'uf20api') {
    await W(1440); const t0 = Date.now(); const out = [];
    page.on('requestfinished', async (r) => { if (/\/api\//.test(r.url())) { const t = r.timing(); out.push([r.url().replace(/.*\/api\/v1\//, '').replace(/[0-9a-f-]{36}/g, ':id').slice(0, 70), Math.round(t.responseEnd), Date.now() - t0]); } });
    await page.goto(BASE + '/workload', { timeout: 120000 }); await page.waitForTimeout(25000);
    rec('uf20api', 'SLOWEST', out.sort((a, b) => b[1] - a[1]).slice(0, 8));
  }
  if (only === 'n509') {
    const rows = () => page.evaluate(() => { const side = document.querySelector('nav,aside'); const li = [...document.querySelectorAll('li,tr,[role=row],[role=listitem]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 250 && b.height > 20 && b.height < 200 && !e.closest('nav') && e.innerText.trim(); }); return { n: li.length, h: li.slice(0, 12).map(e => Math.round(e.getBoundingClientRect().height) + (/\n/.test(e.innerText.trim()) ? '*' : '') + ':' + e.innerText.trim().split('\n')[0].slice(0, 18)) }; });
    for (const [vw, u, name] of [[1440, '/members', 'members'], [390, '/members', 'members'], [1440, '/notes', 'notes'], [390, '/notes', 'notes'], [1440, '/inbox', 'inbox'], [390, '/inbox', 'inbox']]) {
      await W(vw, vw === 390 ? 844 : 900); await go(u, 3500); await shot(`n5-09-${name}-${vw}`); rec('n5-09-' + name + '-' + vw, 'ROWS', await rows());
    }
    await W(1440); await go('/inbox', 3500);
    await page.locator('li,[role=row]').filter({ hasText: /Proposed|proposal/i }).first().click().catch(e => rec('n5-09', 'CLICKFAIL', e.message.slice(0, 80)));
    await page.waitForTimeout(3000); await shot('n5-09-inbox-panel-1440'); rec('n5-09-inbox-panel-1440', 'ROWS', await rows()); rec('n5-09', 'URL', page.url());
  }
  if (only === 'n509b') {
    const rows = (re) => page.evaluate((src) => { const re = new RegExp(src); const els = [...document.querySelectorAll('a,button,li,[role=row]')].filter(e => re.test(e.innerText.trim().slice(0, 40)) && e.getBoundingClientRect().width > 100 && e.getBoundingClientRect().height < 200); const uniq = els.filter(e => !els.some(o => o !== e && e.contains(o))); return { n: uniq.length, h: uniq.slice(0, 8).map(e => { const b = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return Math.round(b.height) + ' w' + Math.round(b.width) + ' lines~' + Math.round(b.height / lh * 10) / 10 + ' ' + e.innerText.trim().split('\n')[0].slice(0, 24); }) }; }, re);
    for (const vw of [1440, 390]) {
      await W(vw, vw === 390 ? 844 : 900); await go('/inbox', 3500);
      rec('n5-09-inbox-' + vw, 'SPEAKERS', await rows('^Name 3 speakers')); rec('n5-09-inbox-' + vw, 'NUDGE', await rows('^Time to check in'));
      await page.getByText(/^Tickets/).first().click().catch(() => {}); await page.waitForTimeout(3500); await shot(`n5-09-tickets-${vw}`);
      rec('n5-09-tickets-' + vw, 'ROWS', await page.evaluate(() => { const els = [...document.querySelectorAll('a,li,[role=row],[role=listitem]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 250 && b.height > 25 && b.height < 200 && !e.closest('nav') && e.querySelectorAll('li').length === 0 && e.innerText.trim() && b.left > 200 * (innerWidth > 600); }); return els.slice(0, 8).map(e => Math.round(e.getBoundingClientRect().height) + ':' + e.innerText.trim().split('\n')[0].slice(0, 20)); }));
    }
    await W(1440); await go('/inbox', 3500);
    await page.getByText(/^Name 3 speakers/).first().click().catch(e => rec('n5-09', 'CLICKFAIL', e.message.slice(0, 80)));
    await page.waitForTimeout(3500); await shot('n5-09-inbox-panel-1440'); rec('n5-09', 'URL', page.url());
    rec('n5-09-inbox-panel-1440', 'SPEAKERS', await rows('^Name 3 speakers')); rec('n5-09-inbox-panel-1440', 'NUDGE', await rows('^Time to check in'));
  }
  if (only === 'n509c') {
    const pitch = () => page.evaluate(() => { const els = [...document.querySelectorAll('li,[role=row],tr')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 250 && b.height > 25 && b.height < 200 && !e.closest('nav') && e.querySelectorAll('li').length === 0 && e.innerText.trim() && (innerWidth < 600 || b.left > 200); }); return { n: els.length, h: els.slice(0, 8).map(e => Math.round(e.getBoundingClientRect().height) + ':' + e.innerText.trim().split('\n')[0].slice(0, 20)) }; });
    for (const vw of [1440, 390]) {
      await W(vw, vw === 390 ? 844 : 900); await go('/settings/members', 4000); await shot('n5-09-members-' + vw); rec('n5-09-members-' + vw, 'ROWS', await pitch());
    }
    await W(390, 844); await go('/inbox', 3500); await page.getByText(/^Tickets/).first().click().catch(() => {}); await page.waitForTimeout(3500); await shot('n5-09-tickets-390'); rec('n5-09-tickets-390', 'ROWS', await pitch());
    await W(1440); await go('/inbox', 3500); await page.getByText(/^Time to check in/).first().click().catch(e => rec('n5-09', 'CLICKFAIL', e.message.slice(0, 80)));
    await page.waitForTimeout(3500); await shot('n5-09-inbox-panel-1440'); rec('n5-09', 'URL', page.url()); rec('n5-09-panel', 'ROWS', await pitch());
  }
  if (only === 'n509d') {
    await W(1440);
    for (const tab of ['Show 33 more', 'Assigned', 'Applied by AI']) {
      await go('/inbox', 3000);
      if (tab === 'Show 33 more') { await page.getByText(tab).first().click().catch(() => {}); await page.waitForTimeout(1500); } else { await page.getByText(new RegExp('^' + tab)).first().click().catch(() => {}); await page.waitForTimeout(3000); }
      await shot('n5-09-tab-' + tab.replace(/\W+/g, '').slice(0, 10));
      rec('n5-09d', tab, await page.evaluate(() => [...document.querySelectorAll('a,button')].filter(e => e.getBoundingClientRect().left > 270 && e.getBoundingClientRect().width > 300 && e.getBoundingClientRect().top > 130).slice(0, 8).map(e => Math.round(e.getBoundingClientRect().height) + ' ' + (e.getAttribute('href') || '') + ' ' + e.innerText.trim().replace(/\n/g, ' | ').slice(0, 70))));
    }
  }
  if (only === 'uk12a') {
    await W(1440); await go('/chat', 3500);
    await page.getByText(/^ux-test-intake-12-17-14-17/).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(3500);
    rec('uk12', 'REPLYBTNS', await page.evaluate(() => [...document.querySelectorAll('button,a')].filter(e => /repl|thread/i.test((e.innerText || '') + (e.getAttribute('aria-label') || ''))).slice(0, 8).map(e => (e.getAttribute('aria-label') || '') + '|' + e.innerText.trim().slice(0, 30))));
    await shot('uk12-chat');
  }
  if (only === 'uk12') {
    await W(1440, 420); await go('/chat', 3500);
    await page.getByText(/^ux-test-intake-12-17-14-17/).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(3500);
    await page.evaluate(() => { window.__s = []; const f = () => { const h = document.querySelector('[data-slot="thread-header"]'); const pane = h && h.closest('[class*="container-type"],[class*="translate-x"],section,aside,div'); let el = h; for (let i = 0; i < 6 && el; i++) { el = el.parentElement; } const st = (e) => { const c = getComputedStyle(e); return Math.round(performance.now()) + ':' + c.opacity + ':' + c.transform; }; window.__s.push(h ? st(h.parentElement) : 'nohdr'); }; window.__iv = setInterval(f, 30); setTimeout(() => clearInterval(window.__iv), 1200); });
    const pos = await page.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Reply in thread"]')].pop(); if (!b) return null; let r = b.parentElement; for (let i = 0; i < 6 && r; i++) { const bb = r.getBoundingClientRect(); if (bb.width > 400 && bb.height > 30) break; r = r.parentElement; } r.scrollIntoView({ block: 'center' }); const q = r.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
    rec('uk12', 'POS', pos); if (pos) { await page.mouse.move(pos.x, pos.y); await page.waitForTimeout(500); await page.getByRole('button', { name: 'Reply in thread' }).last().click({ timeout: 5000 }).catch(e => rec('uk12', 'CLICKFAIL', e.message.slice(0, 80))); }
    await page.waitForTimeout(2500); await shot('uk12-thread-open');
    rec('uk12', 'ARRIVAL', await page.evaluate(() => window.__s.filter((x, i, a) => i === 0 || x.split(':').slice(1).join(':') !== a[i - 1].split(':').slice(1).join(':')).slice(0, 8)));
    rec('uk12', 'HEADER', await page.evaluate(() => { const h = document.querySelector('[data-slot="thread-header"]'); if (!h) return 'no header'; const c = getComputedStyle(h); let sc = null; for (const e of document.querySelectorAll('*')) { const o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight && h.parentElement.contains(e)) { sc = e; break; } } return { borderBottom: c.borderBottomWidth + ' ' + c.borderBottomColor, h: Math.round(h.getBoundingClientRect().height), scroller: sc ? sc.scrollHeight + '/' + sc.clientHeight : 'none (list fits, no scroll)', inPanel: !!h.closest('[data-slot*=panel]') }; }));
    await page.evaluate(() => { const h = document.querySelector('[data-slot="thread-header"]'); if (!h) return; for (const e of document.querySelectorAll('*')) { const o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight && h.parentElement.contains(e)) { e.scrollTop = 80; break; } } });
    await page.waitForTimeout(800);
    rec('uk12', 'HEADER_AFTER_SCROLL', await page.evaluate(() => { const h = document.querySelector('[data-slot="thread-header"]'); if (!h) return 'no header'; const c = getComputedStyle(h); return c.borderBottomWidth + ' ' + c.borderBottomColor; }));
    await shot('uk12-thread-scrolled');
    rec('uk12', 'REACT', await page.evaluate(() => [...document.querySelectorAll('button')].filter(e => /react|emoji|add reaction/i.test(e.getAttribute('aria-label') || '')).slice(0, 5).map(e => e.getAttribute('aria-label') + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))));
  }
  if (only === 'n401') {
    await W(390, 844); await go('/objectives', 3500); await shot('n4-01-objectives-390');
    const r = await page.evaluate(() => {
      const vw = innerWidth; const out = [];
      const chips = [...document.querySelectorAll('body *')].filter(e => e.children.length <= 1 && /^(Not started|At risk|On track|Done)$/.test(e.textContent.trim())).slice(0, 8);
      for (const c of chips) {
        let row = c; for (let i = 0; i < 8 && row.parentElement; i++) { row = row.parentElement; if (row.getBoundingClientRect().height > 30 && row.innerText.trim().length > c.textContent.length + 3 && row.getBoundingClientRect().width > vw * 0.8) break; }
        const rr = row.getBoundingClientRect(); const cr = c.getBoundingClientRect();
        const leaves = [...row.querySelectorAll('*')].filter(e => (e.children.length === 0 && e.textContent.trim()) || e.tagName === 'BUTTON').map(e => { const b = e.getBoundingClientRect(); return e.tagName + ':' + (e.textContent.trim().slice(0, 24) || e.getAttribute('aria-label')) + '@' + Math.round(b.left) + '-' + Math.round(b.right) + ' w' + Math.round(b.width) + ' sw' + e.scrollWidth + '/' + e.clientWidth; });
        out.push({ chip: c.textContent.trim(), clippedLeaves: leaves.filter(l=>/ sw(\d+)\/(\d+)/.test(l) && +RegExp.$1 > +RegExp.$2).length, ovl: (()=>{const bs=[...row.querySelectorAll('*')].filter(e=>(e.children.length===0&&e.textContent.trim())||e.tagName==='BUTTON').map(e=>e.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0);let n=0;for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)n++}return n})(), chipRight: Math.round(cr.right), rowW: Math.round(rr.width), rowH: Math.round(rr.height), leaves });
      }
      return { vw, docW: document.documentElement.scrollWidth, out };
    });
    rec('n4-01', 'INFO', r);
  }
  if (only === 'probe') {
    await W(1440); await go(process.env.URL || '/objectives');
    rec('probe', 'INFO', await page.evaluate(() => ({ url: location.href, t: document.body.innerText.slice(0, 600), rows: [...document.querySelectorAll('li,tr,[role=row]')].slice(0, 6).map(e => e.tagName + '.' + String(e.className).slice(0, 60) + ' ' + Math.round(e.getBoundingClientRect().height)) })));
    await shot('probe');
  }
});
