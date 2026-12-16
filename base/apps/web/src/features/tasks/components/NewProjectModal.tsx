import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { ProjectVisibilityChoice } from './ProjectVisibilityChoice'
import { Modal } from '@/components/common/Modal'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import type { Project } from '@/features/tasks/api/models'
import { useCreateProject } from '@/features/tasks/api/projects'
import { t } from '@/features/circleai/i18n'

export function NewProjectModal({ onClose, onCreated }: { onClose: () => void; onCreated: (project: Project) => void }) {
  const { workspace } = useWorkspace()
  const createProject = useCreateProject(workspace.id)
  const [name, setName] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const inputId = useId()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const projectName = name.trim()
    if (!projectName || createProject.isPending) return
    try {
      onCreated(await createProject.mutateAsync({ name: projectName, isPrivate }))
    } catch {
      // Keep the modal and draft open so the user can retry.
    }
  }

  return (
    <Modal title={t('New project')} onClose={onClose} className="sm:max-w-md">
      <form className="grid gap-4" onSubmit={(event) => void submit(event)}>
        <Field>
          <FieldLabel htmlFor={inputId}>{t('Project name')} <span className="font-semibold text-primary">*</span></FieldLabel>
          <Input id={inputId} autoFocus required value={name} disabled={createProject.isPending} onChange={(event) => setName(event.target.value)} />
        </Field>
        <FieldSet className="gap-0">
          <FieldLegend variant="label">{t('Access')}</FieldLegend>
          <ProjectVisibilityChoice isPrivate={isPrivate} disabled={createProject.isPending} onChange={setIsPrivate} />
        </FieldSet>
        {createProject.isError ? <p role="alert" className="text-xs text-destructive">{t('Project creation failed. Try again.')}</p> : null}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" disabled={createProject.isPending} />}>{t('Cancel')}</DialogClose>
          <Button type="submit" disabled={!name.trim() || createProject.isPending}>
            {createProject.isPending ? t('Creating…') : t('Create project')}
          </Button>
        </DialogFooter>
      </form>
    </Modal>
  )
}
