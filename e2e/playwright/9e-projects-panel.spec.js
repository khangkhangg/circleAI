const { test, expect, go, shared } = require('./helpers');

// The canvas project has a late task and a blocked task, see 9c-canvas.
const row = (page, name) => page.getByRole('region', { name: 'Timeline' }).getByRole('button', { name: new RegExp(name) }).first();
const open = async (page) => {
  const { name } = shared().canvas;
  await go(page, '/projects');
  await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'Timeline' }).click();
  await expect(row(page, name)).toBeVisible();
  return name;
};

test('hover card: shows after the pointer rests on a row, and Escape closes it', async ({ page }) => {
  const name = await open(page);
  await row(page, name).hover();
  await page.waitForTimeout(500);
  const card = page.getByRole('tooltip');
  await expect(card).toBeVisible();
  await expect(card).toContainText(name);
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
});

test('click panel: Late and blocked shows only for a row with flags, and Open roadmap goes to the roadmap', async ({ page }) => {
  const { project } = shared().canvas;
  const name = await open(page);
  await row(page, 'General').click();
  await expect(page.getByRole('link', { name: 'Open roadmap' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Late and blocked' })).toHaveCount(0);
  await row(page, name).click();
  await expect(page.getByRole('heading', { name: 'Late and blocked' })).toBeVisible();
  const link = page.getByRole('link', { name: 'Open roadmap' });
  await expect(link).toHaveAttribute('href', `/projects/${project}/roadmap`);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`/projects/${project}/roadmap$`));
});

test('late and blocked pill: the hover card says how many tasks are late and blocked', async ({ page }) => {
  const name = await open(page);
  await row(page, name).hover();
  await page.waitForTimeout(500);
  await expect(page.getByRole('tooltip')).toContainText(/\d+ late|\d+ blocked/);
});
