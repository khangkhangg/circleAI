import { describe, expect, test } from 'bun:test'
import { BlockNoteEditor } from '@blocknote/core'
import { duplicateBlock } from './blockActions'
import { pageEditorSchema } from './schema'

function setup() {
  const editor = BlockNoteEditor.create({ schema: pageEditorSchema })
  editor.replaceBlocks(editor.document, [
    { type: 'paragraph', content: 'one' },
    { type: 'paragraph', content: 'two', children: [{ type: 'paragraph', content: 'kid' }] },
  ])
  return editor
}

describe('duplicateBlock', () => {
  test('copies the block and its children right after it, with new ids', () => {
    const editor = setup()
    const [one, two] = editor.document
    duplicateBlock(editor, two!.id)
    const doc = editor.document
    expect(doc).toHaveLength(3)
    expect(doc[0]!.id).toBe(one!.id)
    expect(doc[2]!.id).not.toBe(two!.id)
    expect(doc[2]!.children).toHaveLength(1)
    expect(doc[2]!.children[0]!.id).not.toBe(two!.children[0]!.id)
  })
})
