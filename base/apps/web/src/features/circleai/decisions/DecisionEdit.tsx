import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { InlineEditableTitle } from '@/components/ui/InlineEditableTitle'
import { t } from '@/features/circleai/i18n'
import { RichField } from '../components/RichField'
import { MoreIcon, TrashIcon } from '../shell/icons'
import { ai } from '../work/api'
import { PRESS } from '@/components/ui/press'
import type { Decision } from './DecisionsPage'

/** The open decision: title and why edit in place. Delete lives in `DecisionMenu`. */
export function DecisionEdit({ workspaceId, decision, readOnly = false, onChanged }: { readOnly?: boolean; workspaceId: string; decision: Decision; onChanged: () => void }) {
  const [error, setError] = useState('')
  const save = async (body: { title?: string; why?: string; why_json?: unknown[] }) => {
    ai(`${workspaceId}/decisions/${decision.id}`, 'PUT', body).then(
      () => {
        setError('')
        onChanged()
      },
      () => setError(t('Not saved. Try again.')),
    )
  }
  if (readOnly) return <h2 className="text-xl font-semibold">{decision.title}</h2>
  return (
    <div className="flex flex-col gap-3">
      <InlineEditableTitle label={t('Decision')} value={decision.title} onSave={(value) => void save({ title: value })} />
      <RichField
        id={`decision-why-${decision.id}`}
        value={decision.why ?? ''}
        blocks={decision.why_json}
        label={t('Why')}
        placeholder="entry"
        onSave={(why, why_json) => save({ why, why_json })}
      />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** The panel's More menu: copy link, and a red Delete that the page undoes for 6 s. */
export function DecisionMenu({ decision, onRemove }: { decision: Decision; onRemove: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className={PRESS} aria-label={t('Decision actions')} />}>
        <MoreIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => void navigator.clipboard?.writeText(`${window.location.origin}/projects/${decision.project_id}/decisions?open=${decision.id}`)}>
          {t('Copy link')}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onRemove}>
          <TrashIcon />
          {t('Delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
