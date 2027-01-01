import { useEffect } from 'react'
import { toast } from 'sonner'
import { CHOSEN, getLanguage, setLanguage, t } from './i18n'
import { useSwitches } from './switches'

// The "english" switch off means Vietnamese, so a workspace that never touched it stays English.
// Words held in module-level lists are read once at load, so a changed language reloads the page; the kept copy makes the next load right.
export function useLanguageSync(workspaceId: string) {
  const { off, known } = useSwitches(workspaceId)
  const vietnamese = off.includes('english')
  useEffect(() => {
    if (!known || globalThis.localStorage?.getItem(CHOSEN)) return // a language picked in Account settings wins
    const next = vietnamese ? 'vi' : 'en'
    if (getLanguage() === next) return
    setLanguage(next)
    try {
      if (globalThis.localStorage?.getItem('circleai.language') === next) {
        toast(t('Changing language…'))
        // a short pause so the message shows before the one reload
        setTimeout(() => globalThis.location.reload(), 400)
      }
    } catch { /* no storage: the remount still switches the screens */ }
  }, [known, vietnamese])
}
