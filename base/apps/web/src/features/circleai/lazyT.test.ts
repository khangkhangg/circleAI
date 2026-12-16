import { afterEach, expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { lazy, setLanguage, t } from './i18n'

afterEach(() => setLanguage('en'))

test('a lazy table follows the language, as an array and as an object', () => {
  const list = lazy(() => [t('Done'), t('Blocked')])
  const named = lazy(() => ({ done: t('Done') }))
  expect([...list]).toEqual(['Done', 'Blocked'])
  expect(Array.isArray(list)).toBe(true)
  setLanguage('vi')
  expect(list.map((word) => word)).toEqual([t('Done'), t('Blocked')])
  expect(named.done).toBe(t('Done'))
  expect(Object.keys(named)).toEqual(['done'])
  expect(t('Done')).not.toBe('Done')
})

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.tsx?$/.test(name) && !/\.test\.|vi\.ts$/.test(name) ? [path] : []
  })

test('no top-level table calls t() at import, because it would stay in the first language', () => {
  const src = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
  const bad: string[] = []
  for (const root of ['features/circleai', 'features/settings', 'features/tasks', 'features/profile', 'app']) {
    for (const path of files(join(src, root))) {
      const lines = readFileSync(path, 'utf8').split('\n')
      for (let i = 0; i < lines.length; i++) {
        const start = /^(?:export )?(?:const|let) [A-Za-z_0-9]+(?::[^=]+)? = (.*)/.exec(lines[i])
        if (!start || !/^[[{]/.test(start[1])) continue
        let end = i + 1
        while (end < lines.length && /^([ \t)\]}]|$)/.test(lines[end])) end++
        if (/\bt(n)?\(['`"]/.test(lines.slice(i, end).join('\n'))) bad.push(`${path}:${i + 1}`)
      }
    }
  }
  expect(bad).toEqual([])
})
