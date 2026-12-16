import { useEffect, useState } from 'react'

/** Below this width the list keeps its full width and the side panel floats over it. */
export const OVERLAY_BELOW = 1100

export const panelMode = (width: number) => (width < OVERLAY_BELOW ? 'overlay' : 'side')

export function usePanelMode() {
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const read = () => setWidth(window.innerWidth)
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])
  return panelMode(width)
}
