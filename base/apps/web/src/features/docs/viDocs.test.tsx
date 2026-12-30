import { afterEach, describe, expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import { BlockNoteEditor } from '@blocknote/core'
import { setLanguage } from '@/features/circleai/i18n'
import { relativeTime } from '@/lib/format'
import { relativeEditTime } from './lastEdited'
import { PageLinkDialog } from './components/PageLinkDialog'
import { pageEditorSchema } from './editor/schema'
import { getPageSlashMenuItems, getTaskSlashMenuItems } from './editor/slashMenu'

afterEach(() => setLanguage('en'))

const ENGLISH = [
  'Heading 1', 'Top-level heading', 'Quote', 'Bullet List', 'Check List', 'Code Block', 'Table with editable cells',
  'Resizable image with caption', 'Divider', 'Visually divide blocks', 'Search for and insert an emoji', 'Link a page',
  'Search pages…', 'No pages found', 'Sub-page', 'Callout',
]

describe('Docs in Vietnamese', () => {
  test('slash menu rows keep no English title or subtext', () => {
    setLanguage('vi')
    const editor = BlockNoteEditor.create({ schema: pageEditorSchema })
    editor.mount(document.body.appendChild(document.createElement('div')))
    const actions = { onSubpage: () => {}, onDatabase: () => {}, onLinkPage: () => {} }
    const text = [...getPageSlashMenuItems(editor, actions, ''), ...getTaskSlashMenuItems(editor, '')].flatMap((item) => [item.title, item.subtext ?? ''])
    expect(text.filter((line) => ENGLISH.includes(line))).toEqual([])
  })

  test('relative times and dates follow the language', () => {
    setLanguage('vi')
    const now = Date.now()
    expect(relativeTime(new Date(now - 9 * 60_000).toISOString())).toBe('9 phút')
    expect(relativeEditTime(now - 10 * 24 * 3_600_000, now)).not.toMatch(/Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov/)
  })

  test('Link a page dialog is Vietnamese', () => {
    setLanguage('vi')
    render(<PageLinkDialog pages={[]} excludeId="x" onPick={() => {}} onClose={() => {}} />)
    const text = document.body.textContent ?? ''
    for (const line of ['Link a page', 'No pages found']) expect(text).not.toContain(line)
    expect(text).toContain('Không tìm thấy trang')
  })
})
