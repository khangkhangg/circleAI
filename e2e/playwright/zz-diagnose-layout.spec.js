// Read-only layout diagnosis on the Pi. Run: sh e2e/playwright/run.sh owner zz-diagnose-layout.spec (ONLY=r606|ue13|ua02)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-diag'); fs.mkdirSync(OUT, { recursive: true });
const rec = (id, r, note) => console.log('DIAG', id, r, typeof note === 'string' ? note : JSON.stringify(note).slice(0, 6000));

test('diagnose layout', async ({ page }) => {
  test.setTimeout(600_000); page.setDefaultTimeout(20000);
  const only = process.env.ONLY;
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const api = (m, u, b) => page.evaluate(async ([m, u, b]) => { const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); try { return JSON.parse(t); } catch { return { s: r.status, t: t.slice(0, 200) }; } }, [m, u, b]);
  const go = async (u, w) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(w ?? 2500); };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });
  const ws = await api('GET', '/api/v1/workspaces'); const wl = ws.items ?? ws;
  const wid = (wl.find(x => x.name === 'Harbor & Finch') || wl[0]).id; const S = `/api/v1/workspaces/${wid}`;

  if (only === 'r606') {
    await W(1440);
    const ps = (await api('GET', `${S}/projects?limit=100`)).items;
    let found = null;
    for (const p of ps.slice(0, 40)) {
      const ms = await api('GET', `${S}/projects/${p.id}/milestones`).catch(() => null);
      const n = ms && (ms.items || ms.milestones || []).length;
      if (n) { rec('r606', 'MS', p.name + ' ' + n); if (!found) found = p; }
    }
    if (!found) { rec('r606', 'NOPROJ', ps.slice(0, 5).map(p => p.name)); return; }
    const probe = () => page.evaluate(() => {
      const svgs = [...document.querySelectorAll('svg')].filter(s => s.getBoundingClientRect().height > 60 && s.querySelector('foreignObject'));
      const out = [];
      for (const fo of document.querySelectorAll('foreignObject')) {
        const lab = fo.firstElementChild; if (!lab) continue;
        const txt = (fo.textContent || '').trim(); if (!txt) continue;
        const leaf = [...fo.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim()) || lab;
        const fr = fo.getBoundingClientRect(), lr = leaf.getBoundingClientRect();
        const cs = getComputedStyle(leaf), cf = getComputedStyle(lab);
        const clip = []; for (let e = fo.parentElement; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e); if (/hidden|auto|scroll|clip/.test(o.overflowX + o.overflow)) { const r = e.getBoundingClientRect(); clip.push((e.tagName + '.' + String(e.className.baseVal ?? e.className)).slice(0, 70) + ' ox=' + o.overflowX + ' L' + Math.round(r.left) + ' R' + Math.round(r.right) + ' sl=' + e.scrollLeft); } }
        const bar = [...fo.parentElement.parentElement.querySelectorAll('rect')].map(r => { const b = r.getBoundingClientRect(); return Math.round(b.left) + '-' + Math.round(b.right); }).slice(0, 3);
        out.push({ txt: txt.slice(0, 24), foX: fo.getAttribute('x'), foW: fo.getAttribute('width'), fo: Math.round(fr.left) + '-' + Math.round(fr.right), leaf: Math.round(lr.left) + '-' + Math.round(lr.right), sw: leaf.scrollWidth, cw: leaf.clientWidth, cls: String(lab.className).slice(0, 80), pos: cf.position, left: cf.left, ov: cs.overflow, to: cs.textOverflow, bars: bar, clip: clip.slice(0, 4) });
      }
      const names = document.querySelector('[class*="sticky"][class*="left-0"]');
      return { vw: innerWidth, panels: [...document.querySelectorAll('aside,[role=complementary],[data-slot=panel]')].map(e => Math.round(e.getBoundingClientRect().left) + 'w' + Math.round(e.getBoundingClientRect().width)), namesW: names && Math.round(names.getBoundingClientRect().width), svgW: svgs.map(s => s.getAttribute('width')), n: out.length, cut: out.filter(o => o.sw > o.cw), sample: out.slice(0, 6) };
    });
    await go(`/projects/${found.id}/roadmap`, 3500); await shot('r606-roadmap-nopanel'); rec('r606', 'NOPANEL', await probe());
    const mid = await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.textContent.trim()).filter(t => t).slice(0, 15));
    rec('r606', 'BUTTONS', mid);
    const ms = (await api('GET', `${S}/projects/${found.id}/milestones`)); const m0 = (ms.items || ms.milestones)[0];
    await go(`/projects/${found.id}/roadmap?milestone=${m0.id}`, 3500); await shot('r606-roadmap-panel'); rec('r606', 'PANEL', await probe());
    await W(1280); await page.waitForTimeout(1500); await shot('r606-roadmap-panel-1280'); rec('r606', 'PANEL1280', await probe());
  }

  if (only === 'ue13') {
    const small = () => page.evaluate(() => {
      const sel = 'button,a[href],input,select,textarea,[role=button],[role=checkbox],[role=switch],[role=tab],[role=menuitem],[role=option],summary,[tabindex="0"]';
      const out = [];
      for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
        if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || e.closest('[aria-hidden=true],[hidden]')) continue;
        if (r.width >= 44 && r.height >= 44) continue;
        const host = e.closest('[data-testid],[data-slot],[data-component]');
        const label = (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 28);
        out.push({ tag: e.tagName.toLowerCase() + (e.type ? ':' + e.type : ''), label, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top + scrollY), cls: String(e.className).replace(/\s+/g, ' ').slice(0, 90), host: host ? (host.getAttribute('data-testid') || 'slot:' + host.getAttribute('data-slot')) : '', parent: e.parentElement ? (e.parentElement.tagName.toLowerCase() + '.' + String(e.parentElement.className).split(' ').slice(0, 3).join('.')).slice(0, 60) : '' });
      }
      return out;
    });
    const group = (list) => { const m = {}; for (const c of list) { const k = c.tag + ' | ' + c.cls.split(' ').filter(x => !/^(hover|focus|data-|aria-)/.test(x)).slice(0, 8).join(' '); (m[k] ||= { n: 0, sizes: new Set(), labels: [], host: c.host, parent: c.parent }); m[k].n++; m[k].sizes.add(c.w + 'x' + c.h); if (m[k].labels.length < 4) m[k].labels.push(c.label); } return Object.entries(m).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => ({ k: k.slice(0, 150), n: v.n, sizes: [...v.sizes].slice(0, 4), labels: v.labels, host: v.host, parent: v.parent })); };
    await W(390, 844);
    const ps = (await api('GET', `${S}/projects?limit=100`)).items; const mer = ps.find(p => /Meridian/.test(p.name)) || ps[0];
    for (const [name, u] of [['objectives', '/objectives'], ['work-all', '/work'], ['project-work', `/projects/${mer.id}/work`]]) {
      await go(u, 4000); await shot('ue13-' + name);
      const list = await small(); const total = await page.evaluate(() => document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[role=checkbox],[role=switch],[role=tab],[role=menuitem]').length);
      rec('ue13', name + ' TOTAL', { url: u, total, small: list.length, docW: await page.evaluate(() => document.documentElement.scrollWidth) });
      rec('ue13', name + ' GROUPS', group(list).slice(0, 14));
      fs.writeFileSync(path.join(OUT, 'ue13-' + name + '.json'), JSON.stringify(list, null, 1));
    }
  }

  if (only === 'ue13' && process.env.UE13P) {
    const small = () => page.evaluate(() => {
      const sel = 'button,a[href],input,select,textarea,[role=button],[role=checkbox],[role=switch],[role=tab],[role=menuitem],[role=option],summary,[tabindex="0"]';
      const out = [];
      for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if ((r.width === 0 && r.height === 0) || cs.visibility === 'hidden' || e.closest('[aria-hidden=true],[hidden]')) continue;
        if (r.width >= 44 && r.height >= 44) continue;
        const label = (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 28);
        const cl = String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).replace(/\s+/g, ' ').trim();
        const badge = e.tagName === 'SPAN' && e.getAttribute('tabindex') === '0';
        out.push({ tag: e.tagName.toLowerCase() + (e.type ? ':' + e.type : ''), label, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top + scrollY), cls: cl.slice(0, 120), group: badge ? 'status-badge' : e.tagName.toLowerCase() + '|' + cl.split(' ').filter(x => !/^(hover|focus|data-|aria-)/.test(x)).slice(0, 6).join(' ') });
      }
      return out;
    });
    const res = {};
    for (const w of [390, 768, 1024]) {
      await W(w); await go('/projects', 2000); await page.waitForFunction(() => document.querySelectorAll('span[tabindex="0"]').length > 3, null, { timeout: 60000 }).catch(() => {}); await page.waitForTimeout(1500); await shot('ue13-projects-' + w);
      const list = await small(); const g = {};
      for (const x of list) { (g[x.group] ||= { n: 0, sizes: new Set(), labels: [] }); g[x.group].n++; g[x.group].sizes.add(x.w + 'x' + x.h); if (g[x.group].labels.length < 4) g[x.group].labels.push(x.label); }
      res[w] = { total: list.length, badge: list.filter(x => x.group === 'status-badge').length, groups: Object.entries(g).map(([k, v]) => ({ k, n: v.n, sizes: [...v.sizes].slice(0, 4), labels: v.labels })).sort((a, b) => b.n - a.n), list };
      rec('ue13p', w, { total: res[w].total, badge: res[w].badge, docW: await page.evaluate(() => document.documentElement.scrollWidth) });
    }
    fs.writeFileSync(path.join(OUT, 'ue13-projects.json'), JSON.stringify(res, null, 1));
  }

  if (only === 'ua02') {
    const m = () => page.evaluate(() => {
      const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return Math.round(b.left) + '-' + Math.round(b.right) + ' w' + Math.round(b.width); };
      const rows = [...document.querySelectorAll('[data-key-result]')];
      const row = rows[0];
      const cols = row ? [...row.querySelectorAll('[data-col]')].map(e => e.getAttribute('data-col') + ':' + (e.getBoundingClientRect().width > 0 ? Math.round(e.getBoundingClientRect().width) : 'hidden') + ':' + getComputedStyle(e).display) : [];
      const chain = []; for (let e = row && row.parentElement; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); const b = e.getBoundingClientRect(); chain.push((e.tagName + '.' + String(e.className).split(' ').slice(0, 5).join('.')).slice(0, 90) + ' w' + Math.round(b.width) + (cs.containerType !== 'normal' ? ' CONTAINER=' + cs.containerType : '') + (cs.overflowX !== 'visible' ? ' ox=' + cs.overflowX : '')); if (chain.length > 8) break; }
      const grid = row && row.querySelector('[class*="grid-cols"]');
      return { vw: innerWidth, rows: rows.length, row: R(row), grid: grid && getComputedStyle(grid).gridTemplateColumns, gridCls: grid && String(grid.className).slice(0, 160), cols, panels: [...document.querySelectorAll('aside,[role=complementary],[role=dialog],[data-slot=panel]')].map(e => R(e) + ' ' + e.tagName), main: R(document.querySelector('main')), chain, headers: [...document.querySelectorAll('[data-col-head],[role=columnheader]')].map(e => e.textContent.trim().slice(0, 12) + ':' + Math.round(e.getBoundingClientRect().width)), sidebar: R(document.querySelector('nav')) };
    });
    await W(1024); await go('/objectives', 4000); await shot('ua02-1024-nopanel'); rec('ua02', 'NOPANEL', await m());
    await page.locator('[data-key-result] [data-col=name] button,[data-key-result] button').first().click().catch(e => rec('ua02', 'CLICKFAIL', e.message.slice(0, 80)));
    await page.waitForTimeout(3000); await shot('ua02-1024-panel'); rec('ua02', 'PANEL', await m()); rec('ua02', 'URL', page.url());
    await W(1280); await page.waitForTimeout(1500); await shot('ua02-1280-panel'); rec('ua02', 'PANEL1280', await m());
  }
});
