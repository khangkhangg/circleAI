import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('panel titles that clamp to 2 lines carry the full name in a title attribute', () => {
  const objective = source('./ObjectivePanel.tsx')
  const keyResult = source('./KeyResultPanel.tsx')
  expect(objective.match(/title=\{objective\.name\}/g)?.length).toBe(2)
  expect(keyResult.match(/title=\{draft\.name\}/g)?.length).toBe(1)
  expect(keyResult.match(/title=\{result\.name\}/g)?.length).toBe(1)
})

test('the Saved chip keeps its words for screen readers and shows only the tick', () => {
  for (const file of ['./ObjectivePanel.tsx', './KeyResultPanel.tsx']) {
    expect(source(file)).toContain("<span className=\"sr-only\">{t('Saved')}</span>")
  }
})
