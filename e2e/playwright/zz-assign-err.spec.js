// Assign error hunt 27 Dec. Tasks are named PW test 2026-12-27 assign ... and removed at the end.
const fs = require('fs'), path = require('path');
const { test, expect, signInAs } = require('./helpers');
const PID = '01a27ded-333f-78c3-855d-30a406122983', BASE = process.env.PW_BASE || 'http://localhost:5275';
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-27-assignerr'); fs.mkdirSync(OUT, { recursive: true });
const P = 'PW test 2026-12-27 assign ';
const log = (...a) => console.log('RR', ...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));

test('assign error hunt', async ({ page }) => {
  test.setTimeout(900_000); page.setDefaultTimeout(20000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const bad = [], cons = [];
  page.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => cons.push('pageerror ' + String(e.message).slice(0, 300)));
  page.on('response', async (r) => {
    if (r.status() < 400 || !/\/api\//.test(r.url())) return;
    let b = ''; try { b = (await r.text()).slice(0, 400); } catch {}
    bad.push({ m: r.request().method(), u: r.url().replace(BASE, ''), s: r.status(), req: (r.request().postData() || '').slice(0, 300), b });
  });
  await page.goto(BASE + '/', { timeout: 120000 }); if (/login/.test(page.url())) await signInAs(page, 'owner');
  await page.goto(`${BASE}/`, { timeout: 120000 });
  const api = async (m, u, b) => { for (let i = 0; i < 4; i++) { try { return await page.evaluate(async ([m, u, b]) => {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: b ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
    return { s: r.status, j, t: t.slice(0, 300) };
  }, [m, u, b]); } catch (e) { log('api-retry', m, u.slice(0, 60), String(e.message).slice(0, 80)); await page.waitForTimeout(3000); } } return { s: 0, j: null, t: 'fetch failed' }; };
  const wl = (await api('GET', '/api/v1/workspaces')).j; const ws = (wl.items ?? wl).find((w) => w.name === 'Harbor & Finch').id;
  const S = `/api/v1/workspaces/${ws}`;
  const me = (await api('GET', '/api/v1/auth/me')).j; const meId = me.id ?? me.user?.id;
  const members = (await api('GET', `${S}/members`)).j.items;
  const other = members.find((m) => m.user_id !== meId);
  const otherName = other.display_name || other.user?.display_name || other.name;
  const meName = me.display_name ?? me.user?.display_name;
  const sts = (await api('GET', `${S}/projects/${PID}/statuses`)).j.items;
  const open = sts.find((x) => x.name === 'In Progress') || sts[0];
  const closed = sts.find((x) => x.category === 'done') || sts.find((x) => /done|closed/i.test(x.name));
  log('info', { members: members.length, statuses: sts.map((x) => x.name + ':' + x.category).join('|'), meName, otherName });
  const made = [];
  const mk = async (key, o) => {
    const r = await api('POST', `${S}/tasks`, { project_id: PID, status_id: o.st ?? open.id, title: P + key, ...(o.est ? { estimate: o.est } : {}), ...(o.due ? { due_at: o.due } : {}) });
    if (!r.j?.id) { log('mkfail', key, r.s, r.t); return; } made.push(r.j.id); return r.j.id;
  };
  const sweep = async () => {
    const l = (await api('GET', `${S}/tasks?project_id=${PID}&limit=200`)).j?.items ?? [];
    for (const t of l.filter((t) => t.title.startsWith('PW test 2026-12-27 assign'))) await api('DELETE', `${S}/tasks/${t.id}?expected_version=${t.version}`);
  };
  const card = (k) => page.getByText(P + k, { exact: true }).first().locator('xpath=ancestor::div[.//button[starts-with(@aria-label,"Owner:") or starts-with(@aria-label,"No owner")]][1]');
  const ownerBtn = (k) => card(k).locator('button[aria-label^="Owner:"], button[aria-label^="No owner"]').first();
  const owners = async (id) => { let o; for (let i = 0; i < 4; i++) { o = (await api('GET', `${S}/tasks/${id}`)).j?.assignee_ids; if (o && o.length) return o; await page.waitForTimeout(1500); } return o; };
  const toasts = () => page.locator('[data-sonner-toast]').allInnerTexts();
  const step = async (name, fn, id) => {
    bad.length = 0; cons.length = 0; let err = '';
    try { await fn(); } catch (e) { err = String(e.message).split('\n')[0].slice(0, 200); }
    await page.waitForTimeout(1800);
    const t = await toasts();
    const ow = id ? await owners(id) : undefined;
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    log('STEP', name, { toasts: t, owners: ow, err, bad: [...bad], console: [...cons] });
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  };
  const go = async (q = '') => { await page.goto(`${BASE}/projects/${PID}/work?view=board${q}`, { timeout: 120000 }); await page.waitForLoadState('networkidle').catch(() => {}); };
  const pick = async (name) => { await page.locator('[role=option]').filter({ hasText: name }).first().click(); };

  try {
    await sweep();
    const due = '2026-12-30T09:00:00Z';
    const a = await mk('A est due', { est: 3, due }), b = await mk('B est nodue', { est: 2 }), c = await mk('C noest due', { due }), d = await mk('D noest nodue', {});
    const e = closed ? await mk('E closed', { est: 1, st: closed.id }) : null;
    log('made', made.length, 'closedStatus', closed?.name);
    await go();
    const ids = { A: a, B: b, C: c, D: d, E: e };
    for (const [k, key] of (process.env.REST ? [] : [['A', 'A est due'], ['B', 'B est nodue'], ['C', 'C noest due'], ['D', 'D noest nodue'], ['E', 'E closed']]) ) {
      if (!ids[k]) continue;
      if (!(await card(key).isVisible().catch(() => false))) { log('hidden', key); continue; }
      await step(`1-picker-other-${k}`, async () => { await ownerBtn(key).click(); await pick(otherName); }, ids[k]);
      await step(`2-picker-self-${k}`, async () => { await ownerBtn(key).click(); await pick(meName); }, ids[k]);
      await step(`3-picker-nobody-${k}`, async () => { await ownerBtn(key).click(); await pick('No owner'); }, ids[k]);
    }
    // A key
    await step('4-akey', async () => { await card('A est due').hover(); await page.keyboard.press('a'); await pick(otherName); }, a);
    // task panel owner
    await step('5-panel', async () => {
      await page.getByText(P + 'B est nodue', { exact: true }).first().click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUT, '5-panel-open.png') });
      await page.getByRole('button', { name: 'Owner', exact: true }).first().click({ timeout: 8000 });
      await pick(otherName);
    }, b);
    // bulk
    await page.setViewportSize({ width: 1440, height: 2600 }); await go();
    await step('6-bulk', async () => {
      await page.getByRole('button', { name: 'Select', exact: true }).click();
      for (const k of ['B est nodue', 'D noest nodue']) await card(k).getByRole('button', { name: /^Select/ }).first().click({ force: true });
      await page.getByRole('button', { name: /Assign to/ }).click(); await pick(otherName);
    }, b);
    // drag to owner lane
    await go('&group=owner');
    await step('7-drag-lane', async () => {
      const src = page.getByText(P + 'C noest due', { exact: true }).first();
      const lane = page.locator('xpath=//button[@aria-expanded]').filter({ hasText: otherName }).first();
      if (await lane.getAttribute('aria-expanded') === 'false') await lane.click();
      const sb = await src.boundingBox(), lb = await lane.boundingBox();
      await page.mouse.move(sb.x + 10, sb.y + 10); await page.mouse.down();
      await page.mouse.move(sb.x + 30, sb.y + 40, { steps: 5 }); await page.mouse.move(lb.x + 40, lb.y + lb.height + 30, { steps: 15 });
      await page.waitForTimeout(400); await page.mouse.up();
    }, c);
    // drag to No owner lane
    await step('8-drag-nobody', async () => {
      const src = page.getByText(P + 'C noest due', { exact: true }).first();
      const lane = page.locator('xpath=//button[@aria-expanded]').filter({ hasText: 'No owner' }).first();
      if (await lane.getAttribute('aria-expanded') === 'false') await lane.click();
      const sb = await src.boundingBox(), lb = await lane.boundingBox();
      await page.mouse.move(sb.x + 10, sb.y + 10); await page.mouse.down();
      await page.mouse.move(sb.x + 30, sb.y + 40, { steps: 5 }); await page.mouse.move(lb.x + 40, lb.y + lb.height + 30, { steps: 15 });
      await page.waitForTimeout(400); await page.mouse.up();
    }, c);
    // direct API patch, to tell the server from the web
    const t = (await api('GET', `${S}/tasks/${d}`)).j;
    const p1 = await api('PATCH', `${S}/tasks/${d}`, { assignee_ids: [other.user_id], expected_version: t.version });
    log('API patch', p1.s, p1.t);
  } finally {
    await sweep();
  }
});
