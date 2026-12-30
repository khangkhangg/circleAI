import type { Block, BlockNoteEditor } from '@blocknote/core'

type Draft = Omit<Block, 'id' | 'children'> & { children: Draft[] }

/** A copy without ids, so the editor gives every copied block a new one. */
function withoutIds(block: Block): Draft {
  const { id: _id, children, ...rest } = block
  return { ...rest, children: children.map(withoutIds) }
}

/** The block menu's Duplicate: the block and its children, right after it. */
export function duplicateBlock(editor: BlockNoteEditor<any, any, any>, blockId: string): void {
  const block = editor.getBlock(blockId)
  if (block) editor.insertBlocks([withoutIds(block as Block)] as never, blockId, 'after')
}
