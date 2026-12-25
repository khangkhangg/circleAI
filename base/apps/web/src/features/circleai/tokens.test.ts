import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const src = join(import.meta.dir, '../..')
const css = readFileSync(join(src, 'index.css'), 'utf8')
const root = css.slice(css.indexOf('/* CircleAI tokens */'))
const hex = (name: string, from = root) => from.match(new RegExp(`--${name}: (#[0-9A-F]{6})`))![1]

function luminance(colour: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort()
  return (high + 0.05) / (low + 0.05)
}

describe('design tokens', () => {
  test('text pairs reach 4.5 to 1', () => {
    const grounds = ['bg', 'sunken', 'hover', 'selected', 'surface']
    const pairs = ['text', 'text-2', 'accent'].flatMap((ink) => grounds.map((ground) => [ink, ground]))
    pairs.push(['ok', 'ok-tint'], ['warn', 'warn-tint'], ['danger', 'danger-tint'], ['on-accent', 'accent'], ['on-accent', 'accent-hover'], ['on-accent', 'danger'])
    for (const from of [root, root.slice(root.indexOf(':root.dark'))]) {
      for (const [ink, ground] of pairs) expect(contrast(hex(ink, from), hex(ground, from)), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('controls are 44 px on touch', () => {
    expect(root.slice(root.indexOf('@media (any-pointer: coarse)'))).toContain('--control-h: 44px')
  })

  // shortcut: checks CircleAI code and the restyled parts only, widen it as CircleAI screens are replaced
  test('CircleAI components use tokens, with no arbitrary value or hex colour', () => {
    const files = readdirSync(join(src, 'features/circleai'), { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.tsx') && !file.includes('.test.'))
      .map((file) => join(src, 'features/circleai', file))
    files.push(...['button', 'input', 'textarea', 'checkbox', 'switch'].map((name) => join(src, 'components/ui', `${name}.tsx`)))
    for (const file of files) expect(readFileSync(file, 'utf8').match(/[a-z]-\[[^\]]+\](?![:/])|#[0-9a-fA-F]{6}\b/g), file).toBeNull()
  })
})

describe('destructive menu items', () => {
  test('the destructive colour is a token and the menu does not paint it back to ink', () => {
    expect(css).toContain('--color-destructive: var(--destructive)')
    expect(css).toContain('--destructive: var(--danger)')
    const menu = readFileSync(join(src, 'components/ui/dropdown-menu.tsx'), 'utf8')
    expect(menu).toContain('data-[variant=destructive]:text-destructive')
    expect(menu).not.toContain('**:data-[variant=destructive]')
  })

  test('every Delete in a More menu is destructive and has a trash icon', () => {
    for (const file of ['planning/KeyResultPanel.tsx', 'planning/ObjectivePanel.tsx', 'roadmap/MilestonePanel.tsx']) {
      const code = readFileSync(join(src, 'features/circleai', file), 'utf8')
      expect(code).toMatch(/variant="destructive" onClick=\{[^}]*\}>\s*<TrashIcon \/>/)
    }
  })
})

describe('semantic colour classes', () => {
  test('every bg-/text-/border- danger, ok, warn class used has a theme token', () => {
    const theme = css.slice(css.indexOf('@theme'))
    const files = readdirSync(join(src, 'features/circleai'), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
    const missing = new Set<string>()
    for (const f of files) {
      const code = readFileSync(join(src, 'features/circleai', f), 'utf8')
      for (const [, name] of code.matchAll(/\b(?:bg|text|border|ring)-(danger|ok|warn|destructive)(?:-tint)?\b/g)) {
        if (!theme.includes(`--color-${name}`)) missing.add(name)
      }
    }
    expect([...missing]).toEqual([])
    expect(theme).toContain('--color-danger: var(--danger)')
  })
})
