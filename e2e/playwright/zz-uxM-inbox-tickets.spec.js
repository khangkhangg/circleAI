// UX test 2026-12-26: Inbox and the Tickets tab with its ticket peek. Run: sh e2e/playwright/run.sh zz-uxM-inbox-tickets -g seed | -g measure | -g clean
// Own data is named "UX test 2026-12-26 ..." and the form is deleted by "clean". Members are @example.test, so no mail leaves.
const fs = require('fs'), path = require('path');
const { test, signInAs, go, tmp } = require('./helpers');
const DAY = '2026-12-26', OUT = path.join(tmp, 'inbox-shots'), IDS = path.join(OUT, 'ids.json');
fs.mkdirSync(OUT, { recursive: true });
const ids = () => (fs.existsSync(IDS) ? JSON.parse(fs.readFileSync(IDS, 'utf8')) : {});
const out = {};
const log = (k, v) => { out[k] = v; console.log('M', k, JSON.stringify(v)); fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(out, null, 1)); };

async function api(p, m, u, b) {
  for (let i = 0; i < 5; i++) {
    const r = await p.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined });
      const t = await res.text(); let j = null; try { j = JSON.parse(t); } catch {}
      return { status: res.status, json: j, text: t };
    }, [m, u, b]);
    if ([429, 503].includes(r.status)) { await p.waitForTimeout(8000 * (i + 1)); continue; }
    return r;
  }
}

const MEASURE = (kind) => {
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const up = (e, ok) => { while (e && e !== document.body && !ok(e)) e = e.parentElement; return e && e !== document.body ? e : null; };
  let root;
  if (kind === 'main') root = document.querySelector('main') || document.body;
  else if (kind === 'panel') root = up([...document.querySelectorAll('button')].find((b) => ['Close panel', 'Close'].includes(b.getAttribute('aria-label')) && vis(b)), (e) => e.getBoundingClientRect().height > 300);
  if (!root) return { none: kind };
  const cs = (e) => getComputedStyle(e), R = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const all = [root, ...root.querySelectorAll('*')].filter(vis);
  const tx = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const u = (a) => [...new Set(a)].sort((x, y) => parseFloat(x) - parseFloat(y));
  const touch = matchMedia('(pointer: coarse)').matches ? 44 : 28;
  const ctl = [...root.querySelectorAll('button,[role=button],a[href],input,select,textarea,[role=tab],[role=menuitem],[role=option]')].filter(vis);
  const name = (b) => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || b.placeholder || b.value || '').trim();
  return {
    rect: R(root), touch,
    sizes: u(tx.map((e) => cs(e).fontSize)), weights: u(tx.map((e) => cs(e).fontWeight)),
    durs: u(all.flatMap((e) => [cs(e).transitionDuration, cs(e).animationDuration]).flatMap((s) => s.split(', ')).filter((s) => s !== '0s')),
    ease: u(all.flatMap((e) => cs(e).transitionTimingFunction.split(/, (?=[a-z])/))).filter((s) => s !== 'ease').slice(0, 4),
    shadows: u(all.map((e) => cs(e).boxShadow).filter((s) => s !== 'none' && !/^rgba\(0, 0, 0, 0\)/.test(s))).map((s) => s.slice(0, 60)).slice(0, 4),
    radii: u(all.map((e) => cs(e).borderTopLeftRadius)),
    tinted: u(all.map((e) => cs(e).backgroundColor).filter((c) => c !== 'rgba(0, 0, 0, 0)')).slice(0, 10),
    small: ctl.filter((b) => R(b)[2] < touch || R(b)[3] < touch).map((b) => [name(b).slice(0, 22), R(b)[2], R(b)[3]]).slice(0, 14),
    smallCount: ctl.filter((b) => R(b)[2] < touch || R(b)[3] < touch).length, controls: ctl.length,
    unnamed: ctl.filter((b) => !name(b)).length,
    selects: root.querySelectorAll('select').length, spinners: root.querySelectorAll('[class*=animate-spin]').length,
    overflow: [root.scrollWidth, root.clientWidth], docOverflow: [document.documentElement.scrollWidth, innerWidth],
    heads: [...root.querySelectorAll('h1,h2,h3')].slice(0, 6).map((h) => [h.tagName, h.textContent.trim().slice(0, 26), cs(h).fontSize, cs(h).fontWeight]),
    kbd: root.querySelectorAll('kbd').length, bodyText: root.innerText.replace(/\s+/g, ' ').slice(0, 700),
  };
};
const FOCUS = () => { const a = document.activeElement, c = getComputedStyle(a); return { el: a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 24), outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor.slice(0, 24), shadow: c.boxShadow.slice(-48) }; };

async function ctxFor(browser, w, h) {
  const touch = w < 500;
  const c = await browser.newContext({ storageState: NOSTATE, viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const p = await c.newPage(); p.on('dialog', (d) => d.dismiss().catch(() => {})); return [c, p];
}

test.describe.configure({ mode: 'serial' });

const NOSTATE = { cookies: [], origins: [] };
test('seed', async ({ browser }) => {
  test.setTimeout(300000);
  const page = await (await browser.newContext({ storageState: NOSTATE })).newPage();
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await signInAs(page, 'owner');
  const ws = (await api(page, 'GET', '/api/v1/workspaces')).json[0].id, AI = `/ai/workspaces/${ws}`;
  let proj = [];
  for (let cur = '', i = 0; i < 20; i++) {
    const r = (await api(page, 'GET', `/api/v1/workspaces/${ws}/projects?limit=100${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json;
    proj.push(...r.items); if (!r.next_cursor) break; cur = r.next_cursor;
  }
  const pid = (proj.find((p) => p.name === 'Roles test 2026-12-17') || proj[0]).id;
  const form = (await api(page, 'POST', `${AI}/projects/${pid}/intake`, { title: `UX test ${DAY} inbox form`, kind: 'bug', access: 'members', fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', options: ['Low', 'Medium', 'High', 'Blocker'], required: true }], post_to: undefined })).json;
  log('form', { id: form && form.id, status: form && form.code });
  const m = await signInMember(page);
  const mk = async (title, severity, description) => (await api(m, 'POST', `${AI}/intake/${form.id}/tickets`, { title, description, answers: { severity } }));
  const t1 = await mk(`UX test ${DAY} short ticket`, 'Blocker', 'UX test, first ticket. Download button spins forever.\nSecond line of the description.');
  const t2 = await mk(`UX test ${DAY} a very long ticket title that should be cut by the list row and wrapped or cut in the peek header so nothing overlaps its neighbour`, 'Low', 'UX test, long title.');
  const t3 = await mk(`UX test ${DAY} third ticket`, 'Medium', 'UX test, third.');
  const t4 = await mk(`UX test ${DAY} fourth ticket`, 'High', 'UX test, fourth.');
  fs.writeFileSync(IDS, JSON.stringify({ ws, AI, pid, form: form.id, t: [t1, t2, t3, t4].map((t) => t.json && (t.json.id || t.json)), st: [t1, t2, t3, t4].map((t) => t.status) }));
  log('seeded', ids());
});
async function signInMember(owner) {
  const b = owner.context().browser(); const c = await b.newContext({ storageState: NOSTATE, viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
  await signInAs(p, 'member1'); return p;
}

test('measure', async ({ browser }) => {
  test.setTimeout(3000000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const I = ids();
  for (const [w, h] of (process.env.UXM_W ? process.env.UXM_W.split(',').map((x) => [+x, +x === 390 ? 844 : +x === 1024 ? 768 : 900]) : [[1440, 900], [1024, 768], [390, 844]])) {
    const [ctx, p] = await ctxFor(browser, w, h);
    await signInAs(p, 'owner');
    const shot = (n) => p.screenshot({ path: path.join(OUT, `pw-${n}-${w}.png`) }).catch(() => {});
    const step = async (k, fn) => { try { await fn(); } catch (e) { log(k + '-ERROR', String(e.message).slice(0, 220)); } };

    await step('inbox', async () => {
      await go(p, '/inbox'); await p.waitForTimeout(2000); await shot('inbox');
      log(`inbox-main-${w}`, await p.evaluate(MEASURE, 'main'));
      const tabs = await p.evaluate(() => [...document.querySelectorAll('[role=tab]')].map((t) => [t.textContent.trim().slice(0, 18), Math.round(t.getBoundingClientRect().x), Math.round(t.getBoundingClientRect().height), t.getAttribute('aria-selected')]));
      log(`inbox-tabs-${w}`, tabs);
    });

    await step('tickets', async () => {
      await go(p, '/inbox?tab=tickets'); await p.waitForTimeout(2500); await shot('tickets-list');
      log(`tickets-main-${w}`, await p.evaluate(MEASURE, 'main'));
      log(`tickets-rows-${w}`, await p.evaluate(() => [...document.querySelectorAll('main button[id^=ticket-]')].slice(0, 8).map((b) => { const r = b.getBoundingClientRect(); const s = getComputedStyle(b); return { id: b.id, h: Math.round(r.height), w: Math.round(r.width), fs: s.fontSize, text: b.innerText.replace(/\s+/g, ' ').slice(0, 90), aria: b.getAttribute('aria-label'), cols: [...b.children].map((c) => Math.round(c.getBoundingClientRect().x)) }; })));
      log(`tickets-groups-${w}`, await p.evaluate(() => [...document.querySelectorAll('main h2')].map((h) => [h.textContent.trim().slice(0, 40), h.querySelector('button') ? 'toggle' : 'no toggle', getComputedStyle(h).fontSize])));
      log(`tickets-url-${w}`, await p.evaluate(() => location.search));
      // open one row (own ticket), then measure the peek
      await p.locator('main button[id^=ticket-]').filter({ hasText: /UX test 2026-12-26 short/ }).first().click().catch(() => {});
      await p.waitForTimeout(1200); await shot('tickets-peek');
      log(`tickets-url-open-${w}`, await p.evaluate(() => location.search));
      log(`peek-${w}`, await p.evaluate(MEASURE, 'panel'));
      log(`peek-parts-${w}`, await p.evaluate(() => ({
        crumb: !![...document.querySelectorAll('nav,ol')].find((n) => /REQ-/.test(n.textContent)), expand: !!document.querySelector('[aria-label="Expand panel"]'),
        copy: !![...document.querySelectorAll('button')].find((b) => /copy link/i.test(b.getAttribute('aria-label') || b.textContent)), nOfM: /\d+ of \d+/.test(document.body.innerText),
        footerKeys: /Keys: J and K/.test(document.body.innerText), kbd: document.querySelectorAll('kbd').length,
        accept: !!document.getElementById('ticket-accept'), btns: [...document.querySelectorAll('#ticket-accept, #ticket-reply, #ticket-duplicate')].map((e) => [e.id, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]),
        propRows: [...document.querySelectorAll('dl > div')].map((d) => [d.children[0] && d.children[0].textContent, Math.round(d.getBoundingClientRect().height), Math.round(d.children[0].getBoundingClientRect().width)]),
        editableTitle: !!document.querySelector('h2 [contenteditable], h2 input'), assigneeRow: /Assignee|Owner/.test(document.body.innerText), history: /History|Activity/.test(document.body.innerText),
      })));
      // keys: J K 2 3 are skipped on purpose, they act on the ticket
      const keys = {};
      for (const k of ['j', 'k', '/', '?', 'c', 'x', 'e', 'Enter', 'Escape']) {
        await p.keyboard.press(k); await p.waitForTimeout(450);
        keys[k] = await p.evaluate(() => ({ url: location.search, dlg: !!document.querySelector('[role=dialog]'), f: document.activeElement.tagName + ':' + (document.activeElement.id || document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').trim().slice(0, 24), peek: !!document.getElementById('ticket-reply') }));
        if (k === '?' && await p.locator('[role=dialog]').count()) { log(`tickets-help-${w}`, await p.evaluate(() => document.querySelector('[role=dialog]').innerText.replace(/\s+/g, ' ').slice(0, 500))); await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
      }
      log(`tickets-keys-${w}`, keys);
      // tab order and focus ring from the list
      await go(p, '/inbox?tab=tickets'); await p.waitForTimeout(2500);
      const tabs = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); tabs.push(await p.evaluate(FOCUS)); }
      log(`tickets-tab-${w}`, tabs);
    });

    if (w === 1440) {
      await step('decide', async () => {
        await go(p, '/inbox?tab=tickets'); await p.waitForTimeout(2500);
        const open = async (re) => { await p.locator('main button[id^=ticket-]').filter({ hasText: re }).first().click(); await p.waitForTimeout(900); };
        // accept with key 1 on the short ticket
        await open(/short ticket/);
        const before = await p.evaluate(() => document.querySelectorAll('main button[id^=ticket-]').length);
        await p.keyboard.press('1'); const t0 = Date.now();
        await p.waitForFunction(() => !!document.querySelector('[data-sonner-toast]'), null, { timeout: 8000 }).catch(() => {});
        log('accept-toast-ms', Date.now() - t0);
        log('accept-toast', await p.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]')].map((t) => t.innerText.replace(/\s+/g, ' ').slice(0, 80))));
        await p.waitForTimeout(900); await shot('after-accept');
        log('accept-after', await p.evaluate(() => ({ rows: document.querySelectorAll('main button[id^=ticket-]').length, selected: [...document.querySelectorAll('main button[id^=ticket-][aria-current=true]')].map((b) => b.innerText.replace(/\s+/g, ' ').slice(0, 40)), panelTitle: (document.querySelector('h2.text-xl') || {}).textContent, decidedHdr: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim().slice(0, 30)), undoBtn: /Undo/.test(document.body.innerText), taskLink: !![...document.querySelectorAll('a')].find((a) => /\/work\//.test(a.getAttribute('href') || '')) })), before);
        log('accept-focus', await p.evaluate(FOCUS));
        // reject needs a reply
        await open(/third ticket/);
        const rej = p.getByRole('button', { name: /Reject with reply/ });
        log('reject-disabled-empty', await rej.isDisabled());
        await p.locator('#ticket-reply').fill('UX test, not a bug. Closing.'); await rej.click(); await p.waitForTimeout(1200); await shot('after-reject');
        log('reject-toast', await p.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]')].map((t) => t.innerText.replace(/\s+/g, ' ').slice(0, 80))));
        // duplicate of the long ticket
        await open(/fourth ticket/);
        log('dup-options', await p.locator('#ticket-duplicate option').allInnerTexts().then((a) => a.map((x) => x.slice(0, 30))));
      });
      await step('slow', async () => {
        await p.route('**/intake/tickets*', async (r) => { await new Promise((x) => setTimeout(x, 3500)); r.continue(); });
        await p.goto('http://localhost:5275/inbox?tab=tickets'); await p.waitForTimeout(1200); await shot('slow-1s');
        log('slow-1s', await p.evaluate(() => ({ tabs: document.querySelectorAll('[role=tab]').length, text: document.querySelector('main').innerText.replace(/\s+/g, ' ').slice(0, 160), skeleton: document.querySelectorAll('[class*=animate-pulse],[class*=skeleton]').length })));
        await p.unroute('**/intake/tickets*');
        await p.route('**/intake/tickets*', (r) => r.abort());
        await p.goto('http://localhost:5275/inbox?tab=tickets'); await p.waitForTimeout(2500); await shot('error');
        log('error-state', await p.evaluate(() => ({ tabs: document.querySelectorAll('[role=tab]').length, text: document.querySelector('main').innerText.replace(/\s+/g, ' ').slice(0, 200) })));
        await p.unroute('**/intake/tickets*');
      });
    }
    await ctx.close();
  }
});

const PANEL2 = (kind) => {
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const btn = [...document.querySelectorAll('button')].find((b) => ['Close panel', 'Close'].includes(b.getAttribute('aria-label')) || (b.textContent.trim() === 'Back' && vis(b)));
  let e = btn; while (e && e !== document.body && !(e.getBoundingClientRect().height > 300)) e = e.parentElement;
  if (!e || e === document.body) return { none: kind };
  const R = (x) => { const b = x.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const cs = (x) => getComputedStyle(x);
  const ctl = [...e.querySelectorAll('button,a[href],input,select,textarea')].filter(vis);
  return {
    rect: R(e), overflow: [e.scrollWidth, e.clientWidth],
    controls: ctl.map((c) => [(c.getAttribute('aria-label') || c.textContent || c.placeholder || c.id).trim().slice(0, 22), c.tagName[0], ...R(c).slice(2), cs(c).fontSize]),
    heads: [...e.querySelectorAll('h1,h2,h3')].map((h) => [h.textContent.trim().slice(0, 28), cs(h).fontSize, cs(h).fontWeight]),
    links: [...e.querySelectorAll('a[href]')].map((a) => [a.textContent.trim().slice(0, 18), cs(a).textDecorationLine, cs(a).color]),
    kbd: e.querySelectorAll('kbd').length, text: e.innerText.replace(/\s+/g, ' ').slice(0, 420), sizes: [...new Set([...e.querySelectorAll('*')].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())).map((n) => cs(n).fontSize))],
  };
};

test('keys', async ({ browser }) => {
  test.setTimeout(900000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const [ctx, p] = await ctxFor(browser, 1440, 900); await signInAs(p, 'owner');
  const res = {};
  for (const k of ['j', 'k', 'Escape', 'x', 'e', 'Enter', '2', '3', '?', 'ArrowDown']) {
    await go(p, '/inbox?tab=tickets'); await p.waitForTimeout(2200);
    await p.locator('main button[id^=ticket-]').filter({ hasText: /fourth ticket/ }).first().click().catch(() => {});
    await p.waitForTimeout(1100);
    await p.keyboard.press(k); await p.waitForTimeout(700);
    res[k] = await p.evaluate(() => ({ peek: !!document.getElementById('ticket-reply'), sel: [...document.querySelectorAll('main button[id^=ticket-][aria-current=true]')].map((b) => b.innerText.slice(0, 18)).join('|'), f: document.activeElement.tagName + ':' + (document.activeElement.id || document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').trim().slice(0, 28), dlg: !!document.querySelector('[role=dialog]') }));
    log('key-' + k, res[k]);
  }
  await ctx.close();
});

test('more', async ({ browser }) => {
  test.setTimeout(3000000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    const [ctx, p] = await ctxFor(browser, w, h); await signInAs(p, 'owner');
    const shot = (n) => p.screenshot({ path: path.join(OUT, `pw2-${n}-${w}.png`) }).catch(() => {});
    const step = async (k, fn) => { try { await fn(); } catch (e) { log(k + '-ERROR-' + w, String(e.message).slice(0, 200)); } };
    await step('tp', async () => {
      await go(p, '/inbox?tab=tickets'); await p.waitForTimeout(2200);
      await p.locator('main button[id^=ticket-]').filter({ hasText: /fourth ticket/ }).first().click(); await p.waitForTimeout(1500); await shot('ticket-pending');
      log(`tp-panel-${w}`, await p.evaluate(PANEL2, 'ticket'));
      log(`tp-fixed-${w}`, await p.evaluate(() => [...document.querySelectorAll('*')].filter((e) => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 200).slice(0, 3).map((e) => [e.tagName, Math.round(e.getBoundingClientRect().x), Math.round(e.getBoundingClientRect().width), getComputedStyle(e).backgroundColor])));
      const dim = await p.evaluate(() => !![...document.querySelectorAll('*')].find((e) => /^rgba?\(0, 0, 0, 0?\.\d+\)$/.test(getComputedStyle(e).backgroundColor) && getComputedStyle(e).position === 'fixed'));
      log(`tp-dim-${w}`, dim);
    });
    await step('decide', async () => {
      await go(p, '/inbox'); await p.waitForTimeout(2500);
      await p.locator('main button[id^=row-]').first().click(); await p.waitForTimeout(1500); await shot('proposal');
      log(`prop-panel-${w}`, await p.evaluate(PANEL2, 'proposal'));
      log(`prop-rows-${w}`, await p.evaluate(() => [...document.querySelectorAll('main #inbox-list > *')].slice(0, 6).map((e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return [e.tagName, Math.round(b.x), Math.round(b.height), s.borderTopWidth, s.borderRadius, e.innerText.replace(/\s+/g, ' ').slice(0, 50)]; })));
    });
    await step('mentions', async () => {
      await go(p, '/inbox?tab=mentions'); await p.waitForTimeout(2200); await shot('mentions');
      log(`mentions-${w}`, await p.evaluate(() => ({ rows: [...document.querySelectorAll('main button[id^=mention-]')].slice(0, 3).map((b) => [Math.round(b.getBoundingClientRect().height), b.innerText.replace(/\s+/g, ' ').slice(0, 80)]), tabsX: Math.round(document.querySelector('[role=tab]').getBoundingClientRect().x), text: document.querySelector('main').innerText.replace(/\s+/g, ' ').slice(0, 200) })));
      const first = p.locator('main button[id^=mention-]').first();
      if (await first.count()) { await first.click(); await p.waitForTimeout(1500); await shot('mention-panel'); log(`mention-panel-${w}`, await p.evaluate(PANEL2, 'mention')); }
    });
    await step('assigned', async () => {
      await go(p, '/inbox?tab=assigned'); await p.waitForTimeout(2200); await shot('assigned');
      log(`assigned-tabsx-${w}`, await p.evaluate(() => Math.round(document.querySelector('[role=tab]').getBoundingClientRect().x)));
    });
    await step('applied', async () => {
      await go(p, '/inbox?tab=applied'); await p.waitForTimeout(2500); await shot('applied');
      log(`applied-${w}`, await p.evaluate(() => ({ tabsX: Math.round(document.querySelector('[role=tab]').getBoundingClientRect().x), text: document.querySelector('main').innerText.replace(/\s+/g, ' ').slice(0, 260) })));
    });
    await ctx.close();
  }
});

test('clean', async ({ browser }) => {
  test.setTimeout(600000);
  const page = await (await browser.newContext({ storageState: NOSTATE })).newPage();
  const I = ids(); await signInAs(page, 'owner');
  const B = `/api/v1/workspaces/${I.ws}`, gone = [];
  for (let cur = '', i = 0; i < 8; i++) {
    const r = (await api(page, 'GET', `${B}/tasks?project_id=${I.pid}&limit=100${cur ? '&cursor=' + encodeURIComponent(cur) : ''}`)).json || {};
    for (const t of r.items || []) if ((t.title || '').includes(`UX test ${DAY} short ticket`)) { const d = await api(page, 'DELETE', `${B}/tasks/${t.id}?expected_version=${t.version}`); gone.push([t.id, d.status, d.text.slice(0, 160)]); }
    if (!r.next_cursor) break; cur = r.next_cursor;
  }
  log('clean-tasks', gone);
  const r = I.form ? (await api(page, 'DELETE', `${I.AI}/intake/${I.form}`)).status : 'no form';
  log('clean', r);
});
