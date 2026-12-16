const { test, expect, go, shared } = require('./helpers');
const fs = require('fs');
const out = 'C:/Projects/CircleAI/docs/build/shots-pi/canvas/live8/a6067d3-first-paint-';

const pages = (project) => [
  ['projects', '/projects'], ['inbox', '/inbox'], ['my-tasks', '/my-tasks'], ['work', `/projects/${project}/work`],
  ['notes', `/projects/${project}/notes`], ['docs', '/docs'], ['chat', '/chat'],
];

for (const reduced of [false, true]) {
  test(`first paint on a slow connection shows the shell early and does not shift${reduced ? ' (reduced motion)' : ''}`, async ({ page }) => {
    test.setTimeout(600000);
    const project = shared().canvas.project;
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.addInitScript(() => {
      window.__shift = 0;
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__shift += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 800, downloadThroughput: (200 * 1024) / 8, uploadThroughput: (200 * 1024) / 8 });
    const report = [];
    for (const [name, url] of pages(project)) {
      const started = Date.now();
      await page.goto(url, { waitUntil: 'commit' }).catch(() => {});
      for (const at of [150, 400, 1000, 3000]) {
        await page.waitForTimeout(Math.max(0, at - (Date.now() - started)));
        await page.screenshot({ path: `${out}${name}${reduced ? '-reduced' : ''}-${at}ms.png` }).catch(() => {});
        if (at === 3000) report.push({ name, nav: await page.locator('nav[aria-label=Main]').count(), skeleton: await page.locator('[class*=skeleton], [aria-busy=true], [role=progressbar], [role=status][aria-label=Loading]').count() });
      }
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await page.waitForTimeout(2500);
      const shift = await page.evaluate(() => window.__shift);
      report.push({ name, shift });
      if (reduced) {
        const moving = await page.evaluate(() => document.getAnimations().filter((a) => /skeleton|pulse/.test(a.effect?.target?.className ?? '')).length);
        expect(moving, `${name}: no pulse animation under reduced motion`).toBe(0);
      }
      expect.soft(shift, `${name}: layout shift`).toBeLessThan(0.05);
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 800, downloadThroughput: (200 * 1024) / 8, uploadThroughput: (200 * 1024) / 8 });
    }
    fs.appendFileSync(`${process.env.TEMP}/circleai-pw/findings.txt`, `## first paint ${reduced ? 'reduced' : ''}\n${JSON.stringify(report)}\n`);
    for (const r of report.filter((x) => 'nav' in x)) expect.soft(r.nav + r.skeleton, `${r.name}: shell or skeleton at 3 s (the first byte takes 800 ms on this network, so 400 ms cannot show anything)`).toBeGreaterThan(0);
  });
}
