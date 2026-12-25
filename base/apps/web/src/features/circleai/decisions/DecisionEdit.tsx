import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { t } from '@/features/circleai/i18n'
import { RichField } from '../components/RichField'
import { undoToast } from '../home/undoToast'
import { MoreIcon } from '../shell/icons'
import { ai } from '../work/api'
import type { Decision } from './DecisionsPage'

/** The open decision: its text and why edit in place, and the menu copies the link or deletes it with Undo. */
export function DecisionEdit({ workspaceId, decision, readOnly = false, onChanged, onClose }: {
  readOnly?: boolean
  workspaceId: string; decision: Decision; onChanged: () => void; onClose: () => void }) {
  const [title, setTitle] = useState(decision.title)
  const [error, setError] = useState('')
  const save = (body: { title?: string; why?: string; why_json?: unknown[] }) =>
    ai(`${workspaceId}/decisions/${decision.id}`, 'PUT', body).then(() => { setError(''); onChanged() }, () => setError(t('Not saved. Try again.')))
  const remove = async () => {
    await ai(`${workspaceId}/decisions/${decision.id}`, 'DELETE')
    onClose()
    onChanged()
    undoToast(t('Decision deleted'), () => void ai(`${workspaceId}/projects/${decision.project_id}/decisions`, 'POST', { title: decision.title, why: decision.why, why_json: decision.why_json }).then(onChanged))
  }
  if (readOnly) return <h2 className="text-xl font-semibold">{decision.title}</h2>
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Input
          aria-label={t('Decision')}
          value={title}
          maxLength={500}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => { if (title.trim() && title.trim() !== decision.title) void save({ title: title.trim() }) }}
          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }}
          className="text-xl font-semibold"
        />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" aria-label={t('Decision actions')} className="size-8 p-0" />}><MoreIcon /></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => { void navigator.clipboard?.writeText(`${window.location.origin}/projects/${decision.project_id}/decisions?open=${decision.id}`) }}>{t('Copy link')}</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => void remove()}>{t('Delete')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <RichField id={`decision-why-${decision.id}`} value={decision.why ?? ''} blocks={decision.why_json} label={t('Why')} placeholder="entry" onSave={(why, why_json) => save({ why, why_json })} />
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
