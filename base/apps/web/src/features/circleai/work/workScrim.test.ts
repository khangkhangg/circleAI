import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const page = readFileSync(`${import.meta.dir}/WorkPage.tsx`, 'utf8')
const css = readFileSync(`${import.meta.dir}/../../../index.css`, 'utf8')

test('the scrim hides from 1100 px, where the panel sits beside the list', () => {
  expect(page).toContain('scrim-overlay-only')
  expect(page).not.toMatch(/bg-foreground\/10[^\n]*2xl:hidden/)
  expect(css).toMatch(/@utility scrim-overlay-only[\s\S]*?@media \(width >= 1100px\)[\s\S]*?display: none/)
})
