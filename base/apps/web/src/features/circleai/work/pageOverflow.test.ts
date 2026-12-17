import { expect, test } from 'bun:test'

const read = (name: string) => Bun.file(new URL(name, import.meta.url)).text()

test('the feature page and its description editor can shrink inside a 1024 px page', async () => {
  const page = await read('./ItemPage.tsx')
  expect(page).toContain('<div className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-y-auto">')
  expect(page).toContain('<div className="flex min-w-0 max-w-full items-start gap-6 p-6">')
  expect(page).toContain('<h1 className="min-w-0 max-w-full text-2xl font-semibold">')
  // the feature page root is a flex item: without min-w-0 it grows to the editor's width and crosses the 1024 edge
  expect(page).toContain("cn('grid min-w-0 max-w-full flex-1 grid-cols-1 items-start gap-6'")
  expect(await read('./DescriptionField.tsx')).toContain('className="min-w-0 max-w-full"')
  const css = await Bun.file(new URL('../../../index.css', import.meta.url)).text()
  expect(css).toMatch(/\[data-rich-field\] \.bn-container,\s*\[data-rich-field\] \.bn-editor \{\s*min-width: 0;\s*max-width: 100%;/)
})
