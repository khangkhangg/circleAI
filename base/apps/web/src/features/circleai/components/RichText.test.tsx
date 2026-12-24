import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { RichText } from './RichText'

afterEach(cleanup)

const run = (text: string, styles = {}) => ({ type: 'text', text, styles })
const show = (blocks: unknown[], text = 'copy') => render(<RichText blocks={blocks} text={text} />)

test('no blocks falls back to the markdown copy', () => {
  const { container } = render(<RichText blocks={null} text={'a **bold** b'} />)
  expect(container.querySelector('strong')?.textContent).toBe('bold')
  cleanup()
  expect(render(<RichText blocks={[]} text="plain" />).container.textContent).toBe('plain')
})

test('blocks win over the markdown copy', () => {
  const { container } = show([{ type: 'paragraph', content: [run('from blocks')] }], 'from copy')
  expect(container.textContent).toBe('from blocks')
})

test('paragraph and marks', () => {
  const { container } = show([{ type: 'paragraph', content: [run('b', { bold: true }), run('i', { italic: true }), run('c', { code: true }), run('s', { strike: true }), run('u', { underline: true })] }])
  for (const tag of ['strong', 'em', 'code', 's', 'u']) expect(container.querySelector(tag)).not.toBeNull()
})

test('heading, quote and code block', () => {
  const { container } = show([
    { type: 'heading', props: { level: 2 }, content: [run('Title')] },
    { type: 'quote', content: [run('said')] },
    { type: 'codeBlock', content: [run('x = 1')] },
  ])
  expect(screen.getByText('Title').parentElement!.className).toContain('text-lg')
  expect(screen.getByText('said')).toBeTruthy()
  expect(container.querySelector('.font-mono')?.textContent).toBe('x = 1')
})

test('bullet, numbered and checklist items with nesting', () => {
  const { container } = show([
    { type: 'bulletListItem', content: [run('dot')], children: [{ type: 'bulletListItem', content: [run('inner')] }] },
    { type: 'numberedListItem', content: [run('one')] },
    { type: 'numberedListItem', content: [run('two')] },
    { type: 'checkListItem', props: { checked: true }, content: [run('done')] },
  ])
  expect(container.querySelector('ul > li')?.textContent).toContain('dot')
  expect(container.querySelector('ul ul > li')?.textContent).toBe('inner')
  expect(container.querySelector('ol > li')?.textContent).toBe('one')
  expect(container.querySelectorAll('ol > li').length).toBe(2)
  expect((container.querySelector('input') as HTMLInputElement).checked).toBe(true)
})

test('callout shows its emoji and text', () => {
  show([{ type: 'callout', props: { emoji: '!' }, content: [run('careful')] }])
  expect(screen.getByText('!')).toBeTruthy()
  expect(screen.getByText('careful')).toBeTruthy()
})

test('table renders a header row and body rows', () => {
  const cells = (...v: string[]) => ({ cells: v.map((x) => [run(x)]) })
  const { container } = show([{ type: 'table', content: { type: 'tableContent', rows: [cells('A', 'B'), cells('1', '2')] } }])
  expect(container.querySelectorAll('th').length).toBe(2)
  expect(container.querySelectorAll('td')[1]?.textContent).toBe('2')
})

test('link keeps safe addresses and drops unsafe ones', () => {
  show([{ type: 'paragraph', content: [
    { type: 'link', href: 'https://a.b', content: [run('site')] },
    { type: 'link', href: 'javascript:alert(1)', content: [run('bad')] },
  ] }])
  expect(screen.getByRole('link', { name: 'site' }).getAttribute('href')).toBe('https://a.b')
  expect(screen.queryByRole('link', { name: 'bad' })).toBeNull()
})

test('mention shows the name', () => {
  show([{ type: 'paragraph', content: [{ type: 'mention', props: { name: 'Lan' } }] }])
  expect(screen.getByText('@Lan')).toBeTruthy()
})
