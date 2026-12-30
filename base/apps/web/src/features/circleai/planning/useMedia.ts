import { useEffect, useState } from 'react'

/** True while the query matches. The page reads it for the phone layout. */
export function useMedia(query: string) {
  const ok = typeof window.matchMedia === 'function'
  const [match, setMatch] = useState(() => ok && window.matchMedia(query).matches)
  useEffect(() => {
    if (!ok) return
    const media = window.matchMedia(query)
    const on = () => setMatch(media.matches)
    on()
    media.addEventListener('change', on)
    return () => media.removeEventListener('change', on)
  }, [ok, query])
  return match
}
