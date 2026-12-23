import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'

// 14 body (base), 16 section (lg), 20 title (xl), 13 meta (sm), 12 chips (xs)
const ALLOWED = new Set(['text-base', 'text-lg', 'text-xl', 'text-sm', 'text-xs'])
const SIZE = /\btext-(?:2xs|xs|sm|base|lg|xl|[2-9]xl|\[\d[\d.]*(?:px|rem)\])(?![\w-])/g

const used = (file: string) => new Set(readFileSync(new URL(file, import.meta.url), 'utf8').match(SIZE))

test('HomePage.tsx uses only the five Home text sizes', () => {
  expect([...used('./HomePage.tsx')].filter((name) => !ALLOWED.has(name))).toEqual([])
})

test('the Home components use no other text size either', () => {
  const files = readdirSync(new URL('.', import.meta.url)).filter((name) => name.endsWith('.tsx') && !name.includes('.test.'))
  const strays = files.flatMap((file) => [...used(`./${file}`)].filter((name) => !ALLOWED.has(name)).map((name) => `${file} ${name}`))
  expect(strays).toEqual([])
})
