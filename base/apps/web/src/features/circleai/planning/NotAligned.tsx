import { useState } from 'react'
import { t, tn } from '@/features/circleai/i18n'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { Avatar } from '../components/labels'
import { WarnIcon } from '../shell/icons'
import type { Objective } from './api'
import { LevelChip } from './LevelChip'
import { ProgressRing } from './ProgressRing'

const ringTone = (state: Objective['state']) => (state === 'at_risk' ? 'text-warn' : 'text-ok')

/** Objectives with no parent and projects that serve no objective. Always visible, even when the tree is collapsed. */
export function NotAligned({ objectives, projects, parents, targets, onSetParent, onLink }: {
  objectives: Objective[]
  projects: { id: string; name: string }[]
  parents: (o: Objective) => Objective[]
  targets: Objective[]
  onSetParent: (o: Objective, parent: Objective) => void
  onLink: (project: { id: string; name: string }, objective: Objective) => void
}) {
  const [open, setOpen] = useState<string | null>(null)
  const [chosen, setChosen] = useState('')
  const pick = (id: string, label: string, options: Objective[], onPick: (o: Objective) => void, confirm?: string) => (
    <SearchPicker
      label={label} placeholder={t('Search objectives')} emptyText={t('No objectives match.')} className="w-80"
      open={open === id} onOpenChange={(next) => { setOpen(next ? id : null); setChosen('') }}
      options={options.map((o) => ({ value: o.id, label: o.name, hint: `${o.level === 'company' ? t('Company') : t('Team')}${o.score == null ? '' : `, ${Math.round(o.score)}%`}` }))}
      selected={confirm ? [chosen] : []}
      closeOnSelect={!confirm}
      footer={confirm ? (close) => (
        <div className="flex justify-end border-t p-1">
          <Button size="sm" disabled={!chosen} onClick={() => { close(); onPick(options.find((o) => o.id === chosen)!) }}>{confirm}</Button>
        </div>
      ) : undefined} onSelect={(value) => (confirm ? setChosen(value) : onPick(options.find((o) => o.id === value)!))}
      trigger={<Button variant="outline" size="sm">{label}</Button>}
    />
  )
  return (
    <section id="not-aligned" aria-label={t('Not aligned')} className="rounded-md border border-warn">
      <h2 className="flex flex-wrap items-center gap-2 rounded-t-md bg-warn-tint px-4 py-2 text-sm font-semibold">
        <WarnIcon className="size-4 text-warn" aria-hidden />{t('Not aligned')}
        <span className="rounded-full border border-warn px-2 text-xs text-warn">{objectives.length + projects.length}</span>
        <span className="font-normal text-muted-foreground">{t('{o} with no parent, {p} serving no objective', { o: tn(objectives.length, '{count} objective', '{count} objectives'), p: tn(projects.length, '{count} project', '{count} projects') })}</span>
      </h2>
      {objectives.length ? <h3 className="px-4 pt-2 text-xs text-muted-foreground">{t('Objectives with no parent')}</h3> : null}
      {objectives.map((o) => (
        <div key={o.id} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-2 last:border-b-0">
          <ProgressRing percent={o.score} tone={ringTone(o.state)} />
          <span className="min-w-0 flex-1 basis-64 font-semibold wrap-break-word">{o.name}</span>
          <LevelChip level={o.level} />
          <Avatar name={o.owner.name ?? ''} />
          {pick(`o:${o.id}`, t('Set parent'), parents(o), (parent) => onSetParent(o, parent))}
        </div>
      ))}
      {projects.length ? <h3 className="px-4 pt-2 text-xs text-muted-foreground">{t('Projects serving no objective')}</h3> : null}
      {projects.map((p) => (
        <div key={p.id} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-2 last:border-b-0">
          <span className="min-w-0 flex-1 basis-64 font-semibold wrap-break-word">{p.name}</span>
          <span className="rounded-md bg-sunken px-2 text-xs">{t('Project')}</span>
          {pick(`p:${p.id}`, t('Link to objective'), targets, (o) => onLink(p, o), t('Link project'))}
        </div>
      ))}
    </section>
  )
}
