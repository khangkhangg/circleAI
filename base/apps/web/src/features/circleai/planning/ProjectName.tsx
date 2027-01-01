import { useState } from 'react'
import { toast } from 'sonner'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'

/** The name reads as a title and becomes a field on click. Enter or leaving saves, Escape cancels. */
export function ProjectName({ name, onSave, disabled, level: Tag = 'h2' }: { name: string; onSave: (name: string) => Promise<unknown>; disabled?: boolean; level?: 'h1' | 'h2' }) {
  const [draft, setDraft] = useState<string>()
  const [shown, setShown] = useState<string>()
  const finish = (save: boolean) => {
    const next = draft?.trim()
    setDraft(undefined)
    if (!save || !next || next === name) return
    setShown(next)
    onSave(next).catch((error: Error) => toast.error(plainFailure(error))).finally(() => setShown(undefined))
  }
  if (draft !== undefined) {
    return <input autoFocus aria-label={t('Project name')} className="min-h-control w-full rounded-md border border-control-edge bg-surface px-2 text-xl font-semibold" value={draft} maxLength={120} onChange={(event) => setDraft(event.target.value)} onBlur={() => finish(true)} onKeyDown={(event) => { if (event.key === 'Enter') finish(true); if (event.key === 'Escape') { event.stopPropagation(); finish(false) } }} />
  }
  const title = shown ?? name
  return disabled ? <Tag className="truncate max-sm:line-clamp-2 max-sm:whitespace-normal text-xl font-semibold" title={title}>{title}</Tag> : (
    <Tag className="truncate max-sm:line-clamp-2 max-sm:whitespace-normal text-xl font-semibold" title={title}><button type="button" aria-label={title} className="-mx-2 block w-full truncate max-sm:line-clamp-2 max-sm:whitespace-normal rounded-md px-2 text-left transition-colors duration-(--dur-fast) hover:bg-hover" onClick={() => setDraft(title)}>{title}</button></Tag>
  )
}
