import { expect, test } from 'bun:test'
import { blocksToMarkdown } from './blocksMarkdown'

const text = (value: string, styles: Record<string, boolean> = {}) => ({ type: 'text', text: value, styles })

test('headings, lists, checks, quotes and code come out as markdown', () => {
  const blocks = [
    { type: 'heading', props: { level: 2 }, content: [text('Goal')] },
    { type: 'paragraph', content: [text('Ship '), text('now', { bold: true }), text(' and '), text('later', { italic: true })] },
    { type: 'bulletListItem', content: [text('one')], children: [{ type: 'bulletListItem', content: [text('inner')] }] },
    { type: 'numberedListItem', content: [text('first')] },
    { type: 'numberedListItem', content: [text('second')] },
    { type: 'checkListItem', props: { checked: true }, content: [text('done')] },
    { type: 'quote', content: [text('said')] },
    { type: 'codeBlock', props: { language: 'ts' }, content: [text('a = 1')] },
  ]
  expect(blocksToMarkdown(blocks)).toBe('## Goal\n\nShip **now** and _later_\n\n- one\n  - inner\n\n1. first\n2. second\n\n- [x] done\n\n> said\n\n```ts\na = 1\n```')
})

test('links keep their address and empty input gives an empty string', () => {
  expect(blocksToMarkdown([{ type: 'paragraph', content: [{ type: 'link', href: 'https://a.b', content: [text('site')] }] }])).toBe('[site](https://a.b)')
  expect(blocksToMarkdown([])).toBe('')
  expect(blocksToMarkdown([{ type: 'paragraph', content: [] }])).toBe('')
})
