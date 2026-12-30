import { cn } from 'cn'
import type { ComponentProps, ReactNode } from 'react'
import { en } from '@blocknote/core/locales'
import type { ShadCNComponents } from '@blocknote/shadcn'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Trash as Trash2 } from 'reicon-react'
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

const ICON = 'size-[14px]'
const t_ = en.table_handle
/** The row and column menus come from BlockNote without icons, so they get the page menu's. */
const ICONS: Record<string, ReactNode> = {
  [t_.add_above_menuitem]: <ArrowUp className={ICON} />,
  [t_.add_below_menuitem]: <ArrowDown className={ICON} />,
  [t_.add_left_menuitem]: <ArrowLeft className={ICON} />,
  [t_.add_right_menuitem]: <ArrowRight className={ICON} />,
  [t_.delete_row_menuitem]: <Trash2 className={ICON} />,
  [t_.delete_column_menuitem]: <Trash2 className={ICON} />,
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
  return <DropdownMenuContent {...props} className={cn('menu-wide', props.className)} />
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
        {ICONS[labelOf(children)]}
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
