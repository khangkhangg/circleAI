import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { CommentLine } from '../components/lists'
import { usePlanning, useSave } from './api'
import { day } from './words'
import { t } from '@/features/circleai/i18n'

interface Comment { id: number; author: string; body: string; created_at: string }

/** The comment box of an objective or project panel. A failed save keeps the text and shows a message. */
export function Comments({ kind, id, part }: { kind: 'objective' | 'project'; id: string; part?: 'list' | 'form' }) {
  const { workspace } = useWorkspace()
  const path = `comments/${kind}/${id}`
  const found = usePlanning<{ comments: Comment[] }>(workspace.id, path)
  const save = useSave(workspace.id)
  const [text, setText] = useState('')
  return (
    <section className="flex flex-col gap-2">
      {part !== 'form' && found.data?.comments.map((comment) => <CommentLine key={comment.id} author={comment.author} at={day(comment.created_at)}>{comment.body}</CommentLine>)}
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
          className="min-h-10 border-0 bg-transparent px-1 shadow-none focus-visible:shadow-none"
        />
        <div className="flex items-center gap-2">
          <span className="mr-auto text-xs text-muted-foreground">{t('Ctrl+Enter to add')}</span>
          <Button type="submit" size="sm" className="touch:min-h-11" disabled={save.isPending || !text.trim()}>{t('Comment')}</Button>
        </div>
      </form> : null}
    </section>
  )
}
