import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/queryKeys'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Button } from '@/components/ui/button'
import { DOC_TEMPLATES } from '@/features/docs/templates/templates'
import { t } from '@/features/circleai/i18n'
import { isPrd } from './doclines'
import type { Task } from '@/features/tasks/api/models'
import { TaskDescriptionEditor, type TaskDescriptionHandle } from '@/features/tasks/components/TaskDescriptionEditor'

const QUICK = ['prd', 'bug', 'story', 'meeting']
const SAVED_AFTER_MS = 1000
const REFRESH_AFTER_MS = 2500

/** True while the editor holds no words and no blocks other than empty paragraphs. */
const holdsNothing = (root: HTMLElement | null) => {
  const editor = root?.querySelector('.bn-editor')
  return editor ? !editor.textContent?.trim() && !editor.querySelector('[data-content-type]:not([data-content-type="paragraph"])') : undefined
}

/**
 * The one description of a task or feature: the shared rich editor, always editable for people who
 * can edit. The server keeps the markdown copy (`description`) in step, so search and Ask read it.
 */
export function DescriptionField({ workspaceId, task, readOnly, onSaved }: { workspaceId: string; task: Task; readOnly: boolean; onSaved: (saved: boolean) => void }) {
  const queryClient = useQueryClient()
  const box = useRef<HTMLDivElement>(null)
  const editor = useRef<TaskDescriptionHandle>(null)
  const timers = useRef<number[]>([])
  const [empty, setEmpty] = useState(!task.description.trim())

  // the editor mounts after the first sync, so its own content decides once it is there
  useEffect(() => {
    const root = box.current
    if (!root) return
    const look = () => setEmpty(holdsNothing(root) ?? !task.description.trim())
    look()
    const watch = new MutationObserver(look)
    watch.observe(root, { subtree: true, childList: true, characterData: true })
    return () => watch.disconnect()
  }, [task.description])
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  // an edit is saved as you type (the collab session writes it); this only says so, then refreshes the lists
  const typed = () => {
    onSaved(false)
    timers.current.forEach(window.clearTimeout)
    timers.current = [
      window.setTimeout(() => onSaved(true), SAVED_AFTER_MS),
      window.setTimeout(() => void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all(workspaceId) }), REFRESH_AFTER_MS),
    ]
  }

  const [choosing, setChoosing] = useState(false)
  const insert = async (id: string, atCursor = false) => {
    const found = DOC_TEMPLATES.find((item) => item.id === id)
    if (!found?.markdown) return
    const { markdownToTaskBlocks } = await import('@/features/docs/editor/schema')
    const blocks = await markdownToTaskBlocks(found.markdown)
    if (atCursor) editor.current?.insertAtCursor(blocks)
    else editor.current?.appendBlocks(blocks)
    editor.current?.focus()
  }

  return (
    <div
      ref={box}
      className="min-w-0 max-w-full"
      data-description-field=""
      style={{ '--description-hint': `"${t('Add a description, or type / for blocks')}"` } as CSSProperties}
      onInput={typed}
      onKeyDown={(event) => {
        // Escape leaves the field for the page; the text is already saved. A menu inside the editor closes first.
        if (event.key !== 'Escape' || event.defaultPrevented) return
        event.stopPropagation()
        if (event.target instanceof HTMLElement) event.target.blur()
      }}
    >
      {isPrd(task.description) ? <span className="mb-1 inline-block rounded-full bg-hover px-2 text-xs text-muted-foreground">{t('PRD')}</span> : null}
      <TaskDescriptionEditor ref={editor} workspaceId={workspaceId} task={task} readOnly={readOnly} onTemplate={() => setChoosing(true)} />
      {readOnly ? null : <TemplateChooser open={choosing} onOpenChange={setChoosing} onPick={(id) => void insert(id, true)} />}
      {empty && !readOnly ? (
        <div role="group" aria-label={t('Start with a template')} className="flex flex-wrap items-center gap-2 pt-2 text-sm text-muted-foreground">
          <span>{t('Start with a template')}</span>
          {QUICK.map((id) => {
            const template = DOC_TEMPLATES.find((item) => item.id === id)!
            return <Button key={id} type="button" variant="outline" size="sm" onClick={() => void insert(id)}><i aria-hidden className={template.icon} />{template.name}</Button>
          })}
          <SearchPicker
            trigger={<Button type="button" variant="ghost" size="sm">{t('More templates')}</Button>}
            label={t('More templates')}
            placeholder={t('Search templates')}
            emptyText={t('No templates match.')}
            options={DOC_TEMPLATES.filter((item) => item.markdown).map((item) => ({ value: item.id, label: item.name, icon: <i aria-hidden className={item.icon} /> }))}
            selected={[]}
            onSelect={(id) => void insert(id)}
          />
        </div>
      ) : null}
    </div>
  )
}

/** Opened from the slash menu's Template...: the same list as More templates; the trigger is only the anchor. */
export function TemplateChooser({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (open: boolean) => void; onPick: (id: string) => void }) {
  return (
    <SearchPicker
      open={open}
      onOpenChange={onOpenChange}
      trigger={<span aria-hidden className="block h-0" />}
      label={t('Templates')}
      placeholder={t('Search templates')}
      emptyText={t('No templates match.')}
      options={DOC_TEMPLATES.filter((item) => item.markdown).map((item) => ({ value: item.id, label: item.name, icon: <i aria-hidden className={item.icon} /> }))}
      selected={[]}
      onSelect={onPick}
    />
  )
}
