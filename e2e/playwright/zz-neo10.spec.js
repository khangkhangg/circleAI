// Neo10 board scenario pictures and numbers. Run: sh e2e/playwright/run.sh zz-neo10
const fs = require('fs');
const path = require('path');
const { test } = require('./helpers');
const PID = '01a2b37e-eb3a-7036-865f-6482c7f63fe3';
const dir = path.join(__dirname, '../../docs/build/shots-pi/2026-12-27-neo10');
const out = [];

test('neo10 board', async ({ page }) => {
  test.setTimeout(600_000);
  fs.mkdirSync(dir, { recursive: true });
  const shot = (n) => page.screenshot({ path: path.join(dir, n + '.png') }).catch(() => {});
  const url = (q) => `http://localhost:5275/projects/${PID}/work?view=board${q}`;
  const settle = async () => { await page.waitForTimeout(4500); };

  // design board
  const b = await page.context().newPage();
  await b.setViewportSize({ width: 1440, height: 900 });
  await b.goto('file:///C:/Projects/CircleAI/design-debate/project/Board-assign-1440.dc.html').catch(() => {});
  await b.waitForTimeout(2500);
  await b.screenshot({ path: path.join(dir, 'board-design-1440.png') }).catch(() => {});
  await b.goto('file:///C:/Projects/CircleAI/design-debate/project/Board-assign-lanes-1440.dc.html').catch(() => {});
  await b.waitForTimeout(2500);
  await b.screenshot({ path: path.join(dir, 'board-design-lanes-1440.png') }).catch(() => {});
  await b.close();

  for (const w of [1440, 1024, 390]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(url('&group=owner'), { timeout: 120000 });
    await settle();
    await shot(`lanes-${w}`);
    await page.goto(url(''), { timeout: 120000 });
    await settle();
    await shot(`status-${w}`);
    out.push([`scroll-${w}`, await page.evaluate(() => [...document.querySelectorAll('main')].map((e) => [e.scrollWidth, e.clientWidth]))]);
    out.push([`card-${w}`, await page.evaluate(() => {
      const c = document.querySelector('section[aria-label*=" task"] div.group.relative'); if (!c) return null;
      const r = c.getBoundingClientRect(); const s = getComputedStyle(c);
      const av = c.querySelector('[role=img],button'); const ar = av && av.getBoundingClientRect();
      return { h: Math.round(r.height), w: Math.round(r.width), text: c.innerText.replace(/\n/g, '|'), av: ar && [Math.round(ar.width), Math.round(ar.height)], title: getComputedStyle(c.querySelector('span,div,p') || c).fontSize, radius: s.borderRadius };
    })]);
  }

  // hover and drag at 1440
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url('&group=owner'), { timeout: 120000 });
  await settle();
  const cards = page.locator('section[aria-label*=" task"] div.group.relative');
  out.push(['cards', await cards.count()]);
  const c0 = cards.first();
  await c0.hover(); await page.waitForTimeout(400); await shot('hover-card-1440');
  await c0.focus(); await page.keyboard.press('a'); await page.waitForTimeout(800); await shot('key-a-1440');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  // drag a card from one lane to another lane (same status column) with the mouse
  const names = await cards.allInnerTexts();
  out.push(['names', names.map((t) => t.replace(/\n/g, '|'))]);
  const src = page.locator('section[aria-label*=" task"] div.group.relative', { hasText: 'Review the contract' });
  const lanes = page.locator('text=Role Admin').first();
  const sb = await src.boundingBox(); const lb = await lanes.boundingBox();
  out.push(['dragfrom', sb, 'laneAdmin', lb]);
  if (sb && lb) {
    await page.mouse.move(sb.x + 60, sb.y + 20); await page.mouse.down();
    await page.mouse.move(sb.x + 70, sb.y + 5, { steps: 4 });
    await page.mouse.move(lb.x + 120, lb.y + 70, { steps: 12 });
    await page.waitForTimeout(500); await shot('drag-over-admin-1440');
    await page.mouse.up(); await page.waitForTimeout(1500); await shot('drag-dropped-1440');
  }
  out.push(['after', (await cards.allInnerTexts()).map((t) => t.replace(/\n/g, '|'))]);
  out.push(['toast', await page.locator('[role=status],[role=alert]').allInnerTexts()]);
  // drag to Todo column (status change) for the first card
  const first = page.locator('section[aria-label*=" task"] div.group.relative').first();
  const fb = await first.boundingBox();
  const todo = await page.getByText(/^Todo\b/).first().boundingBox();
  if (fb && todo) {
    await page.mouse.move(fb.x + 60, fb.y + 20); await page.mouse.down();
    await page.mouse.move(todo.x + 100, todo.y + 120, { steps: 12 });
    await page.mouse.up(); await page.waitForTimeout(1500); await shot('drag-status-1440');
  }
  out.push(['after2', (await page.locator('section[aria-label*=" task"] div.group.relative').allInnerTexts()).map((t) => t.replace(/\n/g, '|'))]);

  // phone: open picker on a card
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url('&group=owner'), { timeout: 120000 });
  await settle();
  const av = page.locator('section[aria-label*=" task"] div.group.relative button').first();
  if (await av.count()) { const r = await av.boundingBox(); out.push(['phone-avatar-btn', r]); await av.click().catch(() => {}); await page.waitForTimeout(800); await shot('phone-picker-390'); }
  await page.keyboard.press('Escape');
  // who picker at phone
  await page.goto(url('&who=me'), { timeout: 120000 }); await settle(); await shot('phone-who-390');
  // 1024 who + list + timeline
  await page.setViewportSize({ width: 1024, height: 768 });
  for (const v of ['list', 'timeline']) { await page.goto(`http://localhost:5275/projects/${PID}/work?view=${v}&who=01a28287-5321-795e-b3d8-2139cd0769f5`, { timeout: 120000 }); await settle(); await shot(`who-${v}-1024`); }
  fs.writeFileSync(path.join(dir, 'neo10-numbers.json'), JSON.stringify(out, null, 1));
});
