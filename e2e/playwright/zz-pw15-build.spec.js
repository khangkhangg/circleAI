const { test, R, go, as, body } = require('./zz-pw15-lib');
test('build commit in settings footer', async ({ browser }) => {
  await as(browser, 'admin', async (p) => {
    await go(p, '/settings');
    const t = await body(p);
    R('admin', 'build commit', 'info', (/[0-9a-f]{7}/.exec(t.slice(-400)) || [''])[0] + ' | ' + t.slice(-160));
  });
});
