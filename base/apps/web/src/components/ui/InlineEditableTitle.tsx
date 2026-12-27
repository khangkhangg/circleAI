import { useState } from 'react'
import { cn } from 'cn'

/** Borderless title that edits in place. Enter or blur saves a changed, non-empty value; Escape reverts and keeps focus here; with no edit it passes on, so a panel can close. */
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
  const commit = () => {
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
        else if (e.key === 'Escape' && draft !== null) {
          e.stopPropagation()
          setDraft(null)
        }
      }}
      className={cn(
        'w-full rounded-md border-0 bg-transparent px-1 text-xl font-semibold touch:min-h-11 outline-none hover:bg-hover focus-visible:shadow-focus',
        className,
      )}
    />
  )
}
