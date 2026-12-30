import type { DefaultReactSuggestionItem, SuggestionMenuProps } from '@blocknote/react'
import { cn } from 'cn'
import { t } from '@/features/circleai/i18n'

/** The "@" picker: a plain listbox above the field, the active row filled (arrows and Enter come from BlockNote). */
export function MentionPicker({ items, selectedIndex, onItemClick }: SuggestionMenuProps<DefaultReactSuggestionItem>) {
  return (
    <div
      role="listbox"
      aria-label={t('Mention someone')}
      data-mention-picker=""
      className="flex max-h-60 w-64 max-w-[calc(100vw-2rem)] flex-col overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
    >
      {items.length === 0 ? <p className="px-2 py-1.5 text-xs text-muted-foreground">{t('No one found')}</p> : null}
      {items.map((item, index) => (
        <div
          key={item.title}
          role="option"
          aria-selected={index === selectedIndex}
          className={cn(
            'flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm touch:min-h-11',
            index === selectedIndex ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/60',
          )}
          // Keep focus in the field, or the picker would close before the click lands.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onItemClick?.(item)}
        >
          {item.icon}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{item.title}</span>
            {item.subtext ? <span className="truncate text-xs text-muted-foreground">{item.subtext}</span> : null}
          </span>
        </div>
      ))}
    </div>
  )
}
