import { useEffect, useSyncExternalStore } from 'react'
import { useSwitches } from './switches'
import { vi } from './vi'

let language: 'en' | 'vi' = 'en'
const listeners = new Set<() => void>()

export function setLanguage(next: 'en' | 'vi') {
  if (next === language) return
  language = next
  listeners.forEach((listener) => listener())
}

// The English text is the key, so English stays exactly as written and an untranslated line shows in English.
export function t(text: string, values?: Record<string, string | number | null | undefined>) {
  const out = language === 'vi' ? (vi[text] ?? text) : text
  return values ? out.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? '')) : out
}

const subscribe = (listener: () => void) => (listeners.add(listener), () => void listeners.delete(listener))

// shortcut: the shell remounts when the language changes, so t() needs no hook; replace if a screen must keep its state across a switch
export function useLanguage() {
  return useSyncExternalStore(subscribe, () => language)
}

// The "english" switch off means Vietnamese, so a workspace that never touched it stays English.
export function useLanguageSync(workspaceId: string) {
  const { off, known } = useSwitches(workspaceId)
  const vietnamese = off.includes('english')
  useEffect(() => {
    if (known) setLanguage(vietnamese ? 'vi' : 'en')
  }, [known, vietnamese])
}
