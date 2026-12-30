import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import type { Item } from './api'

/** A task proposal that repeats an open task: link the quote to it, or make the task anyway. */
export function DuplicateLine({ item, busy, onLink, onCreate }: { item: Item; busy: boolean; onLink: () => void; onCreate: () => void }) {
  if (!item.duplicate_of || !item.can_decide || item.state !== 'proposed') return null
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <span className="min-w-0 truncate">{t('Looks like {key} {title}', { key: item.duplicate_key ?? '', title: item.duplicate_title ?? '' })}</span>
      <Button variant="outline" size="sm" disabled={busy} onClick={onLink}>{t('Link to it')}</Button>
      <Button variant="ghost" size="sm" disabled={busy} onClick={onCreate}>{t('Create anyway')}</Button>
    </div>
  )
}
