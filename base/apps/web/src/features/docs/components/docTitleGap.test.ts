import { expect, test } from 'bun:test'

test('the page title sits 8 px above the first heading', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toContain('mb-2 h-auto w-full rounded-none')
  expect(source).not.toContain('mb-5 h-auto w-full rounded-none')
})
