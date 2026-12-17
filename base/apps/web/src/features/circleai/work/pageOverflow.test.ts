import { expect, test } from 'bun:test'

const read = (name: string) => Bun.file(new URL(name, import.meta.url)).text()

test('the feature page and its description editor can shrink inside a 1024 px page', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain('<div className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-y-auto">')
  expect(page).toContain('<div className="flex min-w-0 max-w-full items-start gap-6 p-6">')
  expect(page).toContain('<h1 className="min-w-0 max-w-full text-2xl font-semibold">')
  expect(await read('./DescriptionField.tsx')).toContain('className="min-w-0 max-w-full"')
})
