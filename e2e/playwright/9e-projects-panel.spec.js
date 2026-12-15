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
  await expect(page.locator('a', { hasText: 'Open roadmap' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Late and blocked' })).toHaveCount(0);
  await row(page, name).click();
  await expect(page.getByRole('heading', { name: 'Late and blocked' })).toBeVisible();
  const link = page.locator('a', { hasText: 'Open roadmap' });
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

// The portfolio the page itself loaded, so the period matches what is on screen.
const withPortfolio = async (page) => {
  const loaded = page.waitForResponse((r) => /\/portfolio(\?|$)/.test(r.url()) && r.ok(), { timeout: 120000 });
  const name = await open(page);
  return { name, portfolio: await (await loaded).json() };
};

test('click panel: key results under Serves have a state chip and an Open objective link', async ({ page }) => {
  await open(page);
  await row(page, 'Meridian patient portal').click();
  await expect(page.getByRole('heading', { name: 'Serves' })).toBeVisible();
  const links = page.locator('a', { hasText: 'Open objective' });
  await expect(links.first()).toBeVisible();
  await expect(links.first()).toHaveAttribute('href', /^\/objectives\?period=/);
  const line = links.first().locator('xpath=..');
  expect((await line.innerText()).replace('Open objective', '').trim().length, 'the key result line has a name and a state chip').toBeGreaterThan(3);
});

test('click panel: late and blocked tasks have a due line and an owner, and Change objectives is collapsed', async ({ page }) => {
  const name = await open(page);
  await row(page, name).click();
  const heading = page.getByRole('heading', { name: 'Late and blocked' });
  await expect(heading).toBeVisible();
  const detail = heading.locator('xpath=following-sibling::div[1]//p[2]');
  expect((await detail.innerText()).trim().length, 'due line and owner').toBeGreaterThan(3);
  const change = page.getByRole('button', { name: /^Change objectives/ });
  await expect(change).toHaveAttribute('aria-expanded', 'false');
  await change.click();
  await expect(change).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('switch').first()).toBeVisible();
});

test('late and blocked pill: late and blocked counts equal the portfolio flags', async ({ page }) => {
  const { name, portfolio } = await withPortfolio(page);
  const facts = portfolio.projects.find((p) => p.id === shared().canvas.project);
  expect(facts, `${name} is in the portfolio`).toBeTruthy();
  const late = facts.flags_late ?? 0;
  const blocked = (facts.flags_total ?? 0) - late;
  await row(page, name).hover();
  await page.waitForTimeout(500);
  const text = await page.getByRole('tooltip').innerText();
  const count = (word) => Number((text.match(new RegExp(`(\\d+) ${word}`)) ?? [0, 0])[1]);
  expect({ late: count('late'), blocked: count('blocked') }).toEqual({ late, blocked });
});

test('the Projects page logs no console error', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/Loading the font/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await open(page);
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('hover card with the panel open stays inside the window at 1440', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const name = await open(page);
  await row(page, name).click();
  await expect(page.getByRole('button', { name: 'Close panel' })).toBeVisible();
  await row(page, name).hover();
  await page.waitForTimeout(500);
  const box = await page.getByRole('tooltip').boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(1440);
  const panel = await page.getByRole('button', { name: 'Close panel' }).boundingBox();
  expect(box.x + box.width, 'the card does not run under the panel').toBeLessThanOrEqual(panel.x + 1);
});
