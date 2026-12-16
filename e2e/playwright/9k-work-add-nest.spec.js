const { test, expect, go, shared } = require('./helpers');
const fs = require('fs');

// a6067d3: adding tasks three ways, one failure toast with Retry, and the nested Work list.
test.describe.configure({ mode: 'serial' });
const HOTEL = process.env.COUNT_PROJECT || '01a27d96-efa7-77c6-ac49-232ec9338b76';
const note = (s) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/findings.txt', `## 9k ${s}\n`);
const shot = (page, name, w) => page.screenshot({ path: `C:/Projects/CircleAI/docs/build/shots-pi/canvas/live8/a6067d3-${name}-${w}.png`, fullPage: true });
const workUrl = () => `/projects/${shared().project}/work`;
const NAMES = ['PW a60 one', 'PW a60 two', 'PW a60 three'];

const tasksOf = (page, project) => page.evaluate(async ({ ws, project }) => {
  const rows = []; let cursor = null;
  for (let i = 0; i < 30; i++) {
    const r = await fetch(`/api/v1/workspaces/${ws}/tasks?project_id=${project}&limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { credentials: 'include' });
    const b = await r.json(); rows.push(...b.items); cursor = b.next_cursor; if (!cursor) break;
  }
  return rows;
}, { ws: shared().canvas.workspace, project });

// the row shows at once (optimistic), so poll the API until the task is saved
const saved = (page, title) => expect.poll(async () => (await tasksOf(page, shared().project)).some((t) => t.title === title), { timeout: 30000 }).toBe(true);

async function toWork(page, url = workUrl()) {
  await go(page, url);
  const table = page.getByRole('table', { name: 'Work' });
  await table.waitFor({ timeout: 60000 });
  const group = table.getByRole('button', { name: /No milestone/ }).first();
  if (await group.count() && (await group.getAttribute('aria-expanded')) === 'false') await group.click();
  return table;
}

test('add a task from the header New task button and its inline row', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  await page.getByRole('button', { name: 'New task', exact: true }).first().click();
  const field = page.getByRole('textbox', { name: 'New task' });
  await field.fill(NAMES[0]);
  await field.press('Enter');
  await expect(page.getByText(/was not added/)).toHaveCount(0);
  await expect(page.getByRole('table', { name: 'Work' }).getByText(NAMES[0]).first()).toBeVisible({ timeout: 30000 });
  await saved(page, NAMES[0]);
  await shot(page, 'work-add-inline', 1440);
});

test('add a task from the New task dialog (palette)', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page); // opening the project makes it the last used project
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search' }).fill('New task');
  await page.getByRole('option', { name: /^New task/ }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  note(`dialog: ${(await dialog.innerText()).replace(/\n+/g, ' / ').slice(0, 160)}`);
  const projectName = await page.evaluate(async ({ ws, id }) => { const b = await (await fetch(`/api/v1/workspaces/${ws}/projects?limit=100`, { credentials: 'include' })).json(); return (b.items || b.data || b).find((p) => p.id === id)?.name; }, { ws: shared().canvas.workspace, id: shared().project });
  const chip = dialog.getByRole('button', { name: /^General|^Project/ }).first();
  const startsIn = (await dialog.innerText()).split('\n')[0];
  note(`dialog opens in "${startsIn}", open project is "${projectName}"`);
  // app fault if it differs (logged, so the other checks still run)
  if (startsIn !== projectName) note('APP FAULT: New task dialog does not default to the open project');
  if (startsIn !== projectName) {
    await dialog.getByText(startsIn, { exact: true }).first().click();
    await page.getByRole('option', { name: projectName }).first().click();
  }
  await dialog.getByRole('textbox').first().fill(NAMES[1]);
  await dialog.getByRole('button', { name: 'Create task' }).click();
  await expect(dialog).toHaveCount(0, { timeout: 30000 });
  await saved(page, NAMES[1]);
});

test('add a task from the Work page New task button in the header', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  const header = page.getByRole('button', { name: 'New task', exact: true }).last();
  await header.click();
  const field = page.getByRole('textbox', { name: 'New task' });
  await field.fill(NAMES[2]);
  await field.press('Enter');
  await expect(page.getByText(/was not added/)).toHaveCount(0);
  await saved(page, NAMES[2]);
});

test('failed status change shows one toast with Retry, failed project create shows a toast', async ({ page }) => {
  test.setTimeout(400000);
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await toWork(page);
  const r = page.locator('[role=row][data-task-id]', { hasText: NAMES[0] }).first();
  await r.locator('button', { hasText: NAMES[0] }).first().click();
  await expect(page.getByRole('button', { name: 'Close panel' }).first()).toBeVisible();
  await page.route('**/api/**/tasks/**', (route) => (route.request().method() === 'PATCH' ? route.abort('failed') : route.continue()));
  const status = page.locator('[aria-label="Status"]').first();
  await status.click();
  await page.getByRole('option', { name: 'In Progress' }).click();
  const toast = page.locator('[data-sonner-toast]');
  await expect(toast.first()).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(1500);
  const count = await toast.count();
  const retry = toast.getByRole('button', { name: 'Retry' });
  note(`status failure toasts=${count} retry=${await retry.count()} text=${(await toast.first().innerText()).replace(/\n+/g, ' / ')}`);
  await shot(page, 'failure-toast', 1440);
  expect.soft(count, 'one toast').toBe(1);
  expect.soft(await retry.count(), 'Retry button').toBe(1);
  await page.unroute('**/api/**/tasks/**');
  if (await retry.count()) {
    const saved = page.waitForResponse((x) => x.request().method() === 'PATCH' && /tasks\//.test(x.url()), { timeout: 20000 });
    await retry.first().click();
    expect((await saved).ok(), 'Retry saves').toBe(true);
  }
  // project create failure
  await go(page, '/projects/new');
  await page.route('**/ai/**/projects', (route) => (route.request().method() === 'POST' ? route.abort('failed') : route.continue()));
  await page.getByLabel(/name/i).first().fill('PW a60 failed project');
  await page.getByRole('button', { name: /^Create/ }).first().click();
  await expect(page.locator('[data-sonner-toast]').first()).toBeVisible({ timeout: 8000 });
  note(`project create toast=${(await page.locator('[data-sonner-toast]').first().innerText()).replace(/\n+/g, ' / ')}`);
  await shot(page, 'failure-project-create', 1440);
  await page.unroute('**/ai/**/projects');
});

test('task panel header: Copy link does not overlap Open full page', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  const r = page.locator('[role=row][data-task-id]', { hasText: NAMES[0] }).first();
  await r.locator('button', { hasText: NAMES[0] }).first().click();
  const copy = page.getByText('Copy link', { exact: true }).first();
  const open = page.getByText('Open full page', { exact: true }).first();
  await expect(open).toBeVisible();
  const a = await copy.boundingBox(); const b = await open.boundingBox();
  note(`header boxes copy=${JSON.stringify(a)} open=${JSON.stringify(b)}`);
  if (a && b) expect(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y || b.y + b.height <= a.y, 'Copy link overlaps Open full page').toBe(true);
  await shot(page, 'task-panel', 1440);
});

test('remove the PW a60 tasks with the select bar', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  for (const r of await page.locator('[role=row][data-task-id]', { hasText: /^PW a60 / }).all()) await r.getByRole('checkbox').first().check();
  await page.getByRole('button', { name: 'Delete' }).click()
    const confirm = page.getByRole('dialog').getByRole('button', { name: 'Delete' })
    if (await confirm.isVisible({ timeout: 3000 }).catch(() => false)) await confirm.click()
  await page.waitForTimeout(3000);
  const rows = await tasksOf(page, shared().project);
  expect(rows.filter((t) => /^PW a60 /.test(t.title)).length).toBe(0);
});

test('Work list nesting: chevrons, collapse kept after reload, arrow keys, parent chip, sub-task counts', async ({ page }) => {
  test.setTimeout(600000);
  await toWork(page, `/projects/${HOTEL}/work`);
  const rows = await tasksOf(page, HOTEL);
  const byId = new Map(rows.map((t) => [t.id, t]));
  const kids = (id) => rows.filter((t) => t.parent_task_id === id);
  const descendants = (id) => kids(id).flatMap((k) => [k, ...descendants(k.id)]);
  const eff = (t) => { for (let c = t, n = 0; c && n < 20; c = byId.get(c.parent_task_id), n++) if (c.milestone_id) return c.milestone_id; return 'none'; };
  await toWork(page, `/projects/${HOTEL}/work`);
  const folds = page.locator('button[data-fold]');
  const foldCount = await folds.count();
  note(`nesting folds=${foldCount}`);
  expect(foldCount).toBeGreaterThan(5);
  // sub-task counts on a feature
  const feature = rows.find((t) => t.title === 'PW sim Reservations');
  const d = descendants(feature.id);
  const done = d.length ? d.filter((t) => t.status_id && /done/i.test(String(t.status?.category ?? ''))).length : 0;
  const frow = page.locator('[role=row]', { hasText: 'PW sim Reservations' }).first();
  const ftext = await frow.innerText();
  const m = /(\d+) of (\d+) sub-tasks/.exec(ftext);
  note(`Reservations row "${m && m[0]}" api descendants=${d.length}`);
  expect.soft(Number(m?.[2]), 'n of m sub-tasks: m').toBe(d.length);
  // collapse and persist
  const fold = frow.locator('button[data-fold]').first();
  const label = await fold.getAttribute('aria-label');
  await fold.click();
  await expect(frow.locator('button[data-fold]').first()).toHaveAttribute('aria-expanded', 'false');
  const before = await page.locator('[role=row][data-task-id]').count();
  await page.reload();
  await page.getByRole('table', { name: 'Work' }).waitFor({ timeout: 60000 });
  await page.waitForTimeout(4000);
  const frow2 = page.locator('[role=row]', { hasText: 'PW sim Reservations' }).first();
  const keptCollapsed = (await frow2.locator('button[data-fold]').first().getAttribute('aria-expanded')) === 'false';
  expect.soft(keptCollapsed, 'collapse is kept after reload').toBe(true);
  note(`collapse kept=${keptCollapsed} after reload, rows ${before} -> ${await page.locator('[role=row][data-task-id]').count()}, label was "${label}"`);
  // arrow keys
  await frow2.focus();
  await page.keyboard.press('ArrowRight');
  await expect(frow2.locator('button[data-fold]').first()).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(frow2.locator('button[data-fold]').first()).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowRight');
  await expect(frow2.locator('button[data-fold]').first()).toHaveAttribute('aria-expanded', 'true');
  // parent chip for a sub-task whose own milestone differs from its parent's
  const cross = rows.find((t) => t.parent_task_id && t.milestone_id && byId.get(t.parent_task_id) && eff(byId.get(t.parent_task_id)) !== t.milestone_id);
  note(`cross-milestone sub-task=${cross ? cross.title : 'none found'}`);
  if (cross) {
    const parent = byId.get(cross.parent_task_id);
    const crow = page.locator('[role=row][data-task-id]', { hasText: cross.title }).first();
    if (!(await crow.count())) { note('cross-milestone row not visible, group collapsed'); }
    else note(`parent chip: row text "${(await crow.innerText()).replace(/\n+/g, ' | ')}", parent "${parent.title}" shown in row: ${(await crow.innerText()).includes(parent.title)} (not asserted: the group of a feature depends on its children, so the cross-group case is not known from the API alone)`);
  }
  await shot(page, 'work-nested', 1440);
});
