import { useState } from 'react'
import { cn } from 'cn'
import { t } from '@/features/circleai/i18n'
import { Button } from '@/components/ui/button'
import { MinusIcon, PlusIcon } from '@/features/circleai/shell/icons'

export function NumberStepper({
  value,
  onChange,
  step = 1,
  min = -Infinity,
  max = Infinity,
  label,
  unit,
  className,
}: {
  value: number
  onChange: (value: number) => void
  step?: number
  min?: number
  max?: number
  label: string
  unit?: string
  className?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  // the number as typed (a comma counts as a decimal mark); NaN when the text is not a number
  const typed = draft === null ? value : draft.trim() === '' ? NaN : Number(draft.replace(',', '.'))
  const bad = !Number.isFinite(typed)
  const bump = (dir: 1 | -1) => {
    if (bad) return // bad text stays in the box with its mark
    setDraft(null)
    onChange(clamp(typed + dir * step))
  }
  const commit = () => {
    const n = Number(draft)
    if (draft !== null && draft.trim() !== '' && Number.isFinite(n)) onChange(clamp(n))
    setDraft(null)
  }

  return (
    <div role="group" aria-label={label} className={cn('inline-flex items-center gap-1', className)}>
      <Button type="button" variant="ghost" size="icon" aria-label={t('Decrease {label}', { label })} disabled={value <= min} onClick={() => bump(-1)}>
        <MinusIcon />
      </Button>
      <input
        aria-label={label}
        inputMode="decimal"
          aria-invalid={bad || undefined}
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') bump(1)
          else if (e.key === 'ArrowDown') bump(-1)
          else if (e.key === 'Enter') commit()
          else return
          e.preventDefault()
        }}
        className="h-control w-16 rounded-md border border-border bg-transparent text-center text-sm tabular-nums outline-none focus-visible:shadow-focus"
      />
      {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      <Button type="button" variant="ghost" size="icon" aria-label={t('Increase {label}', { label })} disabled={value >= max} onClick={() => bump(1)}>
        <PlusIcon />
      </Button>
    </div>
  )
}
