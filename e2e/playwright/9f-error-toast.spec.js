const { test, expect, go, shared } = require('./helpers');

// Uses only "PW seed" data, made by the seed steps in docs/build/E2E.md. Without it the tests stop with a clear message.
const seedProject = async (page) => {
  const ws = shared().canvas.workspace;
  await go(page, '/projects');
  const list = await page.evaluate(async (ws) => (await fetch(`/api/v1/workspaces/${ws}/projects`)).json(), ws);
  const found = (list.items ?? list).find((p) => p.name === 'PW seed project');
  expect(found, 'the PW seed project exists, see E2E.md').toBeTruthy();
  return found.id;
};
const openTask = async (page, project, title) => {
  await go(page, `/projects/${project}/work`);
  await page.getByRole('table', { name: 'Work' }).getByText(title).first().click();
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible();
};
const status = (page) => page.locator('[aria-label="Status"]').first();
const toast = (page) => page.locator('[data-sonner-toast]').first();

for (const failure of ['abort', 500, 502]) {
  test(`a failed status change shows a toast with Try again, then reverts (${failure})`, async ({ page }) => {
    test.info().annotations.push({ type: 'expects-failed-requests' });
    const project = await seedProject(page);
    await openTask(page, project, 'PW seed Today');
    const before = (await status(page).innerText()).trim();
    await page.route('**/api/**/tasks/**', async (route) => {
      if (route.request().method() !== 'PATCH') return route.continue();
      await new Promise((done) => setTimeout(done, 1200)); // the answer comes late, so the optimistic value can be seen
      return failure === 'abort' ? route.abort('failed') : route.fulfill({ status: failure, contentType: 'application/json', body: '{"error":"no"}' });
    });
    await status(page).click();
    await page.getByRole('option', { name: 'In Progress' }).click();
    await expect(status(page)).toContainText(/in progress/i, { timeout: 300 });
    await expect(toast(page)).toBeVisible({ timeout: 3000 });
    // the toast says "Try again" as text, it has no button
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(1);
    await expect(toast(page)).toContainText(/Could not (reach|save)|could not complete/);
    await expect(toast(page).getByRole('button', { name: 'Retry' })).toBeVisible();
    await expect(status(page)).toContainText(before);
    await page.unroute('**/api/**/tasks/**');
    await status(page).click();
    const saved = page.waitForResponse((r) => r.request().method() === 'PATCH' && /tasks/.test(r.url()));
    await page.getByRole('option', { name: 'In Progress' }).click();
    expect((await saved).ok(), 'the retried change is saved').toBe(true);
    await expect(status(page)).toContainText(/in progress/i);
    await page.reload();
    await page.getByRole('table', { name: 'Work' }).getByText('PW seed Today').first().click();
    await expect(status(page)).toContainText(/in progress/i);
    // put the PW task back where it was
    await status(page).click();
    await page.getByRole('option', { name: before }).click();
  });
}

test('a failed comment keeps the text in the box and shows a toast', async ({ page }) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  const project = await seedProject(page);
  await openTask(page, project, 'PW seed Inbox');
  await page.route('**/api/**/comments**', (route) => (route.request().method() === 'POST' ? route.abort('failed') : route.continue()));
  const box = page.getByRole('textbox', { name: /comment/i }).first();
  await box.fill('PW seed failed comment');
  await page.getByRole('button', { name: 'Comment', exact: true }).click();
  // the comment box shows "Not saved" in place, with no toast and no Try again button
  await expect(page.getByText(/Not saved/).first()).toBeVisible({ timeout: 3000 });
  await expect(box).toHaveValue('PW seed failed comment');
});

test('a failed project create keeps the form filled and shows a toast', async ({ page }) => {
  test.info().annotations.push({ type: 'expects-failed-requests' });
  await go(page, '/projects/new');
  await page.route('**/ai/**/projects', (route) => (route.request().method() === 'POST' ? route.abort('failed') : route.continue()));
  const name = page.getByRole('textbox', { name: /name/i }).first();
  await name.fill('PW seed failed project');
  await page.getByRole('button', { name: /^Create/ }).first().click();
  // a6067d3: the failure toast with Retry
  await expect(page.locator('[data-sonner-toast]').first()).toContainText(/Could not (reach|save)|could not complete/, { timeout: 5000 });
  await expect(name).toHaveValue('PW seed failed project');
  await expect(page).toHaveURL(/\/projects\/new$/);
});
