import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('the comment box fills its row and grows', () => {
  const source = readFileSync(new URL('./ItemPage.tsx', import.meta.url), 'utf8')
  expect(source).toContain('<div className="flex w-full items-start gap-2"><Textarea ref={input} rows={3}')
  expect(source).toContain('field-sizing-content min-h-20 w-full min-w-0 flex-1')
})
