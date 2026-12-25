import { useRef, useState } from 'react'
import { cn } from 'cn'

/** Borderless title that edits in place. Enter or blur saves a changed, non-empty value; Escape reverts. */
export function InlineEditableTitle({
  value,
  onSave,
  label = 'Title',
  placeholder,
  className,
}: {
  value: string
  onSave: (value: string) => void
  label?: string
  placeholder?: string
  className?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const cancelled = useRef(false)
  const commit = () => {
    if (cancelled.current) {
      cancelled.current = false
      setDraft(null)
      return
    }
    const next = (draft ?? value).trim()
    if (next && next !== value) onSave(next)
    setDraft(null)
  }
  return (
    <input
      aria-label={label}
      placeholder={placeholder}
      value={draft ?? value}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        else if (e.key === 'Escape') {
          cancelled.current = true
          e.currentTarget.blur()
        }
      }}
      className={cn(
        'w-full rounded-md border-0 bg-transparent px-1 text-xl font-semibold outline-none hover:bg-hover focus-visible:shadow-focus',
        className,
      )}
    />
  )
}
