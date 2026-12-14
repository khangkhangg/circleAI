import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { CommentLine } from '../components/lists'
import { useProposalComment, type ProposalComment } from './api'
import { shortDay } from './words'

/** C19: what people wrote on a proposal before it became a task. */
export function Talk({ id, comments }: { id: string; comments: ProposalComment[] }) {
  const { workspace } = useWorkspace()
  const send = useProposalComment(workspace.id, id)
  return (
    <section className="flex flex-col gap-2">
      {comments.map((comment) => <CommentLine key={comment.id} author={comment.author} at={shortDay(comment.created_at)}>{comment.body}</CommentLine>)}
      <form className="flex flex-col items-start gap-2" onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const text = String(new FormData(form).get('comment') ?? '').trim()
        if (text) send.mutate(text, { onSuccess: () => form.reset(), onError: (error) => toast.error(error.message) })
      }}>
        <label className="flex w-full flex-col gap-1 font-medium">Add a comment<Textarea name="comment" /></label>
        <Button type="submit" variant="outline" disabled={send.isPending}>{send.isPending ? 'Sending...' : 'Comment'}</Button>
      </form>
    </section>
  )
}
