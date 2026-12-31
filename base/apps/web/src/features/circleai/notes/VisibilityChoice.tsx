import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { SearchPicker } from '@/components/common/SearchPicker'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useProjects } from '@/features/tasks/api/projects'
import { t } from '@/features/circleai/i18n'
import { ChevronDownIcon } from '../shell/icons'
import type { Level } from './visibility'

/** The project list with search and the 5 most recent first. */
export function ProjectPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { workspace } = useWorkspace()
  const projects = useProjects(workspace.id)
  const recent = [...(projects.data ?? [])].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  const options = [
    { value: '', label: t('No project (only you)'), keywords: [], group: '' },
    ...recent.map((item, index) => ({ value: item.id, label: item.name, keywords: [item.key], group: index < 5 ? t('Recent') : t('All projects') })),
  ]
  return (
    <div className="flex flex-col gap-1">
      <span className="font-medium">{t('Project')}</span>
      <SearchPicker
        label={t('Project')}
        placeholder={t('Search projects')}
        emptyText={t('No project matches.')}
        options={options}
        selected={[value]}
        onSelect={onChange}
        trigger={
          <Button variant="outline" className="w-full justify-between">
            <span className="truncate">{projects.data?.find((item) => item.id === value)?.name ?? t('No project (only you)')}</span>
            <ChevronDownIcon />
          </Button>
        }
      />
    </div>
  )
}

function Row({ value, title, hint, disabled }: { value: Level; title: string; hint: string; disabled?: boolean }) {
  return (
    <label className="flex min-h-control items-start gap-2 rounded-md border border-control-edge p-3 max-sm:min-h-11">
      <RadioGroupItem value={value} disabled={disabled} />
      <span className="flex flex-col">
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground">{hint}</span>
      </span>
    </label>
  )
}

/** Who can see a note: only me, the project's members, or (admins only) the whole workspace. */
export function LevelRadios({ value, onChange, project, admin }: { value: Level; onChange: (next: Level) => void; project: string; admin: boolean }) {
  const { workspace } = useWorkspace()
  const name = useProjects(workspace.id).data?.find((item) => item.id === project)?.name
  return (
    <RadioGroup aria-label={t('Who can see this')} value={value} onValueChange={(next) => onChange(next as Level)} className="flex flex-col gap-2">
      <Row value="me" title={t('Only me')} hint={t('Only you can see this note, its transcript and its audio.')} />
      <Row
        value="project"
        title={t("This project's members")}
        disabled={!project}
        hint={project ? t('Everyone who can open {name}. Guests never see transcripts or audio.', { name: name ?? '' }) : t('Pick a project first.')}
      />
      {admin ? (
        <Row value="workspace" title={t('Whole workspace')} hint={t('Every member of {name}. Guests never see transcripts or audio.', { name: workspace.name })} />
      ) : null}
    </RadioGroup>
  )
}

/** One question before a note is shown to more people or fewer. */
export function ConfirmDialog({ title, children, action, onConfirm, onClose }: { title: string; children: ReactNode; action: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <p className="text-sm">{children}</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>{t('Cancel')}</Button>
          <Button autoFocus onClick={onConfirm}>{action}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
