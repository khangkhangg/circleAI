import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

// BlockNote sets `.bn-editor [data-content-type="table"] table { width: auto !important }`,
// so only an !important rule with higher specificity makes the table fill the column.
test('a docs table fills the column with equal column widths', () => {
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  const rule = css.match(/\[data-slot='page-editor'\] \.bn-editor \[data-content-type='table'\] table \{([^}]*)\}/)
  expect(rule).not.toBeNull()
  expect(rule![1]).toMatch(/width: 100% !important/)
  expect(rule![1]).toMatch(/table-layout: fixed/)
})
