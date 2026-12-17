import { expect, test } from 'bun:test'

test('the New project row keeps its height for every role', async () => {
  const source = await Bun.file(new URL('./Sidebar.tsx', import.meta.url)).text().then((text) => text.replace(/\r\n/g, '\n'))
  expect(source).toContain('<div className="flex min-h-control flex-col">\n          {guest ? null : (')
})
