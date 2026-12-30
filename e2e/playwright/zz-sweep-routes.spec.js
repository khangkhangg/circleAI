// Read-only responsive sweep on the Pi. Run: sh e2e/playwright/run.sh owner zz-sweep-routes.spec (ONLY=<route>)
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-30-sweep');
fs.mkdirSync(OUT, { recursive: true });
const only = process.env.ONLY;
const WIDTHS = [1440, 1280, 1024, 768, 390];
const ROUTES = {
  home: '/', projects: '/projects', objectives: '/objectives', work: '/work', roadmap: '/roadmap',
  workload: '/workload', inbox: '/inbox', docs: '/docs', chat: '/chat', settings: '/settings',
  'p-home': 'P/home', 'p-work': 'P/work', 'p-board': 'P/work?view=board', 'p-roadmap': 'P/roadmap', 'p-docs': '/docs',
};
const slug = (r) => r.replace(/\W+/g, '_');

test('sweep ' + only, async ({ page }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(20000);
  if (!ROUTES[only]) throw new Error('ONLY must be one of ' + Object.keys(ROUTES));
  const bad = [];
  page.on('console', (m) => m.type() === 'error' && bad.push('console ' + m.text().slice(0, 120)));
  page.on('response', (r) => r.status() >= 400 && bad.push(r.status() + ' ' + r.request().method() + ' ' + new URL(r.url()).pathname));
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/\/login/.test(page.url())) await signInAs(page, 'owner');
  const api = (u) => page.evaluate(async (u) => (await fetch(u, { credentials: 'same-origin' })).json().catch(() => null), u);
  let route = ROUTES[only];
  if (route.startsWith('P/')) {
    const ws = await api('/api/v1/workspaces');
    const wl = ws.items ?? ws;
    const wid = (wl.find((x) => x.name === 'Harbor & Finch') || wl[0]).id;
    const ps = (await api(`/api/v1/workspaces/${wid}/projects?limit=100`)).items;
    const mer = ps.find((x) => /Meridian/.test(x.name)) || ps[0];
    route = `/projects/${mer.id}/` + route.slice(2);
  }
  const measure = () => page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const sel = (e) => (e.tagName.toLowerCase() + '.' + String(e.className?.baseVal ?? e.className).split(' ').filter(Boolean).slice(0, 3).join('.')).slice(0, 70);
    const sw = (e) => e && e.scrollWidth - e.clientWidth;
    const scroll = { html: sw(document.documentElement), main: sw(document.querySelector('main')), dialog: sw(document.querySelector('[role=dialog]')) };
    const off = [], clip = [], small = [];
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') continue;
      if (r.right > vw + 1 && !e.closest('[class*=overflow-x],[class*=overflow-auto],[class*=overflow-hidden]')) off.push(sel(e) + ' R' + Math.round(r.right));
      if (e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(cs.overflowX) && cs.textOverflow !== 'ellipsis' && e.children.length === 0 && (e.textContent || '').trim()) clip.push(sel(e) + ' ' + e.scrollWidth + '>' + e.clientWidth + ' "' + e.textContent.trim().slice(0, 20) + '"');
      if (/^(button|a|input|select|textarea)$/.test(e.tagName.toLowerCase()) || /button|checkbox|switch|tab|menuitem/.test(e.getAttribute('role') || '')) {
        if (r.width < 44 || r.height < 44) small.push(sel(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20) + '"');
      }
    }
    // overlapping sibling rects: adjacent children of one parent whose boxes intersect by >4px in both axes
    const overlap = [];
    for (const p of document.querySelectorAll('main *, aside *')) {
      const k = [...p.children].filter((c) => { const r = c.getBoundingClientRect(); const s = getComputedStyle(c); return r.width > 8 && r.height > 8 && s.position !== 'absolute' && s.position !== 'fixed' && s.display !== 'none'; });
      for (let i = 0; i < k.length - 1 && overlap.length < 8; i++) {
        const a = k[i].getBoundingClientRect(), b = k[i + 1].getBoundingClientRect();
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) overlap.push(sel(k[i]) + ' x ' + sel(k[i + 1]));
      }
    }
    const group = (l) => { const m = {}; for (const x of l) { const key = x.replace(/ R?\d+.*$/, '').slice(0, 60); m[key] = (m[key] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8); };
    return { vw, scroll, off: off.slice(0, 6), clip: clip.slice(0, 6), small: small.length, smallByComponent: group(small), overlap };
  });
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
    await page.goto(BASE + route, { timeout: 120000 });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2500);
    bad.length = 0;
    await page.reload({ timeout: 120000 });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT, `${slug(only)}-${w}.png`) }).catch(() => {});
    const m = await measure();
    const bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src.split('/').pop()).find((n) => /^index.*\.js$/.test(n)) || '?');
    console.log('SWEEP', only, w, JSON.stringify({ bundle, ...m, reqErrors: [...new Set(bad)].slice(0, 6) }).slice(0, 2500));
  }
});
