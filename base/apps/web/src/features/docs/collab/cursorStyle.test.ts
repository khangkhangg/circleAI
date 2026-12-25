import { expect, test } from 'bun:test'
import { renderCollabCursor } from './cursor'

// The DOM test library reflects CSSOM writes into the attribute, so the rule is checked in the source.
test('a collaborator caret colours itself through CSSOM, not setAttribute (the CSP blocks a style attribute)', async () => {
  expect(await Bun.file(new URL('./cursor.ts', import.meta.url)).text()).not.toContain("setAttribute('style'")
  const label = renderCollabCursor({ name: 'Mia', color: '#2563eb' }).querySelector<HTMLElement>('.bn-collaboration-cursor__label')
  expect(label?.style.backgroundColor).not.toBe('')
  expect(label?.style.color).not.toBe('')
})
