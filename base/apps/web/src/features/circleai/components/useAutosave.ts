import { useCallback, useEffect, useRef, useState } from 'react'

export type AutosaveState = 'idle' | 'saving' | 'saved' | 'failed'

/** Saves text a pause after the last edit, at once on flush (blur, Esc, leaving), and reports the state. */
export function useAutosave(value: string, save: (text: string) => Promise<unknown> | void, delay = 600) {
  const [state, setState] = useState<AutosaveState>('idle')
  const last = useRef(value)
  const pending = useRef<string | undefined>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const saver = useRef(save)
  saver.current = save

  const flush = useCallback(() => {
    clearTimeout(timer.current)
    const text = pending.current
    if (text === undefined || text === last.current) return
    setState('saving')
    Promise.resolve(saver.current(text)).then(
      () => { last.current = text; if (pending.current === text) pending.current = undefined; setState('saved') },
      () => setState('failed'),
    )
  }, [])

  const change = useCallback((text: string) => {
    pending.current = text
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, delay)
  }, [delay, flush])

  useEffect(() => flush, [flush])
  return { state, change, flush }
}
