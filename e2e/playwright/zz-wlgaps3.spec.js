// Second pass (waits for real content). Workload tests and gaps, 26 Dec 2026. Own data: project "PW test 2026-12-26 wlgaps", tasks for member1 and member2, deleted at the end.
// Run: sh e2e/playwright/run.sh zz-wlgaps3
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



test('estimate really counts', async () => {
  const o = pages.owner;
  const mem = async () => (await api(o, 'GET', `${S.AI}/workload/member/${S.m2.user_id}`)).json;
  const b = await mem();
  const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.st[0].id, title: N('est 8'), assignee_ids: [S.m2.user_id], due_at: '2026-12-27T12:00:00Z' });
  S.tasks.push(r.json.id);
  const e = await api(o, 'PUT', `${S.AI}/tasks/${r.json.id}/estimate`, { value: 8 });
  const g = await api(o, 'GET', `${S.B}/tasks/${r.json.id}`);
  await tick(o, 33);
  const a = await mem();
  const mine = JSON.stringify(a).match(/\{[^{}]*est 8[^{}]*\}/);
  rec('Q01', 'owner', 'Estimate PUT answers', 'info', `status ${e.status} ${e.text.slice(0, 100)}; task keys ${Object.keys(g.json || {}).join(',').slice(0, 200)}`);
  rec('Q02', 'owner', 'Member answer lists the task with 8 points', mine && /\b8\b/.test(mine[0]) ? 'pass' : 'fail', (mine && mine[0] || JSON.stringify(a).slice(0, 300)));
  const wk = (await api(o, 'GET', `${S.AI}/workload?range=week`)).json;
  const row = (wk.members || []).find((x) => x.user.id === S.m2.user_id);
  const wk0 = JSON.stringify(b).length;
  rec('Q03', 'owner', 'Week load of Member Two', 'info', `load ${row && row.load}, member answer length before ${wk0} after ${JSON.stringify(a).length}`);
  await go(o, '/workload', 'Role Member Two');
  await o.locator('[aria-label="Team load"] li, [aria-label="Team load"] [role=row], [role=row]').filter({ hasText: 'Role Member Two' }).first().click();
  await o.getByText('Capacity a week').first().waitFor({ timeout: 30_000 }).catch(() => {});
  await tick(o, 2); await shot(o, 'q04-member-two-panel-1440');
  const panel = (await o.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  rec('Q04', 'owner', 'Member panel shows the task with 8 pts', /est 8.{0,30}8/.test(panel) ? 'pass' : 'fail', (panel.match(/est 8.{0,60}/) || ['task not in panel'])[0]);
});
test.afterAll(async () => {
  try { const o = pages.owner; for (const id of S.tasks) await api(o, 'DELETE', `${S.B}/tasks/${id}`).catch(() => {}); if (S.pid) await api(o, 'PATCH', `${S.AI}/projects/${S.pid}/archive`, {}); } catch {}
  fs.writeFileSync(path.join(shots, 'wlgaps3-results.json'), JSON.stringify(rows, null, 2));
});
