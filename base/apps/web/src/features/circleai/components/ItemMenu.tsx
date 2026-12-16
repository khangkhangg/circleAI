import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { t } from '@/features/circleai/i18n'
import { MoreIcon } from '../shell/icons'

/** C44: the "..." menu of a row, with the same verbs as its panel. */
export function ItemMenu({ name, items }: { name: string; items: { label: string; onSelect: () => void }[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" aria-label={t('Actions for {n1}', { n1: name })} className="size-8 min-w-0 p-0" />}><MoreIcon /></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {items.map((item) => <DropdownMenuItem key={item.label} onClick={item.onSelect}>{item.label}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The address of a page on this site, for a Copy link item. */
export const copyLink = (path: string) => () => void navigator.clipboard?.writeText(`${window.location.origin}${path}`)
