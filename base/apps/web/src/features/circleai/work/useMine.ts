import { useState } from 'react'

/** Mine on the board: each project keeps its own switch in this browser. */
export function useMine(projectId: string) {
  const key = `circleai.work.mine.${projectId}`
  const read = () => { try { return localStorage.getItem(key) === '1' } catch { return false } }
  const [held, setHeld] = useState({ key, on: read() })
  const on = held.key === key ? held.on : read()
  const toggle = () => {
    try { on ? localStorage.removeItem(key) : localStorage.setItem(key, '1') } catch { /* shortcut: a full or blocked store only loses the memory, replace if it must sync */ }
    setHeld({ key, on: !on })
  }
  return [on, toggle] as const
}
