import { displayKitName } from '@/features/circleai/components/kitNames'
import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUp, Xmark as X, Plus } from 'reicon-react'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Tip } from '@/components/common/Tip'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { LoadingText } from '@/components/ui/spinner'
import { SettingsRow } from '@/features/settings/components/SettingsParts'
import { useCreateTaskField, useProjectTaskFields, useSetProjectTaskFields, useTaskFields } from '@/features/tasks/api/fields'
import { TaskFieldDialog } from '@/features/tasks/components/TaskFieldForm'
import { fieldKindLabel } from '@/features/tasks/fieldsLib'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'

/** The gallery fields this project's tasks show, in order: add one (or a new one), reorder, remove. */
export function ProjectFieldsCard({ projectId, readOnly }: { projectId: string; readOnly: boolean }) {
  const { workspace } = useWorkspace()
  const shown = useProjectTaskFields(workspace.id, projectId)
  const gallery = useTaskFields(workspace.id)
  const setFields = useSetProjectTaskFields(workspace.id, projectId)
  const createField = useCreateTaskField(workspace.id)
  const [creating, setCreating] = useState(false)
  const list = shown.data ?? []
  const ids = list.map((field) => field.id)
  const addable = (gallery.data ?? []).filter((field) => !ids.includes(field.id))

  const save = (next: string[]) => setFields.mutate(next)
  const move = (index: number, by: -1 | 1) => {
    const next = [...ids]
    const [moved] = next.splice(index, 1)
    next.splice(index + by, 0, moved!)
    save(next)
  }

  return (
    <>
      <SettingsCard
        title={t('Fields')}
        description={t('Custom fields that this project\'s tasks show, in this order. The fields come from the workspace\'s field gallery, so other projects can use the same field. A task keeps its values when a field is removed here, and shows them again when the field comes back.')}
        actions={!readOnly ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" disabled={setFields.isPending}><Plus className="size-3.5" />{t('Add field')}</Button>} />
            <DropdownMenuContent align="end" className="w-auto min-w-52">
              {addable.map((field) => (
                <DropdownMenuItem key={field.id} onClick={() => save([...ids, field.id])}>
                  <span className="truncate">{displayKitName(field.name)}</span>
                  <span className="ml-auto pl-3 text-xs text-muted-foreground">{fieldKindLabel(field.kind)}</span>
                </DropdownMenuItem>
              ))}
              {addable.length > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem onClick={() => { createField.reset(); setCreating(true) }}>
                <Plus className="size-3.5" />
                {t('New field…')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : undefined}
        flush
      >
        <div className="flex flex-col divide-y">
          {shown.isPending ? <SettingsRow><LoadingText>{t('Loading fields…')}</LoadingText></SettingsRow> : null}
          {shown.isError ? <SettingsRow role="alert">{t('Fields could not be loaded.')}</SettingsRow> : null}
          {shown.isSuccess && list.length === 0 ? (
            <SettingsRow className="text-sm text-muted-foreground">
              {t('No fields yet. Add one from the workspace\'s')} <Link className="text-foreground underline" to="/settings/task-fields">{t('field gallery')}</Link>.
            </SettingsRow>
          ) : null}
          {list.map((field, index) => (
            <SettingsRow key={field.id} className="group/row flex-nowrap">
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {displayKitName(field.name)}
                <span className="font-normal text-muted-foreground"> · {fieldKindLabel(field.kind)}</span>
              </span>
              {!readOnly ? (
                <div className="flex shrink-0 gap-1">
                  <Tip label={t('Move up')}><Button variant="ghost" size="icon-sm" aria-label={t('Move {n1} up', { n1: displayKitName(field.name) })} disabled={index === 0 || setFields.isPending} onClick={() => move(index, -1)}><ArrowUp className="size-3.5" /></Button></Tip>
                  <Tip label={t('Move down')}><Button variant="ghost" size="icon-sm" aria-label={t('Move {n1} down', { n1: displayKitName(field.name) })} disabled={index === list.length - 1 || setFields.isPending} onClick={() => move(index, 1)}><ArrowDown className="size-3.5" /></Button></Tip>
                  <Tip label={t('Remove from project')}><Button variant="ghost" size="icon-sm" aria-label={t('Remove {n1}', { n1: displayKitName(field.name) })} disabled={setFields.isPending} onClick={() => save(ids.filter((id) => id !== field.id))}><X className="size-3.5" /></Button></Tip>
                </div>
              ) : null}
            </SettingsRow>
          ))}
          {setFields.isError ? <SettingsRow className="text-xs text-destructive" role="alert">{t('The project\'s fields could not be saved.')}</SettingsRow> : null}
        </div>
      </SettingsCard>
      {creating ? (
        <TaskFieldDialog
          title={t('New field')}
          gallery={gallery.data}
          submitLabel="Create and add"
          pending={createField.isPending || setFields.isPending}
          error={createField.isError ? t('The field could not be created. Its name may already be in use.') : undefined}
          onClose={() => setCreating(false)}
          onSubmit={async (body) => {
            const field = await createField.mutateAsync(body)
            await setFields.mutateAsync([...ids, field.id])
            setCreating(false)
          }}
        />
      ) : null}
    </>
  )
}
