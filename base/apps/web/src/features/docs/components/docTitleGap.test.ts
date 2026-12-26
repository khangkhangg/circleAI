import { expect, test } from 'bun:test'

test('the page title sits 8 px above the first heading', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toContain('mb-2 h-auto w-full rounded-none')
  expect(source).not.toContain('mb-5 h-auto w-full rounded-none')
})

test('the page title is 24 px on a phone, not 20', async () => {
  const source = await Bun.file(new URL('./DocEditor.tsx', import.meta.url)).text()
  expect(source).toContain('max-[899px]:text-2xl!')
  expect(source).not.toContain('max-[899px]:text-xl!')
})
