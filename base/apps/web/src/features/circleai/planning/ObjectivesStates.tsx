import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { EmptyState } from '../components/states'

/** The page for someone who cannot open Objectives at all (403). The header stays so they know where they are. */
export function NoAccess() {
  return (
    <EmptyState
      locked
      title={t('You cannot see this page')}
      sentence={t('Objectives are for people in this workspace who were given access. Ask a workspace admin.')}
      // shortcut: no inbox or notice exists for an Objectives request (the inbox is for proposals, access mail is project only and refuses guests), so the button stays off, see GAPS OB
      action={
        <Button variant="outline" disabled title={t('Coming soon')}>
          {t('Ask for access')}
        </Button>
      }
    />
  )
}

/** Filters that match nothing: the count says 0 and one button clears them. */
export function NoResult({ who, onClear }: { who?: string; onClear: () => void }) {
  return (
    <EmptyState
      title={t('No objectives match these filters')}
      sentence={who ?? t('Try a different lead, objective or team.')}
      action={<Button onClick={onClear}>{t('Clear filters')}</Button>}
    />
  )
}

/** An empty quarter: one line, a first objective, and the presets as one-click starts. */
export function NoObjectives({ period, canEdit, presets, onNew }: { period: string; canEdit: boolean; presets: [string, string][]; onNew: (preset?: string) => void }) {
  const action: ReactNode = canEdit ? (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => onNew()}>{t('Create your first objective')}</Button>
      <div className="flex flex-wrap justify-center gap-2">
        {presets.map(([id, label]) => (
          <Button key={id} variant="outline" onClick={() => onNew(id)}>
            {label}
          </Button>
        ))}
      </div>
    </div>
  ) : undefined
  return <EmptyState title={t('No objectives for {n1}', { n1: period })} sentence={t('An objective says what you want to reach. Its key results are the numbers that show it.')} action={action} />
}
