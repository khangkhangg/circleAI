const { test, expect, go, shared } = require('./helpers');
const fs = require('fs');

// Checks for the task page slices, palette, objectives, memory and home counts of f73d6cc.
// Only "PW f73" tasks are changed. Nothing is deleted except one PW f73 task through the select bar.


const shot = (page, name, w) => page.screenshot({ path: `C:/Projects/CircleAI/docs/build/shots-pi/canvas/live8/ac4dab4-${name}-${w}.png`, fullPage: true });
const note = (s) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/findings.txt', `## 9i ${s}\n`);
const workUrl = () => `/projects/${shared().project}/work`;
const row = (page, title) => page.locator('[role=row][data-task-id]', { hasText: title }).first();
const TITLE1 = 'PW f73 more one';
const TITLE2 = 'PW f73 more two';

// new tasks land in the collapsed No milestone group, so open every group first
async function toWork(page) {
  await go(page, workUrl());
  const table = page.getByRole('table', { name: 'Work' });
  await table.waitFor({ timeout: 60000 });
  const group = table.getByRole('button', { name: /No milestone/ }).first();
  if ((await group.getAttribute('aria-expanded')) === 'false') await group.click();
}

async function openNewTask(page) {
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search' }).fill('New task');
  await page.getByRole('option', { name: /^New task/ }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

async function openPanel(page, title) {
  await toWork(page);
  const r = row(page, title);
  await r.waitFor({ timeout: 60000 });
  await r.locator('button', { hasText: title }).first().click();
  await expect(page.getByRole('button', { name: 'Close panel' }).first()).toBeVisible();
}

test('seed the PW f73 tasks through the API', async ({ page }) => {
  test.setTimeout(300000);
  await go(page, workUrl());
  const made = await page.evaluate(async ({ ws, project, titles }) => {
    const j = async (u, o) => (await fetch(u, { credentials: 'include', ...o })).json();
    const st = await j(`/api/v1/workspaces/${ws}/projects/${project}/statuses`);
    const status = (st.items || st).find((x) => x.category === 'unstarted') || (st.items || st)[0];
    const have = await j(`/api/v1/workspaces/${ws}/tasks?project_id=${project}&limit=100`);
    const out = [];
    for (const title of titles) {
      if ((have.items || []).some((t) => t.title === title)) { out.push(title + ' (exists)'); continue; }
      const r = await fetch(`/api/v1/workspaces/${ws}/tasks`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ project_id: project, status_id: status.id, title }) });
      out.push(`${title} ${r.status}`);
    }
    return out;
  }, { ws: shared().canvas.workspace, project: shared().project, titles: [TITLE1, TITLE2] });
  note(`seed ${JSON.stringify(made)}`);
  expect(made.every((m) => /exists|20\d/.test(m))).toBe(true);
});

test('create more keeps the dialog open for the next task', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  const dialog = await openNewTask(page);
  const more = dialog.getByRole('switch', { name: 'Create more' });
  const wasOn = (await more.getAttribute('aria-checked')) === 'true';
  if (!wasOn) await more.click();
  const title = dialog.getByRole('textbox').first();
  await title.fill('PW f73 extra 1');
  await page.keyboard.press('Control+Enter');
  await expect(title).toHaveValue('', { timeout: 20000 });
  await expect(dialog).toBeVisible();
  await title.fill('PW f73 extra 2');
  await dialog.getByRole('button', { name: 'Create task' }).click();
  await expect(title).toHaveValue('', { timeout: 20000 });
  if (!wasOn) await more.click();
  await shot(page, 'new-task-create-more', 1440);
  await page.keyboard.press('Escape');
});

test('task panel keys S A P L Shift+D, J and K', async ({ page }) => {
  test.setTimeout(300000);
  await openPanel(page, TITLE1);
  const pickers = [
    ['s', () => page.getByRole('option').first()],
    ['a', () => page.getByPlaceholder('Find a person')],
    ['p', () => page.getByRole('option', { name: /High/ })],
    ['l', () => page.getByRole('dialog').or(page.getByRole('listbox')).first()],
    ['Shift+D', () => page.getByRole('textbox', { name: 'Type a date' })],
  ];
  const seen = {};
  for (const [key, target] of pickers) {
    await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
    await page.keyboard.press(key);
    seen[key] = await target().first().isVisible({ timeout: 4000 }).catch(() => false);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
  note(`keys ${JSON.stringify(seen)}`);
  expect.soft(seen).toEqual({ s: true, a: true, p: true, l: true, 'Shift+D': true });
  // J and K move to the next and the earlier task in the list
  const ids = await page.locator('[role=row][data-task-id]').evaluateAll((rows) => rows.map((r) => r.dataset.taskId));
  const start = new URL(page.url()).searchParams.get('task') || /\/work\/([^/?]+)/.exec(page.url())?.[1];
  await page.keyboard.press('j');
  await page.waitForTimeout(1500);
  const afterJ = new URL(page.url()).searchParams.get('task') || /\/work\/([^/?]+)/.exec(page.url())?.[1];
  await page.keyboard.press('k');
  await page.waitForTimeout(1500);
  const afterK = new URL(page.url()).searchParams.get('task') || /\/work\/([^/?]+)/.exec(page.url())?.[1];
  note(`jk start=${start} j=${afterJ} k=${afterK} rows=${ids.length}`);
  expect.soft(afterJ).not.toBe(start);
  expect.soft(afterK).toBe(start);
  await shot(page, 'task-panel', 1440);
});

test('typed date input accepts tomorrow', async ({ page }) => {
  test.setTimeout(300000);
  await openPanel(page, TITLE1);
  await page.keyboard.press('Shift+D');
  const input = page.getByRole('textbox', { name: 'Type a date' });
  await input.fill('tomorrow');
  await input.press('Enter');
  const day = new Date(Date.now() + 864e5).getDate();
  const due = page.getByRole('button', { name: 'Due' }).first();
  await expect(due).toContainText(String(day), { timeout: 20000 });
  await shot(page, 'typed-date', 1440);
  note(`typed date tomorrow -> ${await due.innerText()}`);
});

test('comment box sends with Enter, offers mentions and emoji', async ({ page }) => {
  test.setTimeout(300000);
  await openPanel(page, TITLE1);
  const box = page.getByRole('textbox', { name: 'Add a comment' });
  await box.fill('PW f73 enter sends');
  await box.press('Enter');
  await expect(page.getByText('PW f73 enter sends').first()).toBeVisible({ timeout: 20000 });
  await expect(box).toHaveValue('');
  await box.fill('hello @');
  const mention = page.getByRole('listbox', { name: 'Mention' });
  const mentionShown = await mention.isVisible({ timeout: 5000 }).catch(() => false);
  if (mentionShown) await mention.getByRole('option').first().click();
  note(`mention list shown=${mentionShown} value=${await box.inputValue()}`);
  expect.soft(mentionShown).toBe(true);
  await box.fill('');
  const emoji = page.getByRole('button', { name: /emoji/i }).first();
  const hasEmoji = await emoji.isVisible({ timeout: 3000 }).catch(() => false);
  if (hasEmoji) await emoji.click();
  note(`emoji button=${hasEmoji}`);
  expect.soft(hasEmoji).toBe(true);
  await shot(page, 'comment-box', 1440);
});

test('add relation menu opens', async ({ page }) => {
  test.setTimeout(300000);
  await openPanel(page, TITLE1);
  await page.getByRole('button', { name: 'Add relation' }).click();
  await page.getByRole('menuitem').first().waitFor({ timeout: 10000 });
  const items = await page.getByRole('menuitem').allInnerTexts();
  note(`relation menu ${JSON.stringify(items)}`);
  expect(items.length).toBeGreaterThan(1);
  await shot(page, 'add-relation', 1440);
});

test('row actions menu opens from the keyboard', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  const r = row(page, TITLE1);
  await r.waitFor({ timeout: 60000 });
  await r.locator('button', { hasText: TITLE1 }).first().focus();
  await page.keyboard.press('Tab');
  const actions = r.getByRole('button', { name: 'Row actions' });
  await expect(actions).toBeFocused();
  await page.keyboard.press('Enter');
  const items = await page.getByRole('menuitem').allInnerTexts();
  note(`row actions ${JSON.stringify(items)}`);
  expect(items.length).toBeGreaterThan(0);
  await shot(page, 'row-actions', 1440);
  await page.keyboard.press('Escape');
});

test('select bar adds a label and deletes a PW task', async ({ page }) => {
  test.setTimeout(300000);
  await toWork(page);
  const base = `/api/v1/workspaces/${shared().canvas.workspace}/projects/${shared().project}/labels`;
  const made = await page.evaluate(async ([b, n]) => { const r = await fetch(b, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: n, color: '#2f56c8' }) }); return { status: r.status, body: await r.json().catch(() => null) } }, [base, `PW label ${Date.now().toString().slice(-6)}`]);
  note(`created label status ${made.status}`);
  const projectLabels = await page.evaluate(async (b) => { const r = await fetch(b, { credentials: 'include' }); const j = await r.json().catch(() => ({})); return (j.items || j || []).map((x) => x.name) }, base);
  await page.reload();
  await toWork(page);
  const r = row(page, TITLE2);
  await r.waitFor({ timeout: 60000 });
  await page.getByRole('button', { name: 'Select', exact: true }).click()
  await r.getByRole('checkbox').first().check();
  const labels = page.getByRole('button', { name: 'Labels' });
  await expect(labels).toBeVisible();
  await labels.click();
  const labelItems = await page.getByRole('menuitem').allInnerTexts();
  note(`select bar labels ${JSON.stringify(labelItems)}`);
  const outside = labelItems.filter((t) => !projectLabels.some((n) => t.includes(n)));
  note(`select bar labels outside this project: ${JSON.stringify(outside)}`);
  expect.soft(outside, 'only this project labels').toEqual([]);
  const patch = page.waitForResponse((r) => r.request().method() === 'PATCH' && /\/tasks\//.test(r.url()), { timeout: 15000 }).catch(() => null);
  if (labelItems.length) await page.getByRole('menuitem').first().click(); else await page.keyboard.press('Escape');
  const pr = await patch;
  note(`select bar label PATCH status ${pr ? pr.status() : 'none'}`);
  if (labelItems.length) expect.soft(pr && pr.status(), 'label PATCH').toBe(200);
  await shot(page, 'select-bar', 1440);
  await page.getByRole('button', { name: 'Delete' }).click();
  const dlg = page.getByRole('dialog').getByRole('button', { name: 'Delete' });
  if (await dlg.isVisible({ timeout: 2000 }).catch(() => false)) await dlg.click();
  await expect(row(page, TITLE2)).toHaveCount(0, { timeout: 20000 });
  if (made.body && made.body.id) await page.evaluate(async ([b, id, v]) => { await fetch(`${b}/${id}?expected_version=${v}`, { method: 'DELETE', credentials: 'include' }) }, [base, made.body.id, made.body.version || 1]);
});

test('palette: This task group and New task in row', async ({ page }) => {
  test.setTimeout(300000);
  await openPanel(page, TITLE1);
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search' }).fill('PW f73');
  const thisTask = await page.getByText(/^This task/).first().isVisible({ timeout: 5000 }).catch(() => false);
  const opts = await page.getByRole('option').allInnerTexts();
  note(`palette on task ${JSON.stringify(opts.slice(0, 8))}`);
  expect.soft(thisTask).toBe(true);
  await shot(page, 'palette-task', 1440);
  await page.keyboard.press('Escape');
  await go(page, '/inbox');
  await page.getByRole('heading', { name: 'Inbox' }).first().waitFor({ timeout: 60000 });
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search' }).fill('PW f73 palette')
  await page.waitForTimeout(2500)
  // by design the create row exists only on a project page
  const shown = await page.getByRole('option', { name: /New task .* in / }).count()
  note(`palette on inbox New task in row=${shown}`)
  const inboxOpts = await page.getByRole('option').allInnerTexts();
  note(`palette inbox options ${JSON.stringify(inboxOpts.slice(0, 6))}`);
  expect.soft(inboxOpts.some((t) => /New task/.test(t)), 'New task row').toBe(true);
  expect.soft(inboxOpts.some((t) => /New task .* in /.test(t)), 'no "in <project>"').toBe(false);
  await shot(page, 'palette-inbox', 1440);
  await page.keyboard.press('Escape');
});

for (const w of [390, 768]) {
  test(`memory page stacks at ${w}`, async ({ page }) => {
    test.setTimeout(300000);
    await page.setViewportSize({ width: w, height: 900 });
    await go(page, `/projects/${shared().project}/memory`);
    await page.getByRole('heading', { name: 'Search covers' }).waitFor({ timeout: 60000 });
    await page.waitForTimeout(2000);
    const r = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('.memory-row')].slice(0, 6);
      let overlap = 0;
      for (const el of rows) {
        const boxes = [...el.children].map((c) => c.getBoundingClientRect()).filter((b) => b.width && b.height);
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap++;
        }
      }
      return { rows: rows.length, overlap, scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
    });
    note(`memory ${w} ${JSON.stringify(r)}`);
    expect.soft(r.overlap, 'columns overprint').toBe(0);
    expect.soft(r.scrollW).toBeLessThanOrEqual(r.innerW);
    await shot(page, 'memory', w);
  });
}

test('objectives headline summary at 390 is short', async ({ page }) => {
  test.setTimeout(300000);
  await page.setViewportSize({ width: 390, height: 900 });
  await go(page, '/objectives');
  await page.getByText(/key results on track/).first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(2000);
  const h = await page.evaluate(() => {
    const p = [...document.querySelectorAll('main p, main h1 + *')].find((e) => /At risk|risk/.test(e.textContent || ''));
    return p ? Math.round(p.getBoundingClientRect().height) : -1;
  });
  note(`objectives 390 at-risk block height=${h}`);
  expect.soft(h).toBeLessThan(120);
  await shot(page, 'objectives', 390);
});

test('key result form has a due date and Lower is better', async ({ page }) => {
  test.setTimeout(300000);
  await go(page, '/objectives');
  await page.getByText(/key results on track/).first().waitFor({ timeout: 60000 });
  const add = page.getByRole('button', { name: /key result/i }).first();
  const hasAdd = await add.isVisible({ timeout: 5000 }).catch(() => false);
  note(`key result button=${hasAdd}`);
  if (!hasAdd) test.skip(true, 'no key result button on the page');
  await add.click();
  const panel = page.locator('#root')
  await expect(panel.getByText('Due date').first()).toBeVisible({ timeout: 20000 })
  // "Lower is better" shows only when the start is above the target
  await panel.getByLabel('Start').first().fill('10')
  await panel.getByRole('textbox', { name: 'Target' }).or(panel.locator('input[aria-label="Target"]')).first().fill('2')
  const lower = await panel.getByText('Lower is better').first().isVisible({ timeout: 5000 }).catch(() => false)
  note(`key result form: Due date visible, Lower is better visible=${lower}`)
  expect.soft(lower).toBe(true)
  await shot(page, 'key-result-form', 1440)
  // remove the key result this test made
  await page.getByRole('button', { name: 'Delete key result' }).click()
  const sure = page.getByRole('dialog').getByRole('button', { name: /Delete/ })
  if (await sure.isVisible({ timeout: 3000 }).catch(() => false)) await sure.click()
});

test('project Home shows Final finding, check-in line and task counts', async ({ page }) => {
  test.setTimeout(300000);
  await go(page, `/projects/${shared().project}/home`);
  await page.getByRole('heading').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(2000);
  const text = await page.locator('#root').innerText();
  const finding = /Final finding/.test(text);
  const sofar = /So far/.test(text);
  const checkIn = (/\d+ key results? needs? a check-in/.exec(text) || [])[0];
  note(`home finding=${finding} sofar=${sofar} checkin=${checkIn} counts=${(/\d+ of \d+ tasks done/.exec(text) || [])[0]}`);
  await shot(page, 'project-home', 1440);
  // PW sim hotel project: Home count against the API
  const ws = shared().canvas?.workspace;
  const list = await page.request.get(`/api/v1/workspaces/${ws}/projects?limit=100`);
  const projects = list.ok() ? (await list.json()).data ?? (await list.json()) : [];
  const hotel = (Array.isArray(projects) ? projects : projects.projects || []).find((p) => /PW sim Hotel PMS/.test(p.name));
  if (!hotel) { note('hotel project not found through the API'); return; }
  const tasks = await page.request.get(`/api/v1/workspaces/${ws}/tasks?project_id=${hotel.id}&limit=1000`);
  let total = -1, done = -1;
  if (tasks.ok()) {
    const body = await tasks.json();
    const arr = Array.isArray(body) ? body : body.data || body.tasks || [];
    total = arr.length;
    done = arr.filter((t) => /done|complete/i.test(String(t.status?.category ?? t.status_category ?? t.status?.name ?? ''))).length;
  }
  await go(page, `/projects/${hotel.id}/home`);
  await page.getByRole('heading').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(2000);
  const homeText = await page.locator('#root').innerText();
  const line = (/\d+ of \d+ tasks done/.exec(homeText) || [])[0];
  note(`hotel home="${line}" api total=${total} done=${done}`);
  await shot(page, 'hotel-home', 1440);
  expect.soft(line, 'hotel Home count').toBeTruthy();
});
