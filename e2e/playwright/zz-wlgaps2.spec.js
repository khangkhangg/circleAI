// Second pass (waits for real content). Workload tests and gaps, 26 Dec 2026. Own data: project "PW test 2026-12-26 wlgaps", tasks for member1 and member2, deleted at the end.
// Run: sh e2e/playwright/run.sh zz-wlgaps2
const fs = require('fs');
const path = require('path');
const { test, signInAs } = require('./helpers');
test.describe.configure({ mode: 'serial' });
test.setTimeout(2_400_000);
const BASE = 'http://localhost:5275';
const PID0 = '01a27d96-efa7-77c6-ac49-232ec9338b76';
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-wlgaps');
fs.mkdirSync(shots, { recursive: true });
const rows = [];
const rec = (id, role, check, status, note = '') => { rows.push({ id, role, check, status, note: String(note).slice(0, 400) }); console.log('WG', id, status, check, '|', String(note).replace(/\s+/g, ' ').slice(0, 200)); };
const pages = {}; const S = { tasks: [], ws: null, B: null, AI: null, pid: null, m1: null, m2: null };
const N = (s) => `PW test 2026-12-26 wlgaps ${s}`;
async function api(page, method, url, body) {
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(async ([m, u, b]) => {
      const res = await fetch(u, { method: m, credentials: 'same-origin', headers: b !== undefined ? { 'Content-Type': 'application/json' } : {}, body: b !== undefined ? JSON.stringify(b) : undefined });
      const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
      return { status: res.status, json, text: text.slice(0, 300) };
    }, [method, url, body]);
    if ([429, 502, 503, 504].includes(r.status)) { await page.waitForTimeout(8000 * (i + 1)); continue; }
    return r;
  }
  return { status: 0, json: null, text: 'kept failing' };
}
const shot = (p, n) => p.screenshot({ path: path.join(shots, `${n}.png`) }).catch(() => {});
const go = async (p, u, text) => { await p.goto(BASE + u, { timeout: 120_000 }); await p.waitForTimeout(2000); if (text) await p.getByText(text).first().waitFor({ timeout: 90_000 }).catch(() => {}); await p.waitForTimeout(1000); };
const parse = (t) => { const m = /(\d+(?:[.,]\d+)?)\s+of\s+(\d+(?:[.,]\d+)?)\s*(pts|h)/.exec(t || ''); const o = /Overdue\s+(\d+)/.exec(t || ''); return { load: m ? +m[1] : null, cap: m ? +m[2] : null, unit: m && m[3], overdue: o ? +o[1] : null }; };
const wlRow = async (p, name) => {
  const r = p.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]').filter({ hasText: name }).first();
  await r.waitFor({ timeout: 45_000 }).catch(() => {});
  return (await r.innerText().catch(() => '')).replace(/\s+/g, ' ');
};
const scrollW = (p) => p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
const tick = (p, n = 1) => p.waitForTimeout(n * 1000);

test.beforeAll(async ({ browser }) => {
  for (const role of ['owner', 'admin', 'member1', 'member2', 'guest']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } });
    pages[role] = await ctx.newPage();
    await signInAs(pages[role], role);
  }
  const o = pages.owner;
  S.ws = (await api(o, 'GET', '/api/v1/workspaces')).json.find((w) => w.name === 'Harbor & Finch').id;
  S.B = `/api/v1/workspaces/${S.ws}`; S.AI = `/ai/workspaces/${S.ws}`;
  const l = (await api(o, 'GET', `${S.B}/members?limit=200`)).json;
  const list = (l && l.items) || l || [];
  const by = (f) => list.find((x) => (x.email || '').includes(f));
  S.m1 = by('member1'); S.m2 = by('member2');
  const pr = await api(o, 'POST', `${S.AI}/projects`, { preset: 'Blank', project: { name: N('project'), key: 'PW' + Math.random().toString(36).slice(2, 5).toUpperCase(), color: '#5e6ad2' }, start: '2026-12-25', access: 'workspace', guests: false, ai: 'off' });
  S.pid = pr.json && (pr.json.id || (pr.json.project || {}).id);
  console.log('WGSETUP project', pr.status, S.pid, String(pr.text).slice(0, 120));
  for (let i = 0; i < 8 && !(S.st && S.st.length); i++) {
    const sr = await api(o, 'GET', `${S.B}/projects/${S.pid}/statuses`);
    const sts = sr.json; S.st = sts ? (sts.items || sts) : [];
    if (!S.st.length) { console.log('WGSETUP statuses', sr.status, sr.text.slice(0, 100)); await o.waitForTimeout(6000); }
  }
});
const mk = async (title, extra = {}, estimate) => {
  const o = pages.owner;
  const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.st[0].id, title, assignee_ids: [S.m1.user_id], ...extra });
  if (r.json && r.json.id) { S.tasks.push(r.json.id); if (estimate) await api(o, 'PUT', `${S.AI}/tasks/${r.json.id}/estimate`, { value: estimate }); }
  return r;
};


const TT = ['a week 8', 'b week 3', 'c overdue 2', 'd later 5'];
test('1 estimates stick and the load follows', async () => {
  const o = pages.owner;
  await go(o, '/workload', 'Role Member One');
  const before = parse(await wlRow(o, 'Role Member One'));
  const est = [];
  for (const [i, v] of [[0, 8], [1, 3], [2, 2], [3, 5]]) {
    const due = ['2026-12-27', '2026-12-27', '2026-12-20', '2027-02-10'][i];
    const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.st[0].id, title: N(TT[i]), assignee_ids: [S.m1.user_id], due_at: due + 'T12:00:00Z' });
    S.tasks.push(r.json.id);
    const e = await api(o, 'PUT', `${S.AI}/tasks/${r.json.id}/estimate`, { estimate: v });
    const g = await api(o, 'GET', `${S.B}/tasks/${r.json.id}`);
    est.push(`${v}:${e.status}`);
  }
  rec('E01', 'owner', 'Setting an estimate returns 200 for all four tasks', est.every((x) => x.endsWith(':200')) ? 'pass' : 'fail', est.join(' '));
  await tick(o, 33);
  await go(o, '/workload', 'Role Member One');
  const after = parse(await wlRow(o, 'Role Member One'));
  rec('E02', 'owner', 'Workload row grows by the week tasks (+11 pts) and the overdue count by 1', after.load - before.load === 11 && after.overdue - before.overdue === 1 ? 'pass' : 'fail', `before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
  S.after = after;
  const w = await api(o, 'GET', `${S.AI}/workload?range=week`);
  S.rawKeys = JSON.stringify(w.json).slice(0, 300);
  rec('E03', 'owner', 'API workload answer for the week (shape)', 'info', S.rawKeys);
  // member panel
  await o.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row]').filter({ hasText: 'Role Member One' }).first().getByRole('button').first().click().catch(() => {});
  await o.getByText('Capacity a week').first().waitFor({ timeout: 30_000 }).catch(() => {});
  await tick(o, 2);
  const panel = (await o.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(o, 'e04-member-panel-1440');
  rec('E04', 'owner', 'Member panel lists this week tasks with their points', /a week 8.{0,60}8\s*pts/.test(panel) ? 'pass' : 'info', (panel.match(/This week.{0,200}/) || [''])[0]);
  const od = (panel.match(/Overdue.{0,400}/) || [''])[0];
  rec('E05', 'owner', 'Panel overdue task c shows 2 pts', /c overd.{0,60}2\s*pts/.test(od) ? 'pass' : 'info', od.slice(0, 200));
});

test('2 My tasks agrees with Workload (member1)', async () => {
  const m1 = pages.member1;
  await go(m1, '/tasks?view=mine', 'Your load');
  const mine = (await m1.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(m1, 'm01-my-tasks-member1-1440');
  const mp = /Your load.{0,80}?(\d+) of (\d+) pts/.exec(mine);
  rec('M01', 'member1', 'My tasks load card equals the Workload row', mp && +mp[1] === S.after.load ? 'pass' : 'fail', `card ${mp && mp[0]}; workload ${S.after.load}`);
  const head = /(\d+) open, (\d+) overdue/.exec(mine);
  const cardOd = /(\d+) overdue/.exec((mine.match(/Your load.{0,160}/) || [''])[0]);
  rec('M02', 'member1', 'Overdue in the page header equals overdue in the load card and in Workload', head && cardOd && +head[2] === +cardOd[1] && +head[2] === S.after.overdue ? 'pass' : 'fail', `header ${head && head[2]}, card ${cardOd && cardOd[1]}, workload ${S.after.overdue}`);
  const nav = /My tasks\s*(\d+)/.exec(mine);
  rec('M03', 'member1', 'Sidebar My tasks badge equals the open count in the header', nav && head && +nav[1] === +head[1] ? 'pass' : 'fail', `badge ${nav && nav[1]}, header open ${head && head[1]}`);
  rec('M04', 'member1', 'My tasks lists my own tasks by title', TT.every((s) => mine.includes(N(s))) ? 'pass' : 'info', 'titles found: ' + TT.filter((s) => mine.includes(N(s))).join(','));
});

test('3 Re-assign from list menu, board card and task panel', async () => {
  const o = pages.owner;
  const snap = async (name) => { await tick(o, 33); await go(o, '/workload', name); return parse(await wlRow(o, name)); };
  const m2a = await snap('Role Member Two'), m1a = await snap('Role Member One');
  // task panel: open from list, click the owner value
  await go(o, `/projects/${S.pid}/work`, N('a week 8'));
  await o.getByText(N('a week 8')).first().click();
  await o.getByText('Added by').first().waitFor({ timeout: 30_000 }).catch(() => {});
  const own = o.getByText('Role Member One', { exact: true }).last();
  await own.click().catch(() => {});
  await tick(o, 1);
  await shot(o, 'a01-panel-owner-picker-1440');
  const pick = (await o.locator('[role=listbox], [role=menu], [role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  rec('A01', 'owner', 'Task panel: owner opens a people picker', /Role Member Two/.test(pick) ? 'pass' : 'fail', pick.slice(0, 160));
  rec('A02', 'owner', 'Picker shows each person\'s load or room', /pts|free|over|%/i.test(pick) ? 'pass' : 'info', 'gap G03: ' + pick.slice(0, 100));
  await o.getByRole('option', { name: /Role Member Two/ }).or(o.getByRole('menuitem', { name: /Role Member Two/ })).first().click().catch(() => {});
  await tick(o, 2);
  const t1 = (await api(o, 'GET', `${S.B}/tasks/${S.tasks[0]}`)).json;
  rec('A03', 'owner', 'Task panel: owner change saved', t1 && (t1.assignee_ids || []).includes(S.m2.user_id) ? 'pass' : 'fail', JSON.stringify((t1 || {}).assignee_ids));
  const hist = (await o.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  rec('A04', 'owner', 'Task panel history says who changed the owner', /(assigned|changed the owner|reassigned|owner).{0,40}Role Member Two/i.test(hist) ? 'pass' : 'info', (hist.match(/Activity.{0,160}/) || [''])[0]);
  // list row menu
  await go(o, `/projects/${S.pid}/work`, N('b week 3'));
  const row = o.locator('[role=row], li, div').filter({ hasText: N('b week 3') }).last();
  await row.hover(); await row.getByRole('button', { name: /more|options|\.\.\./i }).first().click().catch(() => row.locator('button').last().click().catch(() => {}));
  await tick(o, 1); await shot(o, 'a05-list-row-menu-1440');
  const menu = (await o.locator('[role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  rec('A05', 'owner', 'List row menu has Assign to', /assign|owner/i.test(menu) ? 'pass' : 'info', menu.slice(0, 160));
  await o.keyboard.press('Escape');
  // board card context menu
  await go(o, `/projects/${S.pid}/work?view=board`, N('b week 3'));
  await o.getByText(N('b week 3')).first().click({ button: 'right' });
  await tick(o, 1); await shot(o, 'a06-board-card-menu-1440');
  const bm = (await o.locator('[role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  rec('A06', 'owner', 'Board card menu has Assign to', /assign|owner/i.test(bm) ? 'pass' : 'info', bm.slice(0, 160));
  await o.keyboard.press('Escape');
  // card owner chip: initials of Member One and Member Two collide
  const chips = await o.locator('[aria-label*="Role Member"], [title*="Role Member"]').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.getAttribute('title')) + ':' + e.innerText.trim()).slice(0, 6)).catch(() => []);
  rec('A07', 'owner', 'Board owner chips tell Member One and Member Two apart', 'info', 'chips ' + chips.join(' | ') + ' (both show RM)');
  // workload after
  const m2b = await snap('Role Member Two'), m1b = await snap('Role Member One');
  rec('A08', 'owner', 'Workload follows the move of the 8 pt task', m1a.load - m1b.load === 8 && m2b.load - m2a.load === 8 ? 'pass' : 'fail', `M1 ${m1a.load}->${m1b.load}; M2 ${m2a.load}->${m2b.load}`);
  await shot(o, 'a08-workload-after-1440');
});

test('4 Roles after load', async () => {
  const a = pages.admin;
  await go(a, '/workload', 'Maya Okafor');
  const txt = (await a.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(a, 'pa-workload-admin-1440');
  rec('PA1', 'admin', 'Admin sees everyone, Set capacity and Rebalance', /Maya Okafor/.test(txt) && /Rebalance/.test(txt) && /Set capacity/.test(txt) ? 'pass' : 'fail', txt.slice(0, 120));
  const m = pages.member1;
  await go(m, '/workload');
  await shot(m, 'pa-workload-member1-1440');
  const mt = (await m.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  rec('PA2', 'member1', 'Member opening /workload sees only themselves, or a clear no-access page', !/Maya Okafor|Role Member Two|Rebalance/.test(mt) ? 'pass' : 'fail', m.url() + ' ' + mt.slice(0, 140));
  const g = pages.guest; await go(g, '/workload');
  rec('PA3', 'guest', 'Guest opening /workload lands in Chat with no workload', /\/chat/.test(g.url()) && !/Rebalance|Capacity/.test(await g.locator('body').innerText()) ? 'pass' : 'info', g.url());
});
test.afterAll(async () => {
  try { const o = pages.owner; for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {}); if (S.pid) await api(o, 'PATCH', `${S.AI}/projects/${S.pid}/archive`, {}); } catch {}
  fs.writeFileSync(path.join(shots, 'wlgaps2-results.json'), JSON.stringify(rows, null, 2));
  const c = (x) => rows.filter((r) => r.status === x).length;
  console.log('WGSUM', JSON.stringify({ pass: c('pass'), fail: c('fail'), info: c('info') }));
});
