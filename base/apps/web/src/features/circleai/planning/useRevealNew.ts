import { useEffect, useState } from 'react'

/** UH10: after New objective is added, its row scrolls into view and the Add key result button in it takes focus. Row: data-objective={id}; button: data-add-kr. */
export function useRevealNew(): (id: string) => void {
  const [id, setId] = useState('')
  useEffect(() => {
    if (!id) return
    const row = document.querySelector<HTMLElement>(`[data-objective="${CSS.escape(id)}"]`)
    row?.scrollIntoView?.({ block: 'nearest' })
    row?.querySelector<HTMLElement>('[data-add-kr]')?.focus()
  }, [id])
  return setId
}
