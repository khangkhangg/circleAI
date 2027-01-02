import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { blocksToMarkdown } from './blocksMarkdown'
import { MarkdownText } from './MarkdownText'
import { RichField } from './RichField'

afterEach(cleanup)

const text = (value: string, styles: Record<string, unknown> = {}) => ({ type: 'text', text: value, styles })
const para = (...content: unknown[]) => ({ type: 'paragraph', content })

// One of every block and mark the editor saves into a task or doc text field.
const blocks = [
  { type: 'heading', props: { level: 1 }, content: [text('Big')] },
  { type: 'heading', props: { level: 2 }, content: [text('Middle')] },
  { type: 'heading', props: { level: 3 }, content: [text('Small')] },
  para(text('bold', { bold: true }), text(' '), text('italic', { italic: true }), text(' '), text('under', { underline: true }), text(' '), text('gone', { strike: true }), text(' '), text('mono', { code: true })),
  para({ type: 'link', href: 'https://a.b', content: [text('site')] }, text(' '), { type: 'mention', props: { userId: 'u1', name: 'Maya' } }, text(' '), { type: 'math', props: { latex: 'E=mc^2' } }),
  { type: 'bulletListItem', content: [text('dot')], children: [{ type: 'bulletListItem', content: [text('inner')] }] },
  { type: 'numberedListItem', content: [text('one')] },
  { type: 'numberedListItem', content: [text('two')] },
  { type: 'checkListItem', props: { checked: true }, content: [text('done')] },
  { type: 'toggleListItem', content: [text('fold')], children: [{ type: 'paragraph', content: [text('hidden')] }] },
  { type: 'quote', content: [text('said')] },
  { type: 'callout', props: { emoji: '!' }, content: [text('careful')] },
  { type: 'codeBlock', props: { language: 'ts' }, content: [text('a = 1')] },
  { type: 'image', props: { url: 'https://a.b/p.png', caption: 'a picture' } },
  {
    type: 'table',
    content: {
      type: 'tableContent',
      rows: [
        { cells: [[text('Name')], [text('Score')]] },
        { cells: [[text('Ada')], { type: 'tableCell', content: [text('9 | 10')] }] },
      ],
    },
  },
]

test('every block and mark the editor saves reads as formatted text in the viewer', () => {
  const markdown = blocksToMarkdown(blocks)
  const { container } = render(<MarkdownText text={markdown} />)
  const tag = (name: string) => container.querySelector(name)?.textContent
  expect(tag('strong')).toBe('bold')
  expect(tag('em')).toBe('italic')
  expect(tag('u')).toBe('under')
  expect(tag('s')).toBe('gone')
  expect(screen.getByText('mono').tagName).toBe('CODE')
  expect(screen.getByText('E=mc^2').tagName).toBe('CODE')
  expect(screen.getByRole('link', { name: 'site' }).getAttribute('href')).toBe('https://a.b')
  expect(container.textContent).toContain('@Maya')
  expect(container.querySelectorAll('ol > li')[1].textContent).toBe('two')
  expect(container.textContent).toContain('done')
  expect(container.textContent).toContain('fold')
  expect(container.textContent).toContain('said')
  expect(container.textContent).toContain('! careful')
  expect(container.textContent).toContain('a = 1')
  expect(screen.getByRole('img', { name: 'a picture' }).getAttribute('src')).toBe('https://a.b/p.png')
  expect(screen.getAllByRole('row')).toHaveLength(2)
  expect(screen.getByRole('columnheader', { name: 'Score' })).toBeTruthy()
  expect(screen.getByRole('cell', { name: '9 | 10' })).toBeTruthy()
  expect(container.textContent).not.toMatch(/\*\*|~~|<u>|\| ---|```/)
  // Headings step down in size.
  expect(screen.getByText('Big').className).toContain('text-panel')
  expect(screen.getByText('Middle').className).toContain('text-xl')
  expect(screen.getByText('Small').className).toContain('text-lg')
})

test('what markdown cannot carry is dropped and listed here; each loss needs a stored block form (Go change)', () => {
  const styled = [para(text('red', { textColor: 'red', backgroundColor: 'yellow' }))]
  expect(blocksToMarkdown(styled)).toBe('red')
})

test('a script address never becomes an image', () => {
  const { container } = render(<MarkdownText text="![x](javascript:alert(1))" />)
  expect(container.querySelector('img')).toBeNull()
})

test('a field opens from its saved blocks, so the colour markdown cannot hold survives a reload', async () => {
  const saved = [para(text('red', { textColor: 'red' }))]
  const markdown = blocksToMarkdown(saved)
  expect(markdown).toBe('red')
  const view = render(<RichField id="rt" value={markdown} blocks={saved} label="Why" onChange={() => {}} />)
  const word = await screen.findByText('red')
  expect(word.getAttribute('data-value')).toBe('red')
  view.unmount()
  const old = render(<RichField id="rt2" value={markdown} label="Why" onChange={() => {}} />)
  await waitFor(() => expect(old.container.querySelector('.bn-editor')).not.toBeNull())
  expect(old.container.querySelector('[data-style-type="textColor"]')).toBeNull()
})

test('a table and a mention come back from their saved blocks on reload', async () => {
  const saved = [
    { type: 'table', content: { type: 'tableContent', rows: [{ cells: [[text('Name')], [text('Score')]] }, { cells: [[text('Ada')], [text('9')]] }] } },
    para({ type: 'mention', props: { userId: 'u1', name: 'Maya' }, content: undefined }),
  ];
  const view = render(<RichField id="rt3" value="" blocks={saved} label="Why" onChange={() => {}} />);
  expect(await screen.findByText('Ada')).toBeTruthy();
  expect(view.container.querySelector('table')).not.toBeNull();
  expect(view.container.textContent).toContain('Maya');
});
