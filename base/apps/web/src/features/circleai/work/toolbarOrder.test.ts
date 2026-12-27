import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('the Who chip sits after the view switcher', () => {
  const page = readFileSync(new URL('./WorkPage.tsx', import.meta.url), 'utf8')
  expect(page.indexOf("t('Who')}")).toBeGreaterThan(page.indexOf('<ViewSwitch'))
})

test('a task with no labels says so instead of waiting on the label list', () => {
  const page = readFileSync(new URL('./ItemPage.tsx', import.meta.url), 'utf8')
  expect(page).toContain("labelIds.length ? noLabels : t('No labels')")
})
