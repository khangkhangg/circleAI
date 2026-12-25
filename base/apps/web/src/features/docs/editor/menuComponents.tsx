import type { ComponentProps, ReactNode } from 'react'
import { en } from '@blocknote/core/locales'
import type { ShadCNComponents } from '@blocknote/shadcn'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { t } from '@/features/circleai/i18n'
import { undoToast } from '@/features/circleai/home/undoToast'

/** A row or column delete gives an Undo toast for this long (Ctrl+Z keeps working too). */
const TABLE_UNDO_MS = 6_000

function deleteToast(label: string): string | undefined {
  if (label === en.table_handle.delete_row_menuitem) return t('Row deleted')
  if (label === en.table_handle.delete_column_menuitem) return t('Column deleted')
  return undefined
}

/** The text of a menu row, past its icon. */
function labelOf(children: ReactNode): string {
  if (typeof children === 'string') return children
  if (Array.isArray(children)) return children.map(labelOf).join('')
  return ''
}

/** BlockNote hands the popup a `container`; the shared menu portals on its own. */
function Content({ container, ...props }: ComponentProps<typeof DropdownMenuContent> & { container?: unknown }) {
  void container
  return <DropdownMenuContent {...props} />
}

/**
 * BlockNote's menus (table row, column and cell, the block handle) drawn with the app's own menu parts,
 * so they share rows, hints and the red delete with the page menu. `undo` is the editor's undo.
 */
export function blockNoteMenu(undo: () => void): ShadCNComponents['DropdownMenu'] {
  function Item({ children, onClick, ...props }: ComponentProps<typeof DropdownMenuItem>) {
    const message = deleteToast(labelOf(children))
    return (
      <DropdownMenuItem
        {...props}
        variant={message ? 'destructive' : 'default'}
        onClick={(event) => {
          onClick?.(event)
          if (message) undoToast(message, undo, TABLE_UNDO_MS)
        }}
      >
        {children}
      </DropdownMenuItem>
    )
  }
  return {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent: Content,
    DropdownMenuGroup,
    DropdownMenuItem: Item,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
  } as unknown as ShadCNComponents['DropdownMenu']
}
