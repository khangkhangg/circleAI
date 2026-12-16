const { test, expect, go, shared } = require('./helpers');

// Project counts must read the same on Home, Roadmap, Work and Ask, and match the API (D102 revised 2:
// a sub-task with no milestone of its own takes the milestone of its nearest ancestor).
const P = process.env.COUNT_PROJECT || '01a27d96-efa7-77c6-ac49-232ec9338b76';
const shot = (page, name, w) => page.screenshot({ path: `C:/Projects/CircleAI/docs/build/shots-pi/canvas/live8/a6067d3-${name}-${w}.png`, fullPage: true });

test('project counts agree on every page and with the API', async ({ page }) => {
  test.setTimeout(600000);
  const ws = shared().canvas.workspace;
  await go(page, `/projects/${P}/home`);
  const api = await page.evaluate(async ({ ws, P }) => {
    const rows = [];
    let cursor = null;
    for (let i = 0; i < 20; i++) {
      const r = await fetch(`/api/v1/workspaces/${ws}/tasks?project_id=${P}&limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { credentials: 'include' });
      const b = await r.json();
      rows.push(...b.items);
      cursor = b.next_cursor;
      if (!cursor) break;
    }
    const st = await (await fetch(`/api/v1/workspaces/${ws}/projects/${P}/statuses`, { credentials: 'include' })).json().catch(() => null);
    window.__st = st;
    return { rows, st };
  }, { ws, P });
  const byId = new Map(api.rows.map((t) => [t.id, t]));
  const effective = (t) => { for (let c = t, n = 0; c && n < 20; c = byId.get(c.parent_task_id), n++) if (c.milestone_id) return c.milestone_id; return 'none'; };
  const perMilestone = {};
  for (const t of api.rows) perMilestone[effective(t)] = (perMilestone[effective(t)] || 0) + 1;
  const ownOnly = {};
  for (const t of api.rows) ownOnly[t.milestone_id || 'none'] = (ownOnly[t.milestone_id || 'none'] || 0) + 1;
  const stRows = Array.isArray(api.st) ? api.st : api.st?.items || api.st?.data || [];
  const doneIds = new Set(stRows.filter((x) => (x.category || x.type || x.kind) === 'done' || (x.category || x.type || x.kind) === 'completed').map((x) => x.id));
  const total = api.rows.length;
  const doneApi = api.rows.filter((t) => doneIds.has(t.status_id) && !(!t.parent_task_id && api.rows.some((c) => c.parent_task_id === t.id))).length;
  const topContainers = new Set(api.rows.filter((t) => !t.parent_task_id && api.rows.some((c) => c.parent_task_id === t.id)).map((t) => t.id));
  const exclTop = {};
  for (const t of api.rows) if (!topContainers.has(t.id)) exclTop[effective(t)] = (exclTop[effective(t)] || 0) + 1;
  const features = api.rows.filter((t) => api.rows.some((c) => c.parent_task_id === t.id)).length;
  const sorted = (o) => Object.values(o).sort((a, b) => b - a).join(',');
  const note = {
    api: { doneApi, statusItem: stRows[0], total, features, topContainers: topContainers.size, exclTop: sorted(exclTop), effective: sorted(perMilestone), own: sorted(ownOnly), perMilestone },
  };
  const text = async (url, wait) => { await go(page, url); await page.waitForTimeout(wait ?? 4000); return page.locator('#root').innerText(); };
  const home = await text(`/projects/${P}/home`);
  note.home = (/[^\n]*\d+ of \d+ tasks done[^\n]*/.exec(home) || [])[0];
  await shot(page, 'home', 1440);
  const road = await text(`/projects/${P}/roadmap`);
  note.roadmap = road.split('\n').filter((l) => /\d+ of \d+|tasks? done|\d+ tasks/.test(l)).slice(0, 6);
  await shot(page, 'roadmap', 1440);
  const work = await text(`/projects/${P}/work`);
  note.workGroups = await page.getByRole('table', { name: 'Work' }).locator('[aria-expanded]:not([aria-haspopup])').evaluateAll((b) => b.map((x) => x.closest('[role=row]')?.innerText.replace(/\n+/g, ' | ')).filter(Boolean));
  note.groupRows = await page.locator('[role=row]').evaluateAll((rows) => rows.filter((r) => /\d+ features?, \d+ tasks?|\d+ tasks?$/.test(r.innerText.trim().split('\n').slice(0, 2).join(' ')) || /No milestone/.test(r.innerText)).map((r) => r.innerText.replace(/\n+/g, ' | ').slice(0, 120)).slice(0, 14));
  note.groupTotals = work.split('\n').map((l) => /^(\d+) of (\d+)$/.exec(l.trim())).filter(Boolean).map((m) => Number(m[2]));
  note.groupDone = work.split('\n').map((l) => /^(\d+) of (\d+)$/.exec(l.trim())).filter(Boolean).map((m) => Number(m[1]));
  note.workText = work.split('\n').filter((l) => /\d+ of \d+|\d+ tasks?/.test(l)).slice(0, 14);
  await shot(page, 'work', 1440);
  const ask = await text(`/projects/${P}/ask`);
  note.ask = ask.split('\n').filter((l) => /Tasks|Features|\d{2,}/.test(l)).slice(0, 8);
  await shot(page, 'ask', 1440);
  note.apiGroupValues = sorted(exclTop);
  console.log('COUNTS ' + JSON.stringify(note));
  expect.soft(total - topContainers.size).toBe(288);
  expect.soft(note.home || '').toContain('of 288');
  expect.soft(JSON.stringify(note.roadmap)).toContain('288');
  expect.soft(ask).toMatch(/288/);
  expect.soft(note.home || '').toContain(`${doneApi} of 288`);
  expect.soft(note.groupDone.reduce((a, b) => a + b, 0), 'group done adds up to Home').toBe(Number((/(\d+) of 288/.exec(note.home || '') || [])[1]));
  expect.soft(note.groupTotals.sort((a, b) => b - a).join(',')).toBe(Object.values(exclTop).sort((a, b) => b - a).join(','));
});
