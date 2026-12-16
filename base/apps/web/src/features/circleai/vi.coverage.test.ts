import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { vi } from './vi'

// Words that stay English on purpose: product names, keys and example addresses.
const ENGLISH = new Set(['is', 'Ctrl K', 'Ctrl Enter', 'Enter', 'http://127.0.0.1:11434/v1', 'CircleAI <hello@example.com>', 'first@ (ann@)', 'first.last@ (ann.lee@)', 'flast@ (alee@)', 'US', 'EU', 'arn:aws:sns:…', 'PostShiba', 'Mailgun', 'Ann Lee'])

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'preview' ? [] : files(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && !/^(i18n|vi)\.ts$/.test(entry.name) ? [path] : []
  })

test('every t() and tn() text in the screens has a Vietnamese line', () => {
  const missing: string[] = []
  const literal = "'((?:[^'\\\\]|\\\\.)*)'"
  const calls = [new RegExp(`(?<![\\w.])t\\(${literal}`, 'g'), new RegExp(`(?<![\\w.])tn\\([^,]+, ${literal}, ${literal}`, 'g')]
  for (const file of [...files(import.meta.dir), ...files(join(import.meta.dir, '../settings')), ...files(join(import.meta.dir, '../tasks')), ...files(join(import.meta.dir, '../profile'))]) {
    const source = readFileSync(file, 'utf8')
    for (const call of calls) {
      for (const match of source.matchAll(call)) {
        for (const raw of match.slice(1)) {
          const text = raw.replace(/\\(.)/g, '$1')
          if (!(text in vi) && !ENGLISH.has(text)) missing.push(text)
        }
      }
    }
  }
  expect([...new Set(missing)]).toEqual([])
})
