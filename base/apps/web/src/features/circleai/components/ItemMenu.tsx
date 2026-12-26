import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { t } from '@/features/circleai/i18n'
import { MoreIcon, TrashIcon } from '../shell/icons'

/** C44: the "..." menu of a row, with the same verbs as its panel. */
export function ItemMenu({ name, items }: { name: string; items: { label: string; onSelect: () => void; danger?: boolean; icon?: ReactNode; hint?: string }[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" aria-label={t('Actions for {n1}', { n1: name })} className="size-8 touch:size-11 min-w-0 p-0" data-row-menu />}><MoreIcon /></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {items.map((item) => <DropdownMenuItem key={item.label} variant={item.danger ? 'destructive' : undefined} className="whitespace-nowrap" onClick={item.onSelect}>{item.icon ?? (item.danger ? <TrashIcon /> : null)}{item.label}{item.hint ? <kbd aria-hidden className="ml-auto pl-3 text-xs text-muted-foreground">{item.hint}</kbd> : null}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The address of a page on this site, for a Copy link item. */
export const copyLink = (path: string) => () => void navigator.clipboard?.writeText(`${window.location.origin}${path}`)
