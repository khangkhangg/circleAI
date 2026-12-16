const { test, expect } = require('./helpers');
const fs = require('fs');

// Cold boot: cache off, 3 runs. Times are from navigation start.
test('cold boot time and entry chunk size', async ({ page }) => {
  test.setTimeout(300000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  const rows = [];
  for (let run = 1; run <= 3; run++) {
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.clearBrowserCache');
    const t0 = Date.now();
    let firstApi = -1;
    let entry = null;
    const ids = new Map();
    const onReq = (e) => { if (firstApi < 0 && /\/(api|ai)\//.test(e.request.url)) firstApi = Date.now() - t0; ids.set(e.requestId, e.request.url); };
    const onResp = (e) => { if (/assets\/index-[^/]+\.js$/.test(e.response.url)) entry = { url: e.response.url, status: e.response.status, headers: e.response.headers, id: e.requestId }; };
    const onDone = (e) => { if (entry && entry.id === e.requestId) entry.transfer = e.encodedDataLength; };
    cdp.on('Network.requestWillBeSent', onReq);
    cdp.on('Network.responseReceived', onResp);
    cdp.on('Network.loadingFinished', onDone);
    await page.goto('/projects', { waitUntil: 'commit' });
    let content = -1;
    for (let i = 0; i < 400; i++) {
      if (await page.getByRole('heading', { name: 'Projects' }).count()) { content = Date.now() - t0; break; }
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(1500);
    cdp.off('Network.requestWillBeSent', onReq);
    cdp.off('Network.responseReceived', onResp);
    cdp.off('Network.loadingFinished', onDone);
    const h = entry?.headers || {};
    rows.push({ run, firstApiMs: firstApi, contentMs: content, entry: entry && entry.url.replace(/.*\//, ''), transferBytes: entry?.transfer, encoding: h['content-encoding'] || 'none', cache: h['cache-control'], server: h['server'], length: h['content-length'] || '(chunked)' });
  }
  fs.appendFileSync(process.env.TEMP + '/circleai-pw/findings.txt', `## boot\n${JSON.stringify(rows)}\n`);
  console.log('BOOT ' + JSON.stringify(rows));
  expect(rows.every((r) => r.contentMs > 0)).toBe(true);
});
