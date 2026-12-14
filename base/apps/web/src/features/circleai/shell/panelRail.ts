import { createContext, useContext, useEffect } from 'react'

export const PanelRail = createContext<(open: boolean) => void>(() => {})

/** D42: a page with its side panel open tells the shell, which then narrows the sidebar to the rail. */
export function useRailWhile(open: boolean) {
  const set = useContext(PanelRail)
  useEffect(() => {
    set(open)
    return () => set(false)
  }, [open, set])
}
