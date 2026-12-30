import { expect, test } from 'bun:test';

// Playwright 30 Dec: a task title that wraps to 2 lines was a 98 x 40 px button on a phone.
test('the My tasks title button gets a 44 px touch height', async () => {
  const source = await Bun.file(new URL('./MyTasks.tsx', import.meta.url)).text();
  const line = source.split('\n').find((row) => row.includes('<button') && row.includes('max-md:whitespace-normal'));
  expect(line).toContain('touch:min-h-11');
});
