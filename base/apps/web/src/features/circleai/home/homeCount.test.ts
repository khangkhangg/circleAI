import { expect, test } from 'bun:test'

test('Home counts tasks the way the roadmap does: milestone group totals, not every sub-task', async () => {
  const source = await Bun.file(new URL('./HomePage.tsx', import.meta.url)).text()
  expect(source).toContain('const counted = { done: groups.reduce')
  expect(source).toContain('done={counted.done} total={counted.total}')
  expect(source).not.toContain('total={tasks.length}')
})
