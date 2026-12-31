import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useProjects } from '@/features/tasks/api/projects'
import { t } from '@/features/circleai/i18n'
import type { Note } from './api'
import { LevelRadios, ProjectPicker } from './VisibilityChoice'
import { widenWords, type Level } from './visibility'

/** The recorder or an admin makes a note private, moves it to a project, or opens it to the workspace. The warning is the confirm. */
export function ChangeVisibility({ note, busy, error, onSave, onClose }: { note: Note; busy: boolean; error?: string; onSave: (body: { level: Level; project_id?: string }) => void; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const now: Level = note.shared === 'workspace' ? 'workspace' : note.project_id ? 'project' : 'me'
  const [level, setLevel] = useState<Level>(now)
  const [project, setProject] = useState(note.project_id ?? '')
  const name = useProjects(workspace.id).data?.find((item) => item.id === project)?.name ?? ''
  const words = widenWords(level, name, workspace.name)
  const same = level === now && (level !== 'project' || project === note.project_id)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t('Who can see this note')}</DialogTitle></DialogHeader>
        <div className="flex flex-col gap-3 text-sm">
          <ProjectPicker value={project} onChange={(next) => { setProject(next); setLevel(next ? 'project' : 'me') }} />
          <LevelRadios value={level} onChange={setLevel} project={project} admin={workspace.role === 'owner' || workspace.role === 'admin'} />
          {same ? null : <p className="font-medium">{words.body}</p>}
          {error ? <p role="alert" className="text-destructive">{error}</p> : null}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>{t('Cancel')}</Button>
          <Button disabled={same || busy} onClick={() => onSave({ level, project_id: level === 'project' ? project : undefined })}>{words.action}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
