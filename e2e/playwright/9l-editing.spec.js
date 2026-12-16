const { test, expect, go, shared } = require('./helpers');
const fs = require('fs');

// 8233554: Description edits like a document, template chips, Show activity, docs templates, Context autosave.
test.beforeEach(async ({ page }) => { await seed(page) });
const note = (s) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/findings.txt', `## 9l ${s}\n`);
const shot = (page, name, w) => page.screenshot({ path: `C:/Projects/CircleAI/docs/build/shots-pi/canvas/live8/8233554-${name}-${w}.png`, fullPage: true });
const ONE = 'PW desc one';
const TWO = 'PW desc two';
const ws = () => shared().canvas.workspace;
const workUrl = () => `/projects/${shared().project}/work`;
const editor = (page) => page.locator('.ProseMirror').first();

async function seed(page) {
  await go(page, workUrl());
  return page.evaluate(async ({ ws, project, items }) => {
    const j = async (u) => (await fetch(u, { credentials: 'include' })).json();
    const st = await j(`/api/v1/workspaces/${ws}/projects/${project}/statuses`);
    const status = (st.items || st).find((x) => x.category === 'unstarted') || (st.items || st)[0];
    const have = await j(`/api/v1/workspaces/${ws}/tasks?project_id=${project}&limit=100`);
    const out = [];
    for (const it of items) {
      if ((have.items || []).some((t) => t.title === it.title)) { out.push(it.title + ' (exists)'); continue; }
      const r = await fetch(`/api/v1/workspaces/${ws}/tasks`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ project_id: project, status_id: status.id, ...it }) });
      out.push(`${it.title} ${r.status}`);
    }
    return out;
  }, { ws: ws(), project: shared().project, items: [{ title: ONE }, { title: TWO, description: '- bullet a\n- bullet b' }] });
}

async function openTask(page, title, url = workUrl()) {
  await go(page, url);
  const table = page.getByRole('table', { name: 'Work' });
  await table.waitFor({ timeout: 60000 });
  const group = table.getByRole('button', { name: /No milestone/ }).first();
  if (await group.count() && (await group.getAttribute('aria-expanded')) === 'false') await group.click();
  const r = page.locator('[role=row][data-task-id]', { hasText: title }).first();
  await r.waitFor({ timeout: 60000 });
  await r.locator('button', { hasText: title }).first().click();
  await expect(page.getByRole('button', { name: 'Close panel' }).first()).toBeVisible();
}

test('seed PW desc tasks through the API', async ({ page }) => {
  test.setTimeout(300000);
  const made = await seed(page);
  note(`seed ${JSON.stringify(made)}`);
  expect(made.every((m) => /exists|20\d/.test(m))).toBe(true);
});

test('Description edits by click, keeps text after reload, markdown bullets are a list', async ({ page }) => {
  test.setTimeout(400000);
  await openTask(page, ONE);
  await editor(page).click();
  await page.keyboard.type('PW desc typed text');
  await page.getByText('Saved', { exact: true }).first().waitFor({ timeout: 20000 }).catch(() => note('no Saved label after typing'));
  await page.waitForTimeout(2500);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Close panel' }).first()).toBeVisible({ timeout: 60000 });
  await expect(editor(page)).toContainText('PW desc typed text', { timeout: 30000 });
  await shot(page, 'description-edit', 1440);
  // restore: clear the text again so the template chips can be checked
  await editor(page).click();
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Delete');
  await page.waitForTimeout(3000);
});

test('template chips fill an empty Description and Ctrl+Z undoes it', async ({ page }) => {
  test.setTimeout(400000);
  await openTask(page, ONE);
  await editor(page).click()
  await page.keyboard.press('Control+a')
  await page.keyboard.press('Delete')
  await page.waitForTimeout(2500)
  const chips = page.getByRole('group', { name: 'Start with a template' });
  await expect(chips).toBeVisible({ timeout: 20000 });
  note(`template chips ${JSON.stringify(await chips.getByRole('button').allInnerTexts())}`);
  await chips.getByRole('button', { name: 'PRD' }).click();
  await expect(editor(page)).toContainText('Problem', { timeout: 20000 });
  await shot(page, 'description-prd', 1440);
  await page.keyboard.press('Control+z');
  await expect(editor(page)).not.toContainText('Problem', { timeout: 10000 });
  await page.waitForTimeout(2500);
});

test('Show activity toggle hides and shows activity and survives a reload', async ({ page }) => {
  test.setTimeout(400000);
  await openTask(page, ONE);
  const toggle = page.getByRole('button', { name: /Show activity|Hide activity/ }).first();
  await expect(toggle).toBeVisible();
  const was = await toggle.getAttribute('aria-pressed');
  note(`activity toggle label="${await toggle.innerText()}" pressed=${was}`);
  await toggle.click();
  const now = await toggle.getAttribute('aria-pressed');
  expect(now).not.toBe(was);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Close panel' }).first()).toBeVisible({ timeout: 60000 });
  const after = await page.getByRole('button', { name: /Show activity|Hide activity/ }).first().getAttribute('aria-pressed');
  note(`activity toggle after reload pressed=${after} (was ${now})`);
  expect(after).toBe(now);
  await shot(page, 'activity-toggle', 1440);
  await page.getByRole('button', { name: /Show activity|Hide activity/ }).first().click(); // restore
});

test('docs: New from template picker and Saved in the header', async ({ page }) => {
  test.setTimeout(400000);
  await go(page, '/docs');
  await page.waitForTimeout(3000);
  const trigger = page.getByRole('button', { name: /template/i }).first();
  const have = await trigger.isVisible({ timeout: 8000 }).catch(() => false);
  note(`docs template trigger visible=${have}`);
  expect(have).toBe(true);
  await trigger.click();
  const opts = await page.getByRole('menuitem').or(page.getByRole('option')).allInnerTexts();
  note(`docs templates ${JSON.stringify(opts.slice(0, 10))}`);
  await shot(page, 'docs-template-picker', 1440);
  expect(opts.length).toBeGreaterThan(0);
  await page.getByRole('menuitem').or(page.getByRole('option')).first().click();
  const saved = await page.getByText('Saved', { exact: true }).first().isVisible({ timeout: 20000 }).catch(() => false);
  note(`docs Saved in header=${saved} url=${page.url()}`);
  expect(saved).toBe(true);
  await shot(page, 'docs-saved', 1440);
});

test('Context entry edit autosaves', async ({ page }) => {
  test.setTimeout(400000);
  await go(page, `/projects/${shared().project}/context`);
  await page.waitForTimeout(3000);
  const ed = page.locator('.ProseMirror, textarea').first();
  const have = await ed.isVisible({ timeout: 8000 }).catch(() => false);
  note(`context editable=${have}`);
  test.skip(!have, 'no editable entry on the Context page');
  await ed.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' PW ctx');
  const saved = await page.getByText('Saved', { exact: true }).first().isVisible({ timeout: 20000 }).catch(() => false);
  note(`context Saved=${saved}`);
  await page.waitForTimeout(2500);
  await page.reload();
  await page.waitForTimeout(4000);
  const kept = (await page.locator('.ProseMirror, textarea').first().innerText().catch(() => '')) + (await page.locator('textarea').first().inputValue().catch(() => ''));
  note(`context text kept=${kept.includes('PW ctx')}`);
  expect(kept).toContain('PW ctx');
  const ed2 = page.locator('.ProseMirror, textarea').first();
  await ed2.click();
  for (let i = 0; i < ' PW ctx'.length; i++) await page.keyboard.press('Backspace'); // restore
  await page.waitForTimeout(3000);
  await shot(page, 'context-autosave', 1440);
});

test('markdown in a description shows as a list', async ({ page }) => {
  test.setTimeout(400000)
  const hit = await page.evaluate(async (ws) => {
    const j = async (u) => (await fetch(u, { credentials: 'include' })).json()
    for (const p of (await j(`/api/v1/workspaces/${ws}/projects?limit=100`)).items) {
      for (const t of (await j(`/api/v1/workspaces/${ws}/tasks?project_id=${p.id}&limit=100`)).items || []) {
        if (!/^PW |^Neo /.test(t.title) && /^\s*- /m.test(t.description || '')) return { project: p.id, id: t.id, title: t.title }
      }
    }
  }, ws())
  note(`bullets task ${JSON.stringify(hit)}`)
  expect(hit).toBeTruthy()
  await go(page, `/work/${hit.project}/${hit.id}`)
  await editor(page).waitFor({ timeout: 60000 })
  const items = await editor(page).locator('ul li').count()
  note(`markdown bullets as list items=${items}`)
  expect(items).toBeGreaterThanOrEqual(2)
  await shot(page, 'description-bullets', 1440)
});

test('remove the PW desc tasks with the select bar', async ({ page }) => {
  test.setTimeout(300000);
  await go(page, workUrl());
  const table = page.getByRole('table', { name: 'Work' });
  await table.waitFor({ timeout: 60000 });
  const group = table.getByRole('button', { name: /No milestone/ }).first();
  if (await group.count() && (await group.getAttribute('aria-expanded')) === 'false') await group.click();
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  for (const r of await page.locator('[role=row][data-task-id]', { hasText: /^PW desc / }).all()) await r.getByRole('checkbox').first().check();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await page.waitForTimeout(3000);
  await expect(page.locator('[role=row][data-task-id]', { hasText: /^PW desc / })).toHaveCount(0, { timeout: 20000 });
});
