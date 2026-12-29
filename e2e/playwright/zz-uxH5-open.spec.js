const { test, signIn, go } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
const PID = '01a2ac29-af2c-7370-9dc7-7235ae8b5e04';
const res = {};
const meas = (page) => page.evaluate(() => {
  const cands = [...document.querySelectorAll('[role=dialog],[role=alertdialog],section[aria-label],aside,[data-slot=sheet-content],[data-state=open][role=menu]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 80 && !/Notifications/.test(e.getAttribute('aria-label') || ''); });
  const d = cands[cands.length - 1]; if (!d) return null;
  const cs = e => getComputedStyle(e); const r = d.getBoundingClientRect();
  let a = d, anim = []; for (let i = 0; i < 3 && a; i++, a = a.parentElement) anim.push(cs(a).animationName + ' ' + cs(a).animationDuration + ' ' + cs(a).transitionDuration);
  const ctrls = [...d.querySelectorAll('button,input,textarea,select,[role=combobox],a')].map(e => { const b = e.getBoundingClientRect(); return [e.tagName, (e.getAttribute('aria-label') || e.innerText || e.placeholder || e.value || '').trim().slice(0, 20), Math.round(b.width), Math.round(b.height)]; });
  const fonts = {}; [...d.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim()).forEach(e => { const k = cs(e).fontSize + '/' + cs(e).fontWeight; fonts[k] = (fonts[k] || 0) + 1; });
  return { tag: d.tagName, role: d.getAttribute('role'), label: d.getAttribute('aria-label'), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), anim, fonts, ctrls: ctrls.slice(0, 40), sw: [d.scrollWidth, d.clientWidth], text: d.innerText.replace(/\n+/g, ' | ').slice(0, 500) };
});
async function step(page, name, fn) {
  try { await fn(); await page.waitForTimeout(2500); await page.screenshot({ path: `${OUT}/pw-${name}.png` }); res[name] = await meas(page); }
  catch (e) { res[name] = 'ERR ' + String(e).slice(0, 160); await page.screenshot({ path: `${OUT}/pw-${name}-err.png` }).catch(() => {}); }
  fs.writeFileSync(process.env.TEMP + '/uxH5.json', JSON.stringify(res, null, 1));
}
test('uxH open', async ({ page }) => {
  test.setTimeout(1500000);
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  await step(page, 'newobj-dialog', async () => { await page.getByRole('button', { name: 'New objective' }).first().click({ timeout: 20000 }); });
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  res.newobjEsc = await page.evaluate(() => !!document.querySelector('[role=dialog]'));
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  await step(page, 'obj-panel', async () => { await page.locator('[data-objectives-main] button', { hasText: /^Verify test objective$/ }).first().click({ timeout: 20000 }); });
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  await step(page, 'obj-more-menu', async () => { await page.getByRole('button', { name: /^More for Verify test objective/ }).first().click({ timeout: 20000, force: true }); });
  await go(page, '/projects'); await page.waitForTimeout(2500);
  await step(page, 'projects-list', async () => {});
  await step(page, 'project-panel', async () => { await page.getByText('UX test 2026-12-25 panels P1', { exact: true }).first().click({ timeout: 20000 }); });
  await go(page, `/projects/${PID}/roadmap`); await page.waitForTimeout(2500);
  await step(page, 'roadmap-ms-row', async () => { await page.getByText('UX test 2026-12-25 panels milestone', { exact: true }).first().click({ timeout: 20000 }); });
  await step(page, 'roadmap-task-row', async () => { await page.getByText('UX test 2026-12-25 panels task A', { exact: true }).first().click({ timeout: 20000 }); });
  await go(page, `/projects/${PID}/work?view=timeline`); await page.waitForTimeout(2500);
  await step(page, 'timeline-item', async () => { await page.getByText(/panels task A/).first().click({ timeout: 20000 }); });
  await go(page, '/decisions'); await page.waitForTimeout(2500);
  await step(page, 'decision-row', async () => { await page.getByText('Release: go', { exact: true }).first().click({ timeout: 20000 }); });
  await go(page, '/decisions'); await page.waitForTimeout(2500);
  await step(page, 'decision-add', async () => { await page.getByRole('button', { name: 'Add decision' }).first().click({ timeout: 20000 }); });
  await go(page, '/my-okrs'); await page.waitForTimeout(2500);
  await step(page, 'myokrs-checkin-sheet', async () => { await page.getByRole('button', { name: /^Check in/ }).first().click({ timeout: 20000 }); });
  await go(page, '/alignment'); await page.waitForTimeout(2500);
  await step(page, 'align-obj', async () => { await page.getByText('PW seed objective two', { exact: false }).first().click({ timeout: 20000 }); });
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  await step(page, 'period-picker', async () => { await page.getByRole('button', { name: /Q4 2026/ }).first().click({ timeout: 20000 }); });
});
