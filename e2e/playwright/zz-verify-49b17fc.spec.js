// Verify build 49b17fc on the Pi, layout part. Run: sh e2e/playwright/run.sh owner zz-verify-49b17fc
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify4');
fs.mkdirSync(OUT, { recursive: true });
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 900)]); console.log('V4', id, r, String(note).slice(0, 900)); };

test('verify 49b17fc layout', async ({ page }) => {
  test.setTimeout(1_500_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const go = async (u, q) => { await page.goto(u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto('/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  const only = process.env.ONLY || '';
  const on = (k) => !only || only.split(',').includes(k);

  if (on('deploy')) {
    await go('/settings', 1500);
    const sha = await page.evaluate(() => (document.body.innerText.match(/[0-9a-f]{7}/g) || []).join(',') + ' | ' + [...document.scripts].map((s) => s.src).filter((s) => /index-.*\.js/.test(s)).join(','));
    rec('0-deploy', 'INFO', sha); await shot('00-settings');
  }

  // R4-01 with a key result panel open
  const openPanel = async () => {
    await go('/objectives', 2500);
    await page.locator('[data-result]').first().waitFor({ timeout: 60000 }).catch(() => {});
    const row = page.locator('[data-result]').filter({ hasText: /No value yet/ }).first();
    await row.locator('button,a,span').filter({ hasText: /\w{4}/ }).first().click(); await page.waitForTimeout(3000);
  };
  if (on('kr')) for (const [w, tag] of [[1440, '1440'], [1024, '1024'], [390, '390']]) {
    await step('R4-01-' + tag, async () => {
      await W(w, w === 390 ? 844 : 900); await openPanel(); await shot('02-kr-panel-' + tag);
      const g = await page.evaluate(() => {
        const rg = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); };
        const leaves = (root) => [...root.querySelectorAll('*')].filter((x) => !x.children.length && x.textContent.trim() && x.getBoundingClientRect().width > 0);
        const rows = [...document.querySelectorAll('[data-result]')].filter((r) => r.getBoundingClientRect().width > 0).map((r) => {
          const c = r.querySelector('[data-col="actual"]'); const t = leaves(r)[0]; const v = c ? leaves(c)[0] : null;
          if (!t || !v) return { t: '?', gap: null };
          const tb = t.getBoundingClientRect(), tt = rg(t), vt = rg(v); const titleRight = Math.min(tb.right, tt.right);
          const sameLine = Math.abs((tb.top + tb.bottom) / 2 - (vt.top + vt.bottom) / 2) < 12;
          return { t: t.textContent.trim().slice(0, 22), v: v.textContent.trim().slice(0, 14), titleRight: Math.round(titleRight), valueLeft: Math.round(vt.left), gap: sameLine ? Math.round(vt.left - titleRight) : null, stacked: !sameLine };
        });
        const lab = (re) => [...document.querySelectorAll('*')].filter((e) => !e.children.length && re.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).map((e) => { const r = rg(e); return { t: e.textContent.trim(), l: Math.round(r.left), r: Math.round(r.right), top: Math.round(r.top) }; }).sort((a, b) => a.top - b.top);
        return { rows, panel: !!document.querySelector('[role=dialog],aside,[data-panel]'), setBy: lab(/^Set by$/i), owner: lab(/^Owner$/i) };
      });
      const gaps = g.rows.filter((x) => x.gap !== null), stacked = g.rows.filter((x) => x.stacked).length;
      const minGap = gaps.length ? Math.min(...gaps.map((x) => x.gap)) : null;
      rec('R4-01-kr-gap-' + tag, gaps.length ? (minGap >= 8 ? 'PASS' : 'FAIL') : (stacked ? 'PASS' : 'NOT TESTED'), 'panel element ' + g.panel + ', side-by-side rows ' + gaps.length + ', stacked rows ' + stacked + ', min gap ' + minGap + ' px, tightest ' + JSON.stringify(gaps.sort((a, b) => a.gap - b.gap).slice(0, 4)));
      const s = g.setBy[0], o = g.owner[0];
      rec('R4-01-setby-owner-' + tag, s && o ? (s.r <= o.l || o.r <= s.l || s.top !== o.top ? 'PASS' : 'FAIL') : (o ? 'PASS' : 'NOT TESTED'), 'Set by ' + (s ? 'x ' + s.l + '-' + s.r + ' top ' + s.top : 'header hidden or absent') + ' | Owner ' + (o ? 'x ' + o.l + '-' + o.r + ' top ' + o.top : 'header absent'));
    });
  }

  // R4-13 at 390 inbox tabs
  if (on('inbox')) await step('R4-13', async () => {
    await W(390, 844); await go('/inbox?tab=tickets', 2500);
    const tabs = page.locator('[role=tab]');
    const n = await tabs.count();
    const names = await tabs.allInnerTexts();
    rec('R4-13-tabs-found', n ? 'INFO' : 'FAIL', JSON.stringify(names.map((t) => t.trim().slice(0, 20))));
    const act = () => page.evaluate(() => { const a = document.querySelector('[role=tab][aria-selected="true"],[role=tab][data-state=active],[role=tab][aria-current]'); if (!a) return null; const r = a.getBoundingClientRect(); return { t: a.textContent.trim().slice(0, 20), left: Math.round(r.left), right: Math.round(r.right), vw: innerWidth }; });
    for (let i = 0; i < Math.min(n, 8); i++) {
      await tabs.nth(i).click();
      for (let k = 0; k < 40; k++) { await page.waitForTimeout(500); if (!(await page.locator('main .animate-pulse,[class*=skeleton]').count())) break; }
      await page.waitForTimeout(800);
      const m = await act();
      rec('R4-13-active-' + i + '-' + names[i].trim().slice(0, 12).replace(/\s+/g, '_'), m && m.left >= 0 && m.right <= 390 ? 'PASS' : 'FAIL', JSON.stringify(m));
      await shot('20-inbox-tab' + i + '-390');
    }
  });

  // R4-16 activity tabs at 390
  if (on('activity')) await step('R4-16', async () => {
    await W(390, 844); await go('/activity', 2500); await shot('23-activity-390');
    const t = await page.evaluate(() => [...document.querySelectorAll('button,[role=tab],a')].filter((e) => /^(All|Unread|Mentions)/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top < 250).map((e) => ({ t: e.textContent.trim().slice(0, 12), w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) })));
    rec('R4-16-activity-tabs-390', ['All', 'Unread', 'Mentions'].every((k) => t.some((x) => x.t.startsWith(k) && x.h >= 44)) ? 'PASS' : 'FAIL', JSON.stringify(t));
  });

  // R4-17 count badge font sizes
  const badges = () => page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return !e.children.length && /^\d{1,3}\+?$/.test(e.textContent.trim()) && r.width > 0 && r.width < 48 && r.height < 36; }).map((e) => { const a = e.closest('nav,aside,header,main,[role=tablist]'); const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), fs: parseFloat(getComputedStyle(e).fontSize), in: (a ? a.tagName.toLowerCase() : 'body') + (a?.getAttribute('aria-label') ? ':' + a.getAttribute('aria-label').slice(0, 14) : ''), x: Math.round(r.left), y: Math.round(r.top) }; }));
  if (on('badge')) for (const [w, u, tag] of [[1440, '/activity', 'activity-1440'], [1440, '/inbox?tab=tickets', 'inbox-1440'], [390, '/activity', 'activity-390'], [390, '/inbox?tab=tickets', 'inbox-390'], [390, '/', 'home-390-dock']]) {
    await step('R4-17-' + tag, async () => {
      await W(w, w === 390 ? 844 : 900); await go(u, 3500); await shot('24-badges-' + tag);
      const b = await badges(), small = b.filter((x) => x.fs < 12);
      rec('R4-17-' + tag, b.length ? (small.length ? 'FAIL' : 'PASS') : 'NOT TESTED', 'badges ' + b.length + ', under 12 px: ' + JSON.stringify(small) + ', sizes ' + JSON.stringify(b.slice(0, 12).map((x) => x.in + ' ' + x.t + ' ' + x.fs)));
    });
  }

  // R4-04 docs chips
  if (on('docs')) await step('R4-04', async () => {
    await W(1440); await go('/docs', 3000); await shot('07-docs-1440');
    const chips = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^Meridian/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).map((e) => {
      const p = e.parentElement; const chip = (p && /rounded|chip|badge|px-/.test(p.className) && p.getBoundingClientRect().height < 40) ? p : e;
      let cl = chip.parentElement; while (cl && getComputedStyle(cl).overflowX === 'visible') cl = cl.parentElement;
      const r = chip.getBoundingClientRect(), c = cl ? cl.getBoundingClientRect() : null;
      return { t: e.textContent.trim().slice(0, 40), chipW: Math.round(r.width), chipRight: Math.round(r.right), clipRight: c ? Math.round(c.right) : null, scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, truncated: e.scrollWidth > e.clientWidth, clippedByParent: c ? r.right > c.right + 0.5 : false, textOverflow: getComputedStyle(e).textOverflow };
    }));
    rec('R4-04-docs-chips', chips.length ? (chips.every((c) => !c.truncated && !c.clippedByParent && !/\.\.\.|\u2026/.test(c.t)) ? 'PASS' : 'FAIL') : 'NOT TESTED', JSON.stringify(chips));
  });

  // Regression: Actual numbers end at one x
  if (on('actual')) await step('reg-actual-x', async () => {
    await W(1440); await go('/objectives', 3500); await shot('08-objectives');
    const m = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('[data-result]')].filter((e) => e.getBoundingClientRect().width > 0);
      const actual = rows.map((r) => { const c = r.querySelector('[data-col="actual"]'); const l = c && [...c.querySelectorAll('*')].find((x) => !x.children.length && x.textContent.trim()); if (!l) return null; const rg = document.createRange(); rg.selectNodeContents(l); const t = l.textContent.trim(); return { x: Math.round(rg.getBoundingClientRect().right), num: /^[\d.,]+$/.test(t) || t === 'No value yet', t: t.slice(0, 12) }; });
      return { n: rows.length, actual };
    });
    const nums = m.actual.filter((a) => a && a.num), ends = new Set(nums.map((a) => a.x));
    rec('reg-actual-x', m.n > 0 && ends.size === 1 ? 'PASS' : 'FAIL', 'rows ' + m.n + ', number or "No value yet" cells ' + nums.length + ', right x ' + JSON.stringify([...ends]) + ', other cells ' + JSON.stringify(m.actual.filter((a) => !a || !a.num).slice(0, 4)));
  });
  fs.writeFileSync(path.join(OUT, 'results-layout.json'), JSON.stringify(res, null, 1));
});
