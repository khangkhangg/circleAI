import { afterEach, describe, expect, mock, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LeadStack } from './LeadStack'
import { ObjectiveChips, ObjectivePicker } from './ObjectiveChips'

const original = window.matchMedia
afterEach(() => { cleanup(); window.matchMedia = original })

const leads = Array.from({ length: 6 }, (_, index) => ({ id: `p${index}`, name: `Person ${index}`, projects: index + 1, objectives: index }))
const objectives = ['Grow', 'Income'].map((name, i) => ({ id: `o${i + 1}`, name, projects: 2 }))

describe('lead avatars', () => {
  test('the group is named, each avatar has one name with its counts and a pressed state', () => {
    render(<LeadStack leads={leads} selected={['p0']} viewerId="p3" onToggle={() => {}} onClear={() => {}} />)
    expect(screen.getByRole('group', { name: 'Leads' })).toBeTruthy()
    const on = screen.getByRole('button', { name: /^Person 0: 1 project, 0 objectives$/ })
    expect(on.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /^Person 3:/ }).getAttribute('aria-pressed')).toBe('false')
    // the avatar draws initials only, so the counts are read once, from the name
    expect(on.textContent).toBe('P0')
  })

  test('the selected-count badge is hidden from readers and both clear buttons are named', async () => {
    render(<LeadStack leads={leads} selected={['p0', 'p1']} viewerId="p3" onToggle={() => {}} onClear={() => {}} />)
    expect(screen.getByText('2').getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByRole('button', { name: 'Clear leads' })).toBeTruthy()
  })

  test('Tab walks the avatars in order, Enter and Space toggle', async () => {
    const onToggle = mock((_id: string) => {})
    render(<LeadStack leads={leads} selected={[]} viewerId="p3" onToggle={onToggle} onClear={() => {}} />)
    const user = userEvent.setup()
    await user.tab()
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Person 3:/)
    await user.tab()
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Person 0:/)
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onToggle.mock.calls.map((call) => call[0])).toEqual(['p0', 'p0'])
  })

  test('Escape closes the +N list and returns focus to its button', async () => {
    render(<LeadStack leads={leads} selected={[]} viewerId="p3" onToggle={() => {}} onClear={() => {}} />)
    const more = screen.getByRole('button', { name: '3 more leads' })
    fireEvent.click(more)
    expect(await screen.findByRole('listbox')).toBeTruthy()
    expect(screen.getByRole('listbox').getAttribute('aria-multiselectable')).toBe('true')
    await userEvent.setup().keyboard('{Escape}')
    await waitFor(() => expect(more.getAttribute('aria-expanded')).toBe('false'))
    await waitFor(() => expect(document.activeElement).toBe(more))
  })
})

describe('objectives', () => {
  test('chips are a named group, remove buttons have names and their icons are hidden', () => {
    render(<ObjectiveChips objectives={objectives} picked={['o1']} onChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Objectives' })).toBeTruthy()
    const remove = screen.getByRole('button', { name: 'Remove Grow' })
    expect(remove.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByRole('button', { name: 'Clear objectives' })).toBeTruthy()
    expect(screen.getByRole('group').className).toContain('motion-reduce:animate-none')
  })

  test('the picker is a multi-select listbox, arrow keys move and Enter picks', async () => {
    const onChange = mock((_ids: string[]) => {})
    render(<ObjectivePicker objectives={objectives} rows={[]} picked={[]} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /All objectives/ }))
    const list = await screen.findByRole('listbox')
    expect(list.getAttribute('aria-multiselectable')).toBe('true')
    const user = userEvent.setup()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalled()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
  })
})

// WCAG 2.2 AA 1.4.3: 4.5 to 1 for text. The helper mixes in OKLab, which equals the CSS oklch mix here
// because one end of each mix is a grey.
describe('contrast of dim and fallback states', () => {
  const src = join(import.meta.dir, '../../..')
  const css = readFileSync(join(src, 'index.css'), 'utf8')
  const hex = (name: string, from: string) => {
    const m = from.match(new RegExp(`--${name}: (#[0-9A-F]{6})`, 'i'))
    return [1, 3, 5].map((i) => parseInt(m![1].slice(i, i + 2), 16) / 255)
  }
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
  const lab = (rgb: number[]) => {
    const [r, g, b] = rgb.map(lin)
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
  }
  const rgb = ([L, a, b]: number[]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => gam(Math.min(1, Math.max(0, c))))
  }
  const mix = (a: number[], b: number[], share: number) => rgb(lab(a).map((x, i) => x * share + lab(b)[i] * (1 - share)))
  const over = (top: number[], under: number[], opacity: number) => top.map((x, i) => x * opacity + under[i] * (1 - opacity))
  const luminance = (c: number[]) => { const [r, g, b] = c.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const ratio = (a: number[], b: number[]) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  const hsl = (h: number) => { const s = 0.55, l = 0.4, a = s * Math.min(l, 1 - l); const f = (n: number) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)) }; return [f(0), f(8), f(4)] }
  const themes = [['light', css.slice(css.indexOf(':root {', css.indexOf('--bg: #FCFCFA') - 200))], ['dark', css.slice(css.indexOf(':root.dark'))]] as const

  test('the helper agrees with a known pair', () => {
    expect(ratio([0, 0, 0], [1, 1, 1])).toBeCloseTo(21, 5)
  })

  test('avatar initials reach 4.5 to 1 for every tile hue in both themes', () => {
    const avatar = readFileSync(join(src, 'components/common/UserAvatar.tsx'), 'utf8')
    const share = Number(avatar.match(/\$\{user\.color\} (\d+)%, var\(--foreground\)/)![1]) / 100
    for (const [, root] of themes) {
      const [muted, fg] = ['sunken', 'text'].map((token) => hex(token, root))
      for (let hue = 0; hue < 360; hue += 5) {
        const tile = mix(hsl(hue), muted, 0.26)
        expect(ratio(mix(hsl(hue), fg, share), tile)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  test('the dimmed list keeps muted text at 4.5 to 1, and unselected avatars dim without opacity', () => {
    const page = readFileSync(join(import.meta.dir, 'ProjectsPage.tsx'), 'utf8')
    const opacity = Number(page.match(/found\.isPlaceholderData && 'opacity-(\d+)'/)![1]) / 100
    for (const [, root] of themes) {
      const [bg, muted] = ['bg', 'text-2'].map((token) => hex(token, root))
      expect(ratio(over(muted, bg, opacity), bg)).toBeGreaterThanOrEqual(4.5)
    }
    expect(readFileSync(join(import.meta.dir, 'LeadStack.tsx'), 'utf8')).not.toContain('opacity-')
  })

  test('the sticky header height is the scroll padding and margin, and spinners honour reduced motion', () => {
    expect(css).toContain('@utility proj-scroll { scroll-padding-top: var(--proj-top-h, 0px); }')
    expect(css).toContain('[data-project-row] { scroll-margin-top: var(--proj-top-h, 0px); }')
    const page = readFileSync(join(import.meta.dir, 'ProjectsPage.tsx'), 'utf8')
    expect(page).toContain('animate-spin motion-reduce:animate-none')
    expect(page).toContain('aria-busy={found.isPlaceholderData || loadingMore}')
  })
})

describe('header numbers from the board', () => {
  const css = readFileSync(join(import.meta.dir, '../../../index.css'), 'utf8')

  test('the stuck shadow is the board value and the lead avatars keep a ring between them', () => {
    expect(css).toContain('box-shadow: 0 8px 12px -10px rgb(27 27 24 / 0.25);')
    expect(readFileSync(join(import.meta.dir, 'LeadStack.tsx'), 'utf8')).toContain('ring-2 ring-background')
  })

  test('the Lead column shows from 48rem, not only from 64rem', () => {
    const row = readFileSync(join(import.meta.dir, '../components/okr.tsx'), 'utf8')
    expect(row).toContain('text-muted-foreground @max-3xl:hidden')
    expect(readFileSync(join(import.meta.dir, 'ProjectsPage.tsx'), 'utf8')).toContain('whitespace-nowrap @max-3xl:hidden')
  })

  test('the chip row stays one line of 28 px chips', () => {
    render(<ObjectiveChips objectives={objectives} picked={['o1']} onChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Objectives' }).className).toContain('flex-nowrap')
    expect(screen.getByRole('button', { name: 'Remove Grow' }).className).toContain('h-7')
  })
})
