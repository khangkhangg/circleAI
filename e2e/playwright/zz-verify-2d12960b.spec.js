// Verify build 2d12960 on the Pi, part B (round 4 layout and behaviour). Read only. Run: sh e2e/playwright/run.sh owner zz-verify-2d12960b
const fs = require('fs'), path = require('path');
const { test, signInAs } = require('./helpers');
const BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-28-verify3');
fs.mkdirSync(OUT, { recursive: true });
const res = [];
const rec = (id, r, note) => { res.push([id, r, String(note).slice(0, 600)]); console.log('V3B', id, r, String(note).slice(0, 600)); };

test('verify 2d12960 B', async ({ page }) => {
  test.setTimeout(1_200_000);
  page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
  const go = async (u, q) => { await page.goto(BASE + u, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(q ?? 1500); };
  const step = async (n, fn) => { try { await fn(); } catch (e) { rec(n, 'FAIL', 'ERROR ' + String(e.message).split('\n')[0]); } };
  const W = (w, h = 900) => page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + '/', { timeout: 120000 });
  if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(BASE + '/', { timeout: 120000 });

  // gap and panel measures shared by UI13 / R4-01 / UJ5
  const objPanel = async (w, tag) => {
    await W(w); await go('/objectives', 2500);
    await page.locator('[data-objective]').first().waitFor({ timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await page.evaluate(() => { window.__ls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: 'layout-shift', buffered: false }); });
    // pick the first objective that shows a key results count above 0 if possible
    const heads = page.locator('[data-objective] h2,[data-objective] h3,[data-objective] header');
    await heads.first().click(); await page.waitForTimeout(2500);
    const ls = await page.evaluate(() => Math.round(window.__ls * 1000) / 1000);
    await shot('16-objective-panel-' + tag);
    return ls;
  };
  for (const [w, tag] of [[1440, '1440'], [390, '390']]) {
    await step('UI13-' + tag, async () => {
      const ls = await objPanel(w, tag);
      rec('UI13-layout-shift-' + tag, ls <= 0.1 ? 'PASS' : 'FAIL', 'layout-shift sum ' + ls + ' (limit 0.1)');
    });
    await step('R4-01-' + tag, async () => {
      const g = await page.evaluate(() => {
        const nv = [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^No value yet$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0);
        return nv.slice(0, 6).map((e) => {
          let r = e, title = null;
          for (let i = 0; i < 5 && r; i++, r = r.parentElement) {
            const leaves = [...r.querySelectorAll('*')].filter((x) => !x.children.length && x !== e && x.textContent.trim().length > 6 && x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().top < e.getBoundingClientRect().bottom && x.getBoundingClientRect().bottom > e.getBoundingClientRect().top);
            if (leaves.length) { title = leaves.sort((a, b) => b.textContent.length - a.textContent.length)[0]; break; }
          }
          const tr = title?.getBoundingClientRect(), er = e.getBoundingClientRect();
          return title ? { t: title.textContent.trim().slice(0, 25), titleRight: Math.round(tr.right), nvLeft: Math.round(er.left), gap: Math.round(er.left - tr.right), cut: title.scrollWidth > title.clientWidth } : null;
        });
      });
      await shot('02-kr-panel-' + (w === 1440 ? '1440' : '390'));
      const ok = g.length && g.every((x) => x && x.gap >= 8);
      rec('R4-01-kr-gap-' + tag, g.length ? (ok ? 'PASS' : 'FAIL') : 'NOT TESTED', 'gap titles to "No value yet" (px, needs 8+): ' + JSON.stringify(g));
    });
    await step('UJ5-' + tag, async () => {
      const l = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /^Link$/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0).map((b) => { const r = b.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); }));
      rec('UJ5-link-button-' + tag, l.length ? (l.every((s) => +s.split('x')[1] >= 32) ? 'PASS' : 'FAIL') : 'NOT TESTED', 'Link button sizes ' + JSON.stringify(l) + ' (needs height 32+)');
    });
  }
  await W(1440);

  // R4-02 crumb at 390, R4-14 behaviour at 1440
  await step('R4-02', async () => {
    await W(390, 844);
    for (const [u, re, tag] of [['/check-in', /My OKRs/, 'checkin'], ['/inbox?tab=tickets', /^Tasks$|Inbox/, 'inbox'], ['/decisions', /Tasks/, 'decisions']]) {
      await go(u, 1500);
      const c = await page.evaluate((src) => { const re = new RegExp(src); return [...document.querySelectorAll('a,button')].filter((e) => re.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top < 120).map((e) => Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height) + ' ' + e.textContent.trim().slice(0, 20)); }, re.source);
      await shot('05-crumb-' + tag + '-390');
      rec('R4-02-crumb-' + tag, tag === 'checkin' ? (c.length && c.every((s) => +s.split('x')[1].split(' ')[0] >= 44) ? 'PASS' : 'FAIL') : 'INFO', JSON.stringify(c));
    }
  });
  await step('R4-04', async () => {
    await W(1440); await go('/docs', 2500);
    const chips = await page.evaluate(() => {
      const g = [...document.querySelectorAll('*')].filter((e) => !e.children.length && /^General$/.test(e.textContent.trim()));
      const row = g[0]?.closest('section,li,div[class*="border"],div');
      const sc = (row?.parentElement ?? document.body);
      return [...sc.querySelectorAll('span,a,button')].filter((e) => !e.children.length && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 40 && /rounded|chip|badge/.test(e.className + ' ' + (e.parentElement?.className ?? ''))).slice(0, 12).map((e) => ({ t: e.textContent.trim(), w: Math.round(e.getBoundingClientRect().width), cut: e.scrollWidth > e.clientWidth, title: e.getAttribute('title') }));
    });
    await shot('07-docs-1440');
    rec('R4-04-docs-chips', chips.length ? (chips.every((c) => !c.cut && !/…|\.\.\.$/.test(c.t)) ? 'PASS' : 'FAIL') : 'NOT TESTED', 'chips ' + JSON.stringify(chips) + ' (judge picture 07-docs-1440)');
  });
  await step('R4-13/23', async () => {
    await W(390, 844);
    for (const [u, tag] of [['/inbox?tab=tickets', 'inbox-tickets'], ['/decisions', 'decisions'], ['/workload', 'workload']]) {
      await go(u, 2000);
      const m = await page.evaluate(() => {
        const scr = [...document.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e); return /auto|scroll/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().width > 100 && e.getBoundingClientRect().top < 300; });
        const bars = scr.map((e) => ({ tag: e.tagName, cls: String(e.className).slice(0, 40), bar: e.offsetHeight - e.clientHeight, noScrollbarCls: /no-scrollbar/.test(e.className), top: Math.round(e.getBoundingClientRect().top) }));
        const act = [...document.querySelectorAll('[aria-selected="true"],[role=tab][aria-current],button[aria-current="page"]')].filter((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top < 300)[0];
        const ar = act?.getBoundingClientRect();
        return { bars, act: act ? { t: act.textContent.trim().slice(0, 30), left: Math.round(ar.left), right: Math.round(ar.right) } : null };
      });
      await shot('20-' + tag + '-390');
      if (tag === 'inbox-tickets') rec('R4-13-active-tab-visible', m.act && m.act.left >= 0 && m.act.right <= 390 ? 'PASS' : 'FAIL', JSON.stringify(m.act));
      rec('R4-23-scrollbar-' + tag, m.bars.every((b) => b.bar <= 1) ? 'PASS' : 'FAIL', 'scroll strips (bar px under tabs): ' + JSON.stringify(m.bars));
    }
  });
  await step('R4-16/17', async () => {
    await W(390, 844); await go('/activity', 2500);
    const m = await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('button,[role=tab],a')].filter((e) => /^(All|Unread|Mentions)\b/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().top < 250).map((e) => e.textContent.trim().slice(0, 12) + ' ' + Math.round(e.getBoundingClientRect().height));
      const sizes = {}; document.querySelectorAll('main *').forEach((e) => { if (e.children.length || !e.textContent.trim() || e.getBoundingClientRect().width === 0) return; const f = getComputedStyle(e).fontSize; sizes[f] = (sizes[f] ?? 0) + 1; });
      return { tabs, sizes };
    });
    await shot('23-activity-390');
    rec('R4-16-activity-tabs-390', m.tabs.length && m.tabs.every((t) => +t.split(' ').pop() >= 44) ? 'PASS' : 'FAIL', JSON.stringify(m.tabs));
    rec('R4-17-activity-font', !Object.keys(m.sizes).some((s) => parseFloat(s) < 12) ? 'PASS' : 'FAIL', 'font sizes in use (count) ' + JSON.stringify(m.sizes));
  });
  await step('R4-21', async () => {
    await W(1440); await go('/zz-no-such-page', 1500);
    const h = await page.evaluate(() => [...document.querySelectorAll('h1')].map((e) => e.textContent.trim()));
    await shot('17-notfound-1440');
    rec('R4-21-notfound-h1', h.length === 1 ? 'PASS' : 'FAIL', 'h1 ' + JSON.stringify(h));
  });

  // behaviour
  await step('R4-14', async () => {
    await W(1440); await go('/inbox?tab=tickets', 3000);
    const row = page.locator('[data-ticket], [role=row], [role=listitem], li').filter({ hasText: /./ }).first();
    const cand = page.locator('main button, main a, main li').filter({ hasText: /#\d+|TKT|ticket/i }).first();
    const target = (await cand.count()) ? cand : row;
    await target.click(); await page.waitForTimeout(2500);
    const u1 = page.url(); await shot('21-ticket-open-1440');
    await page.reload({ waitUntil: 'load' }); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(3000);
    const u2 = page.url(); await shot('21-ticket-reload-1440');
    const open = await page.evaluate(() => !!document.querySelector('[role=dialog],aside,[data-ticket-detail]') && /Reply|Resolve|Close|Status|Assign/i.test(document.body.innerText));
    rec('R4-14-ticket-in-url', /[?&]ticket=/.test(u1) && /[?&]ticket=/.test(u2) && open ? 'PASS' : 'FAIL', 'after open ' + u1 + ' ; after reload ' + u2 + '; detail visible ' + open + ' (judge picture)');
  });
  await step('R4-22', async () => {
    await go('/', 1500); await page.keyboard.press('Control+k'); await page.waitForTimeout(1200);
    const t = await page.evaluate(() => { const d = document.querySelector('[role=dialog],[cmdk-root]'); const rows = [...(d?.querySelectorAll('[role=option],[cmdk-item],li') ?? [])].map((e) => e.innerText.replace(/\n/g, ' | ')); return rows.filter((r) => /Inbox/.test(r)); });
    await shot('11-palette-1440');
    rec('R4-22-palette-inbox', t.length && t.every((r) => !/G then A|G A\b/i.test(r)) ? 'PASS' : (t.length ? 'FAIL' : 'NOT TESTED'), JSON.stringify(t));
    await page.keyboard.press('Escape');
  });
  await step('R4-06', async () => {
    await go('/settings', 2000);
    const m = await page.evaluate(() => ({ btn: [...document.querySelectorAll('button')].some((b) => /Choose logo/.test(b.textContent)), hint: /Backups are off\. Ask whoever runs the server to turn them on\./.test(document.body.innerText), raw: /No file chosen|Choose File/.test(document.body.innerText) }));
    await shot('08-settings-1440');
    rec('R4-06-settings', m.btn && m.hint && !m.raw ? 'PASS' : 'FAIL', JSON.stringify(m));
  });
  await step('R4-09', async () => {
    await go('/projects', 5000);
    const m = await page.evaluate(() => { const t = document.body.innerText; return { header: (t.match(/(\d[\d,]*) projects/) || [])[0], badge: (t.match(/All projects\s*(\d[\d,]*)/) || [])[0], showing: (t.match(/Showing \d+ of \d+/) || [])[0] }; });
    await shot('15-projects-1440');
    const hn = (m.header || '').replace(/\D/g, ''), bn = (m.badge || '').replace(/\D/g, '');
    rec('R4-09-badge-equals-total', hn && hn === bn ? 'PASS' : 'FAIL', JSON.stringify(m));
  });
  await step('UF20', async () => {
    await W(1440); await go('/tasks?view=mine', 4000);
    // the week strip loaded first; now open Workload from the nav without a reload
    const link = page.getByRole('link', { name: /Workload/ }).first();
    const t0 = Date.now(); let s = null;
    await link.click();
    for (let i = 0; i < 160; i++) { if (await page.locator('button[data-member]').count()) { s = (Date.now() - t0) / 1000; break; } await page.waitForTimeout(100); }
    await shot('13-workload-1440');
    rec('UF20-workload-rows', s !== null && s <= 3 ? 'PASS' : 'FAIL', 'member rows after ' + s + ' s from the click (limit 3 s; was 15.2 s)');
  });
  fs.writeFileSync(path.join(OUT, 'results-B.json'), JSON.stringify(res, null, 1));
});
