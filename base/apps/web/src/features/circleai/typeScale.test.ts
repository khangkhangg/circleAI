import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const src = join(import.meta.dir, '../..')

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return files(path)
    return path.endsWith('.tsx') && !path.includes('.test.') ? [path] : []
  })
}

test('no text is set below the 12 px minimum', () => {
  const small = files(src).filter((file) => /text-\[(11px|0\.6875rem)\]/.test(readFileSync(file, 'utf8')))
  expect(small).toEqual([])
})

test('Settings page titles use the page title size', () => {
  const code = readFileSync(join(src, 'features/settings/pages/SettingsLayout.tsx'), 'utf8')
  expect(code).toContain('<PaneTitle page render={<h1 />}>')
})
