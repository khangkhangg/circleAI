import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { CommentRecord } from '@orbit/api/generated/types.gen'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { linkMentions } from '@/features/docs/editor/content'
import { useDeleteTaskComment, useUpdateTaskComment } from '@/features/tasks/api/tasks'
import { t } from '@/features/circleai/i18n'
import { CommentLine } from '../components/lists'
import { MoreIcon } from '../shell/icons'
import { CommentText, trimMentionSpaces } from './CommentText'

type Member = { id: string; name: string }
const UNDO_MS = 6000

/** UG17: a posted comment with a "..." menu. Edit is inline (Enter saves, Esc cancels); Delete waits 6 s so Undo can stop it. */
export function WorkComment({ comment, author, at, workspaceId, taskId, members, onReply }: {
  comment: CommentRecord; author: string; at: string; workspaceId: string; taskId: string; members: readonly Member[]; onReply: () => void
}) {
  const update = useUpdateTaskComment(workspaceId, taskId)
  const remove = useDeleteTaskComment(workspaceId, taskId)
  const [editing, setEditing] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [draft, setDraft] = useState(comment.body)
  const box = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (editing) box.current?.focus() }, [editing])

  const save = () => {
    const text = draft.trim()
    if (!text || text === comment.body.trim()) return setEditing(false)
    const content = [{ type: 'paragraph', content: [{ type: 'text', text: trimMentionSpaces(text, members), styles: {} }] }]
    update.mutate({ commentId: comment.id, bodyJson: linkMentions(content, members) as unknown[], version: comment.version }, { onSuccess: () => setEditing(false) })
  }
  const del = () => {
    setHidden(true)
    const timer = setTimeout(() => remove.mutate({ commentId: comment.id, version: comment.version }, { onError: () => setHidden(false) }), UNDO_MS)
    toast(t('Comment deleted'), { duration: UNDO_MS, action: { label: t('Undo'), onClick: () => { clearTimeout(timer); setHidden(false) } } })
  }
  if (hidden) return null

  const menu = comment.can_edit || comment.can_delete ? (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-6 min-w-0 opacity-0 focus-visible:opacity-100 group-hover/comment:opacity-100 group-focus-within/comment:opacity-100 touch:opacity-100" aria-label={t('Comment actions')}><MoreIcon /></Button>} />
      <DropdownMenuContent align="end">
        {comment.can_edit ? <DropdownMenuItem onClick={() => { setDraft(comment.body); setEditing(true) }}>{t('Edit')}</DropdownMenuItem> : null}
        {comment.can_delete ? <DropdownMenuItem className="text-destructive" onClick={del}>{t('Delete')}</DropdownMenuItem> : null}
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null

  return (
    <CommentLine author={author} at={at} onReply={editing ? undefined : onReply} menu={editing ? null : menu}>
      {editing ? (
        <div className="flex flex-col gap-1">
          <Textarea
            ref={box}
            rows={2}
            value={draft}
            aria-label={t('Edit comment')}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); save() }
              if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setEditing(false) }
            }}
          />
          <span className="text-xs text-muted-foreground">{t('Enter to save, Esc to cancel')}</span>
          {update.isError ? <span role="alert" className="text-xs text-destructive">{t('Not saved.')}</span> : null}
        </div>
      ) : <CommentText text={comment.body} members={members} />}
    </CommentLine>
  )
}
