import type { ReactNode } from 'react'
import { Kbd } from '@/components/ui/kbd'
import { ChevronRightIcon } from '../shell/icons'

/** One property row: a fixed label column, then the value at the same x on every row. */
export function PropRow({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div data-prop-row className="group/prop flex min-h-9 items-center gap-2 max-sm:min-h-11 pointer-coarse:min-h-11">
      <span className="w-(--panel-label) shrink-0 truncate text-sm text-muted-foreground">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
      {hint ? <Kbd aria-hidden className={PROP_HINT}>{hint}</Kbd> : null}
    </div>
  )
}

/** A key hint at the row end: only on hover or focus, never on touch. */
export const PROP_HINT = 'ml-1 shrink-0 opacity-0 transition-opacity duration-(--dur-fast) group-hover/prop:opacity-100 group-focus-within/prop:opacity-100 pointer-coarse:hidden'

/** Borderless at rest, muted fill on hover, 2 px outline on focus. Put the Caret last inside it. */
export const PROP_VALUE =
  'group h-8 w-full min-w-0 max-w-full justify-start gap-2 border-transparent bg-transparent px-2 text-sm font-normal text-foreground hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-100 disabled:hover:bg-transparent max-sm:h-11 pointer-coarse:h-11'

export function Caret() {
  return <ChevronRightIcon className="ml-auto size-3 shrink-0 rotate-90 opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60 group-disabled:hidden" />
}
