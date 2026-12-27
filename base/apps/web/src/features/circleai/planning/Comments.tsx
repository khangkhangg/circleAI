import { useState } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { CommentLine } from '../components/lists'
import { MoreIcon, TrashIcon } from '../shell/icons'
import { useDeferredDelete } from './useDeferredDelete'
import { usePlanning, useSave } from './api'
import { day } from './words'
import { t } from '@/features/circleai/i18n'

interface Comment { id: number; author: string; body: string; created_at: string; mine?: number }

/** A person's own comment has a "..." menu: Edit is inline (Enter saves, Esc cancels), Delete has an Undo. */
function CommentItem({ comment, path, deferred }: { comment: Comment; path: string; deferred: ReturnType<typeof useDeferredDelete> }) {
  const { workspace } = useWorkspace()
  const save = useSave(workspace.id)
  const [draft, setDraft] = useState<string>()
  const done = () => setDraft(undefined)
  const edit = () => {
    const body = (draft ?? '').trim()
    if (!body || body === comment.body) return done()
    save.mutate({ path: `${path}/${comment.id}`, method: 'PATCH', body: { body } }, { onSuccess: done })
  }
  const remove = () => deferred.remove({ id: String(comment.id), message: t('Comment deleted'), send: () => save.mutateAsync({ path: `${path}/${comment.id}`, method: 'DELETE' }) })
  const menu = comment.mine && draft === undefined ? (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-6 min-w-0 opacity-0 focus-visible:opacity-100 group-hover/comment:opacity-100 group-focus-within/comment:opacity-100 touch:opacity-100 touch:size-11" aria-label={t('Comment actions')} />}><MoreIcon /></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setDraft(comment.body)}>{t('Edit')}</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={remove}><TrashIcon />{t('Delete')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null
  return (
    <CommentLine author={comment.author} at={day(comment.created_at)} menu={menu}>
      {draft === undefined ? comment.body : (
        <div className="flex flex-col gap-1">
          <Textarea
            autoFocus
            rows={2}
            value={draft}
            aria-label={t('Edit comment')}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); edit() }
              if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); done() }
            }}
          />
          <span className="text-xs text-muted-foreground">{t('Enter to save, Esc to cancel')}</span>
          {save.isError ? <span role="alert" className="text-xs text-destructive">{t('Not saved.')}</span> : null}
        </div>
      )}
    </CommentLine>
  )
}

/** The comment box of an objective or project panel. A failed save keeps the text and shows a message. */
export function Comments({ kind, id, part }: { kind: 'objective' | 'project'; id: string; part?: 'list' | 'form' }) {
  const { workspace } = useWorkspace()
  const path = `comments/${kind}/${id}`
  const found = usePlanning<{ comments: Comment[] }>(workspace.id, path)
  const save = useSave(workspace.id)
  const [text, setText] = useState('')
  const deferred = useDeferredDelete()
  return (
    <section className="flex flex-col gap-2">
      {part !== 'form' && found.data?.comments.filter((comment) => !deferred.hidden.has(String(comment.id))).map((comment) => <CommentItem key={comment.id} comment={comment} path={path} deferred={deferred} />)}
      {part !== 'list' ? <form
        className="flex flex-col gap-2 rounded-xl border border-control-edge bg-surface p-3 focus-within:ring-2 focus-within:ring-primary"
        onSubmit={(event) => {
          event.preventDefault()
          const form = event.currentTarget
          const body = String(new FormData(form).get('comment') ?? '').trim()
          if (body) save.mutate({ path, body: { body } }, { onSuccess: () => { form.reset(); setText('') } })
        }}
      >
        <Textarea
          name="comment"
          rows={2}
          aria-label={t('Comment')}
          placeholder={t('Write a comment')}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }}
          className="min-h-10 touch:min-h-11 border-0 bg-transparent px-1 shadow-none focus-visible:shadow-none"
        />
        <div className="flex items-center gap-2">
          <span className="mr-auto text-xs text-muted-foreground">{t('Ctrl+Enter to add')}</span>
          <Button type="submit" size="sm" className="touch:min-h-11" disabled={save.isPending || !text.trim()}>{t('Comment')}</Button>
        </div>
      </form> : null}
    </section>
  )
}
