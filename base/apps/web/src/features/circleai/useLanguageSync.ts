import { useEffect } from 'react'
import { getLanguage, setLanguage } from './i18n'
import { useSwitches } from './switches'

// The "english" switch off means Vietnamese, so a workspace that never touched it stays English.
// Words held in module-level lists are read once at load, so a changed language reloads the page; the kept copy makes the next load right.
export function useLanguageSync(workspaceId: string) {
  const { off, known } = useSwitches(workspaceId)
  const vietnamese = off.includes('english')
  useEffect(() => {
    if (!known) return
    const next = vietnamese ? 'vi' : 'en'
    if (getLanguage() === next) return
    setLanguage(next)
    try {
      if (globalThis.localStorage?.getItem('circleai.language') === next) globalThis.location.reload()
    } catch { /* no storage: the remount still switches the screens */ }
  }, [known, vietnamese])
}
