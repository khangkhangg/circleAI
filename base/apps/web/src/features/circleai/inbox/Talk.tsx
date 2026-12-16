import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { CommentLine } from '../components/lists'
import { useProposalComment, type ProposalComment } from './api'
import { shortDay } from './words'
import { plainFailure } from '../components/failure'
import { t } from '@/features/circleai/i18n'

/** C19: what people wrote on a proposal before it became a task. */
export function Talk({ id, comments }: { id: string; comments: ProposalComment[] }) {
  const { workspace } = useWorkspace()
  const send = useProposalComment(workspace.id, id)
  const [draft, setDraft] = useState('')
  return (
    <section className="flex flex-col gap-2">
      {comments.map((comment) => <CommentLine key={comment.id} author={comment.guest ? t('{name} (guest)', { name: comment.author }) : comment.author} at={shortDay(comment.created_at)}>{comment.body}</CommentLine>)}
      <form className="flex flex-col items-start gap-2" onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const text = String(new FormData(form).get('comment') ?? '').trim()
        if (text) send.mutate(text, { onSuccess: () => { form.reset(); setDraft('') } })
      }}>
        <label className="flex w-full flex-col gap-1 font-medium">{t('Add a comment')}<Textarea name="comment" onChange={(event) => setDraft(event.target.value)} /></label>
        <Button type="submit" variant="outline" disabled={send.isPending || !draft.trim()}>{send.isPending ? t('Sending...') : t('Comment')}</Button>
        {send.error !== null ? <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive"><span>{t('Not saved.')} {plainFailure(send.error)}</span><Button type="button" variant="outline" onClick={(event) => event.currentTarget.form?.requestSubmit()}>{t('Retry')}</Button></div> : null}
      </form>
    </section>
  )
}
