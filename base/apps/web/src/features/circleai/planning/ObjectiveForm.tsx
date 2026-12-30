import { useState } from 'react'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { t } from '@/features/circleai/i18n'
import { ChevronDownIcon } from '../shell/icons'
import type { Objectives, Preset } from './api'

export interface NewObjective {
  name: string
  project_ids: string[]
  preset?: string
}

/** The words that say what a preset will ask for, so nobody is surprised after Add. */
const needs = (preset: Preset) => {
  const wanted = new Set(preset.key_results.map((result) => result.needs).filter(Boolean))
  if (wanted.has('milestone')) return t('Asks for the project, then the milestone.')
  return wanted.has('project') ? t('Asks for the project.') : t('Nothing to pick.')
}

/** New objective: a name, the projects it serves, and an optional preset that adds its key results. */
export function ObjectiveForm({ data, presets, start, busy, onSubmit, onCancel }: { data: Objectives; presets: [string, string][]; start?: string; busy: boolean; onSubmit: (value: NewObjective) => void; onCancel: () => void }) {
  const [projects, setProjects] = useState<string[]>([])
  const [preset, setPreset] = useState(start ?? '')
  const detail = data.presets?.find((item) => item.name === preset)
  const chosen = data.projects.filter((project) => projects.includes(project.id))
  const aiOff = chosen.length > 0 && chosen.every((project) => project.ai_off)
  return (
    <form
      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3"
      onSubmit={(event) => {
        event.preventDefault()
        const name = String(new FormData(event.currentTarget).get('name')).trim()
        if (name) onSubmit({ name, project_ids: projects, preset: preset || undefined })
      }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 flex-1 basis-64 flex-col gap-1 text-sm font-medium">
          {t('Objective name')}
          <Input name="name" required autoFocus onKeyDown={(event) => { if (event.key === 'Escape') onCancel() }} />
        </label>
        <SearchPicker
          multiple
          className="w-80"
          label={t('Serves')}
          placeholder={t('Find a project')}
          emptyText={t('No project matches.')}
          options={data.projects.map((project) => ({ value: project.id, label: project.name }))}
          selected={projects}
          onSelect={(id) => setProjects((old) => (old.includes(id) ? old.filter((item) => item !== id) : [...old, id]))}
          trigger={
            <Button variant="outline" className="max-w-64 touch:h-control">
              <span className="truncate">{chosen.length ? `${t('Serves')}: ${chosen.map((project) => project.name).join(', ')}` : t('Serves a project')}</span>
              <ChevronDownIcon className="size-4 shrink-0" />
            </Button>
          }
        />
      </div>
      <div role="group" aria-label={t('Start from')} className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">{t('Start from')}</span>
        {presets.map(([id, label]) => (
          <Button key={id} type="button" variant="outline" aria-pressed={preset === id} className={preset === id ? 'border-primary bg-selected text-primary touch:h-control' : 'touch:h-control'} onClick={() => setPreset(preset === id ? '' : id)}>
            {label}
          </Button>
        ))}
      </div>
      {detail ? (
        <p className="text-sm text-muted-foreground">
          {detail.key_results.map((result) => result.name).join(', ')}. {needs(detail)}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={busy}>
          {t('Add')}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t('Cancel')}
        </Button>
        {aiOff ? (
          <span className="ml-auto text-sm text-muted-foreground">{t('AI is off for this project.')}</span>
        ) : (
          // shortcut: no endpoint writes key results from a brief yet, GAPS lists it, enable when POST objectives/suggest exists
          <Button type="button" variant="outline" disabled className="ml-auto" title={t('Not available yet')}>
            {t('Suggest key results')}
          </Button>
        )}
      </div>
    </form>
  )
}
