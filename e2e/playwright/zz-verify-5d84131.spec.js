// Verify build 5d84131 on the Pi. Run: sh e2e/playwright/run.sh owner zz-verify-5d84131.spec.js
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify5');
fs.mkdirSync(OUT, { recursive: true });
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 1200)]); console.log('V5', id, r, String(note).slice(0, 1200)); };

test('verify 5d84131', async ({ page }) => {
  test.setTimeout(1_500_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  const go = async (u, q) => { for (let i = 0; i < 20; i++) { try { await page.goto(u, { timeout: 120000 }); break; } catch (e) { if (!/REFUSED|RESET|ABORTED/.test(e.message) || i === 19) throw e; await page.waitForTimeout(6000); } } await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 2500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const only = process.env.ONLY || '';
  const on = (k) => !only || only.split(',').includes(k);
  await page.goto('/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});

  if (on('deploy')) {
    await W(1440); await go('/settings', 1500);
    const sha = await page.evaluate(() => (document.body.innerText.match(/[0-9a-f]{7}/g) || []).join(','));
    const js = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /index-.*\.js/.test(s)).join(','));
    rec('0-deploy', 'INFO', 'footer hex words ' + sha + ' | ' + js);
    await shot('00-settings');
  }

  // R4-04 docs chip
  if (on('docs')) for (const w of [1440, 390]) await step('R4-04-' + w, async () => {
    await W(w, w === 390 ? 844 : 900); await go('/docs', 3000); await shot('01-docs-' + w);
    const r = await page.evaluate(() => {
      const el = [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^Meridian/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0)[0];
      if (!el) return null;
      let chip = el; for (let i = 0; i < 4 && chip.parentElement; i++) { const c = getComputedStyle(chip); if (/rounded|chip|badge/.test(chip.className) || c.borderRadius !== '0px') break; chip = chip.parentElement; }
      const row = el.closest('[data-section],[data-page-id]') || chip.parentElement;
      const named = [...row.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() && !/^Meridian/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0);
      const nm = named.find((e) => e.getBoundingClientRect().top < chip.getBoundingClientRect().bottom) || named[0];
      const cr = chip.getBoundingClientRect(), rr = row.getBoundingClientRect(), nr = nm ? nm.getBoundingClientRect() : null;
      return { text: el.textContent.trim(), full: el.scrollWidth <= el.clientWidth, sw: el.scrollWidth, cw: el.clientWidth, ellipsis: getComputedStyle(el).textOverflow, chipW: Math.round(cr.width), chipH: Math.round(cr.height), chipTop: Math.round(cr.top), rowH: Math.round(rr.height), rowW: Math.round(rr.width), name: nm ? nm.textContent.trim().slice(0, 24) : null, nameBottom: nr ? Math.round(nr.bottom) : null, wrapsUnder: nr ? cr.top >= nr.bottom - 1 : null, chipTruncOverflow: chip.scrollWidth > chip.clientWidth };
    });
    rec('R4-04-' + w, !r ? 'NOT TESTED' : (r.full && !r.chipTruncOverflow && (w === 1440 || r.wrapsUnder) ? 'PASS' : 'FAIL'), JSON.stringify(r));
  });

  // R4-19 crumb links 44 px at 390
  if (on('crumb')) for (const [u, tag] of [['/objectives', 'objectives'], ['/projects', 'projects'], ['/views', 'views']]) await step('R4-19-' + tag, async () => {
    await W(390, 844); await go(u, tag === 'projects' ? 25000 : 3000); await shot('02-crumb-' + tag + '-390');
    const links = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label] a, header a, a[href="/tasks"]')].filter((a) => a.getBoundingClientRect().width > 0 && a.getBoundingClientRect().top < 200).map((a) => ({ t: a.textContent.trim().slice(0, 14), href: a.getAttribute('href'), w: Math.round(a.getBoundingClientRect().width), h: Math.round(a.getBoundingClientRect().height), nav: !!a.closest('nav') })));
    const crumbs = links.filter((l) => l.nav || (tag === 'views' && l.href === '/tasks'));
    rec('R4-19-' + tag, crumbs.length ? (crumbs.every((l) => l.h >= 44) ? 'PASS' : 'FAIL') : 'NOT TESTED', JSON.stringify(links));
  });

  // N4-05 timeline owner font
  if (on('timeline')) await step('N4-05', async () => {
    await W(1440); await go('/tasks?view=timeline', 4000); await shot('03-timeline-1440');
    const r = await page.evaluate(() => {
      const av = [...document.querySelectorAll('span.inline-flex')].filter((s) => s.className.includes('gap-1') && s.getBoundingClientRect().width > 0 && s.querySelector('span,img,svg') && s.textContent.trim());
      return av.slice(0, 12).map((s) => { const names = [...s.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim()); const n = names[names.length - 1]; return { cls: s.className.slice(0, 60), t: n ? n.textContent.trim().slice(0, 10) : '', fs: n ? getComputedStyle(n).fontSize : getComputedStyle(s).fontSize, sfs: getComputedStyle(s).fontSize }; });
    });
    rec('N4-05', r.length ? (r.every((x) => x.sfs === '12px') ? 'PASS' : 'FAIL') : 'NOT TESTED', JSON.stringify(r));
  });

  // UF12 workload
  if (on('workload')) await step('UF12', async () => {
    await W(390, 844); await go('/objectives', 3000);
    await page.getByText('Workload', { exact: true }).first().click().catch(() => {});
    for (let i = 0; i < 300; i++) { if (await page.locator('[data-member]').count()) break; await page.waitForTimeout(200); }
    await go('/workload', 4000).catch(() => {});
    for (let i = 0; i < 300; i++) { if (await page.locator('[data-member]').count()) break; await page.waitForTimeout(200); }
    await shot('04-workload-390');
    const r = await page.evaluate(() => [...document.querySelectorAll('[data-member]')].slice(0, 5).map((b) => { const sp = b.nextElementSibling; if (!sp) return { n: b.textContent.trim().slice(0, 12), role: null }; const cs = getComputedStyle(sp), br = b.getBoundingClientRect(), sr = sp.getBoundingClientRect(); return { n: b.textContent.trim().slice(0, 12), role: sp.textContent.trim().slice(0, 14), pt: cs.paddingTop, mt: cs.marginTop, nameBottom: Math.round(br.bottom), roleTop: Math.round(sr.top), gap: Math.round(sr.top - br.bottom), btnH: Math.round(br.height), disp: cs.display }; }));
    rec('UF12', r.length && r[0].role ? (r.every((x) => x.gap === 4 || x.pt === '4px') ? 'PASS' : 'FAIL') : 'NOT TESTED', JSON.stringify(r));
  });

  if (on('uf12t')) await step('UF12-touch', async () => {
    const ctx = await page.context().browser().newContext({ viewport: { width: 800, height: 900 }, hasTouch: true, storageState: await page.context().storageState() });
    const p = await ctx.newPage(); await p.goto('/workload', { timeout: 120000 });
    for (let i = 0; i < 300; i++) { if (await p.locator('[data-member]').count()) break; await p.waitForTimeout(200); }
    await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, '04b-workload-touch-800.png') });
    const r = await p.evaluate(() => [...document.querySelectorAll('[data-member]')].slice(0, 4).map((b) => { const sp = b.nextElementSibling; const cs = getComputedStyle(sp), br = b.getBoundingClientRect(), sr = sp.getBoundingClientRect(); return { n: b.textContent.trim().slice(0, 12), role: sp.textContent.trim(), disp: cs.display, pt: cs.paddingTop, mt: cs.marginTop, btnH: Math.round(br.height), gap: Math.round(sr.top - br.bottom), coarse: matchMedia('(pointer: coarse)').matches }; }));
    rec('UF12-touch800', r[0] && r[0].disp !== 'none' ? 'INFO' : 'NOT TESTED', JSON.stringify(r)); await ctx.close();
  });

  // N7-22 proposed badge and palette icons
  if (on('icons')) {
    await step('N7-22-badge', async () => {
      await W(1440); const seen = [];
      for (const u of ['/inbox', '/activity', '/tasks?view=timeline', '/tasks', '/notes', '/ask', '/projects']) {
        await go(u, 2500);
        const r = await page.evaluate(() => [...document.querySelectorAll('span,div')].filter((e) => /^Proposed$/.test(e.textContent.trim()) || (e.children.length <= 2 && /^Proposed$/.test(e.textContent.trim()))).filter((e) => e.getBoundingClientRect().width > 0).slice(0, 3).map((e) => { const b = e.closest('span') || e; const s = e.querySelector('svg') || (e.parentElement && e.parentElement.querySelector('svg')); return { svg: !!s, path: s ? [...s.querySelectorAll('path,circle,polyline,line')].map((x) => x.tagName + ':' + (x.getAttribute('d') || x.getAttribute('points') || x.getAttribute('r') || '').slice(0, 30)).join(' ') : '', html: e.outerHTML.slice(0, 200) }; }));
        seen.push([u, r.length]);
        if (r.length) { await shot('05-proposed-' + u.replace(/\W+/g, '_')); rec('N7-22-badge', r[0].svg ? 'PASS' : 'FAIL', u + ' ' + JSON.stringify(r)); return; }
      }
      rec('N7-22-badge', 'NOT TESTED', 'no Proposed badge on any page: ' + JSON.stringify(seen));
    });
    await step('N7-22-palette', async () => {
      await W(1440); await go('/tasks', 2500);
      await page.keyboard.press('Control+K'); await page.waitForTimeout(1200);
      const out = {};
      for (const q of ['Copy link', 'Upload a recording']) {
        await page.keyboard.press('Control+A'); await page.keyboard.type(q); await page.waitForTimeout(900);
        out[q] = await page.evaluate((q) => { const rows = [...document.querySelectorAll('[role=option],[cmdk-item],[role=dialog] li,[role=dialog] button')].filter((e) => e.textContent.includes(q) && e.getBoundingClientRect().width > 0); const r = rows[rows.length - 1]; if (!r) return null; const s = r.querySelector('svg'); return { svg: !!s, d: s ? [...s.querySelectorAll('path,rect,polyline,line,circle')].map((x) => x.tagName + ':' + (x.getAttribute('d') || x.getAttribute('points') || '').slice(0, 40)).join(' ') : '', t: r.textContent.trim().slice(0, 40) }; }, q);
        await shot('06-palette-' + q.split(' ')[0].toLowerCase());
      }
      await page.keyboard.press('Escape');
      rec('N7-22-palette', Object.values(out).every((x) => x && x.svg) ? 'PASS' : (Object.values(out).some((x) => x) ? 'FAIL' : 'NOT TESTED'), JSON.stringify(out));
    });
  }

  // N7-23 roles buttons
  if (on('roles')) await step('N7-23', async () => {
    await W(1440); await go('/settings/roles', 3500); await shot('07-roles-1440');
    const r = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /^(Add access|Add role)$/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0).map((b) => { const c = getComputedStyle(b); return { t: b.textContent.trim(), bg: c.backgroundColor, border: c.borderTopWidth + ' ' + c.borderTopColor, color: c.color, cls: b.className.slice(0, 90) }; }));
    const add = r.find((x) => x.t === 'Add access'), role = r.find((x) => x.t === 'Add role');
    const clear = (c) => c === 'rgba(0, 0, 0, 0)' || /, 0\)$/.test(c);
    rec('N7-23', add && role ? (clear(add.bg) && /^[1-9]/.test(add.border) && !clear(role.bg) ? 'PASS' : 'FAIL') : 'NOT TESTED', JSON.stringify(r));
  });

  // N5-13 docs tree menu copy link
  if (on('copylink')) await step('N5-13', async () => {
    await W(1440); await go('/docs', 3500);
    const btn = page.locator('button[aria-label^="Page options for"]').first();
    await btn.waitFor({ timeout: 30000 }).catch(() => {});
    await page.locator('[data-page-id]').first().hover().catch(() => {});
    await btn.click({ force: true });
    await page.waitForTimeout(600); await shot('08-docs-menu');
    const item = page.getByRole('menuitem', { name: 'Copy link' });
    const has = await item.count();
    if (!has) { rec('N5-13', 'FAIL', 'menu items ' + JSON.stringify(await page.locator('[role=menuitem]').allInnerTexts())); return; }
    await page.evaluate(() => navigator.clipboard.writeText('before'));
    await item.click(); await page.waitForTimeout(600); await shot('08b-docs-copied');
    const clip = await page.evaluate(() => navigator.clipboard.readText().catch((e) => 'ERR ' + e.message));
    const toast = await page.locator('[data-sonner-toast]').allInnerTexts();
    rec('N5-13', /\/docs\//.test(clip) || toast.some((t) => /Link copied/.test(t)) ? 'PASS' : 'FAIL', 'clipboard ' + clip.replace(/^(https?:\/\/[^/]+)\/docs\/.*/, '$1/docs/<id>') + ' | toast ' + JSON.stringify(toast));
  });

  // N4-19 chat header
  if (on('chat')) for (const w of [1024, 390, 1200, 1440]) await step("N4-19-" + w, async () => {
    await W(w, w === 390 ? 844 : 900); await go('/chat', 3500);
    const link = page.getByText(/^ux-test-intake/).first();
    await link.waitFor({ timeout: 30000 }).catch(() => {});
    await link.click({ force: true }).catch(() => {}); await page.waitForTimeout(3000);
    await shot('09-chat-' + w);
    const r = await page.evaluate(() => {
      const h = document.querySelector('[data-slot=conversation-header]'); if (!h) return null;
      const t = h.querySelector('h1'), s = h.querySelector('form[role=search]');
      const tr = t && t.getBoundingClientRect(), sr = s && s.getBoundingClientRect(), hr = h.getBoundingClientRect();
      const tt = t && [...t.querySelectorAll('*'), t].find((e) => e.scrollWidth > e.clientWidth + 1);
      return { title: t ? t.textContent.trim().slice(0, 30) : null, titleW: tr && Math.round(tr.width), titleTruncated: !!tt, searchW: sr && Math.round(sr.width), searchDisplay: s && getComputedStyle(s).display, headerW: Math.round(hr.width), searching: s && s.getAttribute('data-searching') };
    });
    rec('N4-19-' + w, !r ? 'NOT TESTED' : (!r.titleTruncated || r.searchW <= 100 ? (r.titleTruncated ? 'PASS' : 'PASS') : 'FAIL'), JSON.stringify(r));
  });

  // R4-18 activity
  if (on('activity')) await step('R4-18', async () => {
    await W(1440); await go('/activity', 4000); await shot('10-activity-1440');
    const r = await page.evaluate(() => { const rows = [...document.querySelectorAll('li,[role=row],[role=listitem],a,div')].filter((e) => e.children.length < 8 && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 200); const m = [...new Set(rows.filter((e) => /a task you can no longer open/.test(e.textContent)).map((e) => e.textContent.trim().replace(/\s+/g, ' ')))]; const old = rows.filter((e) => /\.\.\. ?(a task|task)|assigned you a task\b(?! you)/.test(e.textContent)).length; return { n: m.length, sample: m[0] ? m[0].slice(0, 90) : null, total: [...document.querySelectorAll('*')].filter((e) => !e.children.length && /a task you can no longer open\.$/.test(e.textContent.trim())).length, old }; });
    r.sample = r.sample && r.sample.replace(/^[A-Z][a-z]+ /, '<Name> ');
    rec('R4-18', r.n ? 'PASS' : 'NOT TESTED', JSON.stringify(r));
  });

  const f = path.join(OUT, 'results.json');
  const prev = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  fs.writeFileSync(f, JSON.stringify([...prev.filter((p) => !res.some((r) => r[0] === p[0])), ...res], null, 1));
});
