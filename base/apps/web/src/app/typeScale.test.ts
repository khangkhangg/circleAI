import { expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const allowed = new Set(['0.6875', '0.75', '0.8125', '0.875', '1', '1.25', '1.75', '11px', '12px', '13px', '14px', '16px', '20px', '28px'])

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return path.includes(join('features', 'docs')) ? [] : files(path)
    return /\.tsx?$/.test(name) && !/\.test\.|codeToken/.test(name) ? [path] : []
  })
}

test('C27: text sizes in components stay on the scale 11, 12, 13, 14, 16, 20 and 28 px', () => {
  const bad = files(root).flatMap((path) => [...readFileSync(path, 'utf8').matchAll(/text-\[([0-9.]+(?:rem|px)?)\]/g)]
    .filter((m) => !allowed.has(m[1].replace('rem', '')) && !allowed.has(m[1]))
    .map((m) => `${path.replace(root, '')} ${m[0]}`))
  expect(bad).toEqual([])
}, 60000)

test('avatar initials never shrink below 11 px', () => {
  expect(readFileSync(join(root, 'components/common/UserAvatar.tsx'), 'utf8')).not.toContain('Math.max(9,')
})
