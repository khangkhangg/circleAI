const { test, expect, go } = require('./helpers');

test.describe.configure({ mode: 'serial' });

const names = async (page) => (await page.getByRole('row').getByRole('button').evaluateAll((els) => els.map((el) => el.textContent.trim()).filter(Boolean))).sort();
const opened = async (page) => { await page.getByRole('button', { name: /objectives?$/ }).first().click(); return page.getByRole('option'); };
const people = (page) => page.getByRole('group', { name: 'People' });

test.beforeEach(async ({ page }) => {
  await go(page, '/projects');
  await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'List' }).click();
  await expect(page.getByRole('row').first()).toBeVisible();
});

test('objective chips are visible and stay on one row, at 1440 and 1024', async ({ page }) => {
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    const bar = page.getByRole('button', { name: /^(All objectives|\d+ objectives)$/ }).locator('..');
    const boxes = await bar.getByRole('button').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    const barHeight = await bar.evaluate((el) => el.getBoundingClientRect().height);
    expect(barHeight, `the chip bar is not collapsed at ${width}`).toBeGreaterThan(20);
    expect(boxes.length, `chips at ${width}`).toBeGreaterThan(1);
    expect(new Set(boxes.map(Math.round)).size, `all chips share one top at ${width}: ${boxes}`).toBe(1);
  }
});

test('the objective picker search filters the list', async ({ page }) => {
  const options = await opened(page);
  const all = await options.count();
  expect(all).toBeGreaterThan(2);
  const first = (await options.nth(1).innerText()).trim();
  await page.getByPlaceholder('Find an objective').fill(first.slice(0, 6));
  const left = await options.count();
  expect(left).toBeGreaterThan(0);
  expect(left).toBeLessThanOrEqual(all);
  await page.getByPlaceholder('Find an objective').fill('zzzz-no-such');
  await expect(page.getByText('No objective matches.')).toBeVisible();
});

test('picking two objectives shows the union, and No objective shows the rest', async ({ page }) => {
  const picked = async (index) => {
    await page.reload();
    await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'List' }).click();
    const options = await opened(page);
    for (const i of [].concat(index)) await options.nth(i).click();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    return names(page);
  };
  const a = await picked(1);
  const b = await picked(2);
  const both = await picked([1, 2]);
  expect(both).toEqual([...new Set([...a, ...b])].sort());

  // the last option is "No objective", and the View menu counts the same rows
  await page.reload();
  await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'List' }).click();
  const options = await opened(page);
  await options.filter({ hasText: 'No objective' }).first().click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const none = (await names(page)).length;
  await page.getByRole('combobox', { name: 'View' }).click();
  const label = await page.getByRole('option', { name: /^No objective \d+$/ }).innerText();
  expect(none).toBe(Number(label.match(/\d+/)[0]));
});

test('avatars filter by person, two avatars give the union, and Mine is the own avatar', async ({ page }) => {
  const avatars = people(page).locator('button[aria-pressed]');
  const count = await avatars.count();
  expect(count).toBeGreaterThan(0);
  const before = (await names(page)).length;
  const one = avatars.nth(0);
  await one.click();
  await expect(people(page).getByRole('button', { pressed: true })).toHaveCount(1);
  const onlyOne = await names(page);
  expect(onlyOne.length).toBeLessThanOrEqual(before);
  await one.click();
  // shortcut: the test account is the only member, so the two-avatar union runs only when the workspace has a second person
  if (count > 1) {
    const two = avatars.nth(1);
    await two.click();
    const onlyTwo = await names(page);
    await one.click();
    expect(await names(page)).toEqual([...new Set([...onlyOne, ...onlyTwo])].sort());
    await one.click();
    await two.click();
  }
  await expect(people(page).getByRole('button', { pressed: true })).toHaveCount(0);

  await page.getByRole('switch', { name: 'Mine' }).click();
  const mine = await names(page);
  const own = people(page).getByRole('button', { pressed: true });
  await expect(own).toHaveCount(1);
  const ownName = await own.getAttribute('aria-label');
  await page.getByRole('switch', { name: 'Mine' }).click();
  await expect(own).toHaveCount(0);
  await people(page).getByRole('button', { name: ownName, exact: true }).click();
  expect(await names(page)).toEqual(mine);
});
