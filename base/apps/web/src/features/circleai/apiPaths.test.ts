import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { Glob } from 'bun'

// ai() puts /ai/workspaces/ in front, so a path of its own must start with the workspace id and never with "/" or "workspaces/"
test('no ai() call writes its own /workspaces prefix', () => {
  const bad: string[] = []
  for (const file of new Glob('**/*.{ts,tsx}').scanSync({ cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') })) {
    if (/\.test\.tsx?$/.test(file)) continue
    const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    for (const match of text.matchAll(/\bai(?:<[^(]*>)?\(\s*[`'"]([^`'"]*)/g)) {
      if (match[1]!.startsWith('/') || match[1]!.startsWith('workspaces/')) bad.push(`${file}: ${match[1]}`)
    }
  }
  expect(bad).toEqual([])
})
