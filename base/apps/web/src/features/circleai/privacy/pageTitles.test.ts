import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('privacy and templates pages use one page title size, text-xl', () => {
  for (const file of ['./PrivacyPage.tsx', '../templates/TemplatesPage.tsx']) {
    expect(source(file)).not.toMatch(/<h2 className="text-2xl/)
  }
})
