import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import type { Item } from '../inbox/api'
import { shortDay } from '../inbox/words'
import { ai } from '../work/api'
import { reason } from '../work/work'
import { t } from '@/features/circleai/i18n'

/** Note-default-1440: the date of an item that is not a task yet, with "Edit". */
export function DueCell({ item }: { item: Item }) {
  const { workspace } = useWorkspace()
  const client = useQueryClient()
  const [editing, setEditing] = useState(false)
  const save = useMutation({
    mutationFn: (due: string) => ai(`${workspace.id}/proposals/${item.id}/date`, 'POST', { due: due || null }),
    onSuccess: () => { setEditing(false); return client.invalidateQueries({ queryKey: ['circleai'] }) },
    onError: (error) => toast.error(t('Not saved. {n1}', { n1: reason(error) })),
  })
  const can = item.can_decide && (item.state === 'draft' || item.state === 'proposed')
  if (editing) return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => { event.preventDefault(); save.mutate(String(new FormData(event.currentTarget).get('due') ?? '')) }}>
      <Input type="date" name="due" aria-label={t('Date')} autoFocus defaultValue={item.due ?? ''} />
      <Button type="submit" variant="outline" disabled={save.isPending}>{t('Save')}</Button>
    </form>
  )
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span className="w-16">{item.due ? shortDay(item.due) : t('No date')}</span>
      {can ? <Button variant="ghost" aria-label={t('Edit the date of this item')} onClick={() => setEditing(true)}>{t('Edit')}</Button> : null}
    </span>
  )
}
