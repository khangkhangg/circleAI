import { useContext, useRef, useState, useSyncExternalStore, type ReactElement, type ReactNode } from 'react'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from 'cn'
import { CheckMark } from '@/components/common/CheckMark'
import { Tip } from '@/components/common/Tip'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { MenuSurfaceContext } from '@/components/ui/menuSurface'

const BELOW_SM = '(max-width: 639px)'
const matches = (query: string) => typeof window.matchMedia === 'function' && window.matchMedia(query).matches
const subscribeSheet = (listener: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => {}
  const media = window.matchMedia(BELOW_SM)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

/** UG11: at phone width the list is a bottom sheet with 48 px options. */
const SHEET = 'max-sm:pb-safe max-sm:w-full max-sm:max-w-none max-sm:max-h-96 max-sm:rounded-b-none max-sm:rounded-t-xl'
const SHEET_SLOT = 'max-sm:!fixed max-sm:!inset-x-0 max-sm:!bottom-0 max-sm:!top-auto max-sm:!w-full max-sm:!transform-none'

export interface SearchPickerOption {
  value: string
  label: string
  /** More text the search matches, such as an email or a project key. */
  keywords?: string[]
  icon?: ReactNode
  /** A small chip right after the label, such as New. */
  badge?: ReactNode
  /** Muted text at the end of the row. */
  hint?: ReactNode
  /** A muted second line under the label, to tell apart rows that share a name. */
  detail?: string
  /** Rows with the same group sit under one heading, in first-seen order. */
  group?: string
}

/** The first match of the typed text, highlighted. */
const mark = (text: string, query: string) => {
  const word = query.trim()
  const at = word ? text.toLowerCase().indexOf(word.toLowerCase()) : -1
  if (at < 0) return text
  return <>{text.slice(0, at)}<mark className="bg-selected text-inherit">{text.slice(at, at + word.length)}</mark>{text.slice(at + word.length)}</>
}

/** True when every word of `query` is in one of `texts`, case-insensitive. An empty query matches all. */
export function matchesSearch(query: string, texts: string[]): boolean {
  const haystack = texts.join('\n').toLowerCase()
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word))
}

/**
 * A searchable list in a popover, for long lists from data (people, projects, repositories). The search matches the
 * label and the keywords, never the value (an id). Arrow keys and Enter pick, Escape closes. With `multiple`, each row
 * has a checkbox and the popover stays open while you toggle, unless `closeOnSelect`.
 */
export function SearchPicker({
  trigger,
  label,
  placeholder,
  emptyText,
  options,
  selected,
  onSelect,
  multiple = false,
  closeOnSelect = !multiple, footer, matchText, quickKeys = false,
  tip,
  className,
  open: controlled,
  onOpenChange,
}: {
  trigger: ReactElement
  label: string
  placeholder: string
  emptyText: string
  options: SearchPickerOption[]
  selected: string[]
  onSelect: (value: string) => void
  multiple?: boolean
  closeOnSelect?: boolean
  /** Extra controls under the list, such as Select all. */
  footer?: ReactNode | ((close: () => void) => ReactNode)
  /** A line under the list while text is typed, such as "3 of 9 match". */
  matchText?: (shown: number, total: number) => ReactNode
  /** A tooltip on the trigger. */
  tip?: string
  /** 1 to 9 pick that row while the search box is empty */
  quickKeys?: boolean
  /** Opened from outside (a slash menu item); without these the picker opens from its trigger. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}) {
  const [inner, setInner] = useState(false)
  const open = controlled ?? inner
  const [query, setQuery] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const asSheet = useSyncExternalStore(subscribeSheet, () => matches(BELOW_SM), () => false)
  // the on-screen keyboard would cover the sheet, so a touch screen opens it without focus in the field
  const touch = matches('(pointer: coarse)')
  const setOpen = (next: boolean) => {
    setInner(next)
    if (!next) setQuery('') // every way of closing, a pick included, clears the search
    onOpenChange?.(next)
  }

  const parentSurface = useContext(MenuSurfaceContext)
  const sheet = { ...parentSurface, className: cn(parentSurface?.className, SHEET), positionerClassName: cn(parentSurface?.positionerClassName, SHEET_SLOT) }
  const shown = options.filter((option) => matchesSearch(query, [option.label, ...(option.keywords ?? [])]))
  return (
    <Popover open={open} onOpenChange={setOpen} modal={asSheet}>
      {tip ? <Tip label={tip}><PopoverTrigger ref={triggerRef} render={trigger} /></Tip> : <PopoverTrigger ref={triggerRef} render={trigger} />}
      <MenuSurfaceContext value={sheet}>
        {asSheet ? <PopoverPrimitive.Portal><PopoverPrimitive.Backdrop className="fixed inset-0 z-40 bg-foreground/20" onMouseDown={(event) => event.preventDefault()} /></PopoverPrimitive.Portal> : null}<PopoverContent aria-label={label} align="start" initialFocus={touch ? false : undefined} finalFocus={triggerRef} className={cn('w-max min-w-64 max-w-md max-sm:w-full max-sm:max-w-full gap-0 p-0', className)}>
        <Command label={label} shouldFilter={false} onKeyDown={quickKeys ? (event) => {
            const row = shown[Number(event.key) - 1]
            if (!query && row && /^[1-9]$/.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) { event.preventDefault(); onSelect(row.value); if (closeOnSelect) setOpen(false) }
          } : undefined}>
          <CommandInput autoFocus={!touch} aria-label={label} placeholder={placeholder} value={query} onValueChange={setQuery} />
          <CommandList aria-multiselectable={multiple || undefined}>
            <CommandEmpty className="py-4 text-xs text-muted-foreground">{emptyText}</CommandEmpty>
            {shown.length > 0 ? [...new Set(shown.map((option) => option.group ?? ''))].map((group) => (
              <CommandGroup key={group} heading={group || undefined}>
                {shown.filter((option) => (option.group ?? '') === group).map((option) => {
                  const checked = selected.includes(option.value)
                  return (
                    <CommandItem className="max-sm:min-h-12"
                      key={option.value}
                      value={option.value}
                      aria-checked={checked}
                      // single choice: the item's own check mark at the end
                      data-checked={!multiple && checked}
                      onSelect={() => {
                        onSelect(option.value)
                        if (closeOnSelect) setOpen(false)
                      }}
                    >
                      {multiple ? <CheckMark checked={checked} /> : null}
                      {option.icon}
                      <span title={option.label} className="min-w-0 flex-1 wrap-break-word">
                    {mark(option.label, query)}
                    {option.badge}
                    {option.detail ? <span className="block text-xs text-muted-foreground">{option.detail}</span> : null}
                  </span>
                      {option.hint ? <span className="max-w-1/2 shrink-0 line-clamp-2 wrap-break-word text-xs text-muted-foreground tabular-nums">{option.hint}</span> : null}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            )) : null}
          </CommandList>
          {query.trim() && matchText ? <p className="px-3 py-1 text-xs text-muted-foreground">{matchText(shown.length, options.length)}</p> : null}
          {typeof footer === 'function' ? footer(() => setOpen(false)) : footer}
        </Command>
      </PopoverContent></MenuSurfaceContext>
    </Popover>
  )
}
