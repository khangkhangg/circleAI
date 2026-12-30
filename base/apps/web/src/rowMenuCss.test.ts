import { expect, test } from 'bun:test'

test('a row menu is hidden until hover, focus or an open popup, and always shown on touch', async () => {
  const css = await Bun.file(new URL('./index.css', import.meta.url)).text()
  expect(css).toMatch(/\[data-row-menu\]\s*\{\s*opacity:\s*0;/)
  expect(css).toMatch(/:hover > \[data-row-menu\]/)
  expect(css).toMatch(/:focus-within > \[data-row-menu\]/)
  expect(css).toMatch(/\[data-row-menu\]\[data-popup-open\]\s*\{\s*opacity:\s*1;/)
  expect(css).toMatch(/@custom-variant touch/)
})
