const { test, signIn, go } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
test('uxH kr measure', async ({ page }) => {
  test.setTimeout(900000);
  const res = {};
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await go(page, '/objectives'); await page.waitForTimeout(2500);
  await page.locator('[data-objectives-main] button', { hasText: /^Tasks done in a milestone$/ }).nth(1).click({ timeout: 30000 });
  await page.waitForTimeout(2500);
  const info = (sel) => page.evaluate((sel) => {
    const h = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Work that moves this');
    let p = h; while (p && !(p.getBoundingClientRect().width > 300 && p.getBoundingClientRect().height > 600)) p = p.parentElement;
    if (!p) return null;
    const cs = e => getComputedStyle(e);
    const chain = []; for (let e = p; e && e !== document.body; e = e.parentElement) chain.push(e.tagName + '[' + (e.getAttribute('role') || '') + '|' + (e.getAttribute('aria-label') || '') + ']' + Math.round(e.getBoundingClientRect().width));
    const r = p.getBoundingClientRect();
    const els = [...p.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim());
    const fonts = {}; els.forEach(e => { const k = cs(e).fontSize + '/' + cs(e).fontWeight; fonts[k] = (fonts[k] || 0) + 1; });
    const ctrls = [...p.querySelectorAll('button,input,textarea,select,[role=button],[role=combobox],a')].map(e => { const b = e.getBoundingClientRect(); return [e.tagName, (e.getAttribute('aria-label') || e.innerText || e.value || '').trim().slice(0, 20), Math.round(b.x), Math.round(b.width), Math.round(b.height), cs(e).borderTopWidth, cs(e).borderRadius]; });
    const heads = els.filter(e => ['Edit', 'Work that moves this'].includes(e.textContent.trim())).map(e => [e.textContent, e.tagName, cs(e).fontSize, cs(e).fontWeight]);
    const title = els.find(e => e.textContent.trim() === 'Tasks done in a milestone');
    return { chain, x: r.x, w: r.width, h: r.height, anim: cs(p).animationName + ' ' + cs(p).animationDuration + ' ' + cs(p).transitionDuration, parentAnim: cs(p.parentElement).animationName + ' ' + cs(p.parentElement).animationDuration, fonts, ctrls, heads, title: title && [title.tagName, cs(title).fontSize, cs(title).fontWeight], bg: cs(p).backgroundColor, shadow: cs(p).boxShadow, ring: !!p.querySelector('svg circle'), sticky: [...p.querySelectorAll('*')].filter(e => cs(e).position === 'sticky').length, sw: [p.scrollWidth, p.clientWidth] };
  });
  res.panel1440 = await info();
  // keyboard order and focus ring
  const order = [];
  await page.locator('input[value="Tasks done in a milestone"]').first().focus().catch(() => {});
  for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return [a.tagName, (a.getAttribute('aria-label') || a.innerText || a.value || '').trim().slice(0, 22), c.outlineStyle + ' ' + c.outlineWidth, c.boxShadow.slice(0, 40)]; })); }
  res.tab = order;
  await page.screenshot({ path: `${OUT}/pw-kr-panel-focus-1440.png` });
  // hover a field (Playwright)
  const nm = page.locator('input[value="Tasks done in a milestone"]').first();
  res.nameHover = await page.evaluate(() => 0);
  await page.locator('[data-objectives-main] button', { hasText: /^Tasks done in a milestone$/ }).nth(1).hover({ timeout: 10000 }).catch(()=>{});
  // Esc inside a field with edit, then revert
  await nm.focus(); await page.keyboard.type('X'); await page.keyboard.press('Escape'); await page.waitForTimeout(800);
  res.escWithDirty = { open: await page.getByText('Work that moves this').count(), val: await nm.inputValue().catch(() => null) };
  await page.screenshot({ path: `${OUT}/pw-kr-panel-esc-dirty-1440.png` });
  if (await page.getByText('Work that moves this').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); res.exit150 = await page.getByText('Work that moves this').count(); await page.waitForTimeout(1200); res.exitAfter = await page.getByText('Work that moves this').count(); }
  // widths
  for (const w of [1024, 390]) {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 768 });
    await go(page, '/objectives'); await page.waitForTimeout(2500);
    await page.locator('[data-objectives-main] button', { hasText: /^Tasks done in a milestone$/ }).nth(1).click({ timeout: 30000 }); await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/pw-kr-panel-${w}.png` });
    res['p' + w] = await info();
    await page.screenshot({ path: `${OUT}/pw-kr-panel-${w}-b.png`, fullPage: true });
  }
  fs.writeFileSync(process.env.TEMP + '/uxH3.json', JSON.stringify(res, null, 1));
});
