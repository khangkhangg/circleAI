// UX test H: key result panel look, read only, plus board pictures.
const { test, signIn, go } = require('./helpers');
const fs = require('fs');
const OUT = 'C:/Projects/CircleAI/docs/build/shots-pi/2026-12-25-uxH';
const B = 'file:///C:/Projects/CircleAI/design-debate/project/';
test('uxH kr', async ({ page }) => {
  test.setTimeout(900000);
  const res = {};
  // boards, local files, no login
  for (const [n, f, w] of [['kr-board-1440', 'Okr-key-result-panel-1440', 1440], ['kr-board-390', 'Okr-key-result-panel-390', 390], ['kr-board-edit', 'Okr-key-result-panel-edit-1440', 1440], ['obj-board', 'Okr-objective-detail-1440', 1440], ['ckin-board', 'Okr-checkin-1440', 1440]]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(B + f + '.dc.html').catch(() => {}); await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/board-${n}.png`, fullPage: false });
  }
  await page.goto('/login', { timeout: 120000 }); await page.waitForTimeout(3000);
  if (await page.getByLabel('Email').isVisible().catch(() => false)) await signIn(page);
  for (const w of [1440, 1024, 390]) {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : w === 1024 ? 768 : 900 });
    await go(page, '/objectives'); await page.waitForTimeout(2500);
    await page.getByText('Tasks done in a milestone', { exact: true }).first().click().catch(e => res['clickerr' + w] = String(e).slice(0, 100));
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/pw-kr-panel-${w}.png` });
    res['kr' + w] = await page.evaluate(() => {
      const d = document.querySelector('[role=dialog], aside, section[aria-label]'); if (!d) return null;
      const cs = e => getComputedStyle(e);
      const r = d.getBoundingClientRect();
      const els = [...d.querySelectorAll('*')];
      const sizes = [...new Set(els.map(e => cs(e).fontSize))];
      const btns = [...d.querySelectorAll('button,input,textarea,select,[role=button],a')].map(e => { const b = e.getBoundingClientRect(); return [e.tagName, (e.getAttribute('aria-label') || e.innerText || e.placeholder || '').trim().slice(0, 22), Math.round(b.width), Math.round(b.height), cs(e).borderTopWidth, cs(e).backgroundColor.slice(0, 22)]; });
      return { tag: d.tagName, label: d.getAttribute('aria-label'), x: r.x, w: r.width, h: r.height, anim: cs(d).animationName + ' ' + cs(d).animationDuration, trans: cs(d).transitionDuration, sizes, btns, text: d.innerText.slice(0, 1200), scrollW: [d.scrollWidth, d.clientWidth] };
    });
    if (w === 1440) {
      await page.keyboard.press('Escape'); await page.waitForTimeout(1500);
      res.escClosed = await page.evaluate(() => !document.querySelector('section[aria-label],[role=dialog]'));
    }
  }
  fs.writeFileSync(process.env.TEMP + '/uxH2.json', JSON.stringify(res, null, 1));
});
