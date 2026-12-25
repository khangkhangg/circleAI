import { useState, type KeyboardEvent } from 'react'
import { cn } from 'cn'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { t } from '@/features/circleai/i18n'
import { CheckIcon } from '@/features/circleai/shell/icons'

const SEARCH_FROM = 8

/** A property row that picks one of a few options from a small list. Search shows above 8 options. */
export function ChoiceRow({ label, value, options, onChange, readOnly }: {
  label: string
  value: string
  options: [string, string][]
  onChange: (next: string) => void
  readOnly?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const current = options.find(([id]) => id === value)?.[1] ?? t('None')
  if (readOnly) return <PropertyRow label={label} readOnly renderEditor={() => null}>{current}</PropertyRow>

  const needle = query.trim().toLowerCase()
  const shown = options.filter(([, name]) => name.toLowerCase().includes(needle))
  const pick = (id: string) => {
    setOpen(false)
    if (id !== value) onChange(id)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (shown.length) setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length)
    } else if (event.key === 'Enter' && shown[active]) {
      event.preventDefault()
      pick(shown[active][0])
    }
  }

  return (
    <div className="flex min-h-row items-center gap-2">
      <span className="w-(--panel-label) shrink-0 text-sm text-muted-foreground">{label}</span>
      <div className="relative min-w-0 flex-1">
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            setQuery('')
            setActive(Math.max(0, options.findIndex(([id]) => id === value)))
          }}
        >
          <PopoverTrigger
            aria-label={label}
            className="flex min-h-control w-full items-center rounded-md px-2 text-left text-sm outline-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="min-w-0 truncate">{current}</span>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-50 gap-1 p-1" onKeyDown={onKeyDown}>
            {options.length > SEARCH_FROM ? (
              <input
                autoFocus
                aria-label={t('Search')}
                placeholder={t('Search')}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                className="h-8 w-full rounded-md border border-border bg-transparent px-2 text-sm outline-none focus-visible:shadow-focus"
              />
            ) : null}
            <div role="listbox" aria-label={label} className="flex max-h-64 flex-col overflow-y-auto">
              {shown.map(([id, name], index) => (
                <button
                  key={id}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={id === value}
                  ref={(node) => {
                    if (node && index === active) node.scrollIntoView?.({ block: 'nearest' })
                  }}
                  onClick={() => pick(id)}
                  onMouseMove={() => setActive(index)}
                  className={cn(
                    'flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2 text-left text-sm outline-none',
                    index === active && 'bg-hover',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  {id === value ? <CheckIcon /> : null}
                </button>
              ))}
              {shown.length ? null : <p className="px-2 py-1 text-sm text-muted-foreground">{t('No matches')}</p>}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
