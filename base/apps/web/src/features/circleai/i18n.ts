import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { useSwitches } from './switches'
import { vi } from './vi'

// shortcut: one copy of the last language for the whole browser, so a first paint matches; it is corrected once the workspace answers
const KEPT = 'circleai.language'
let language: 'en' | 'vi' = (() => { try { return globalThis.localStorage?.getItem(KEPT) === 'vi' ? 'vi' : 'en' } catch { return 'en' } })()
const listeners = new Set<() => void>()

export function setLanguage(next: 'en' | 'vi') {
  if (next === language) return
  language = next
  if (typeof document !== 'undefined') document.documentElement.lang = next
  try { globalThis.localStorage?.setItem(KEPT, next) } catch { /* private mode */ }
  listeners.forEach((listener) => listener())
}

// The English text is the key, so English stays exactly as written and an untranslated line shows in English.
export function t(text: string, values?: Record<string, string | number | null | undefined>): string
export function t(text: ReactNode): ReactNode
export function t(text: ReactNode, values?: Record<string, string | number | null | undefined>) {
  if (typeof text !== 'string') return text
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

// Vietnamese has no plural, so its table holds one line for the plural key.
export const tn = (count: number, one: string, other: string, values?: Record<string, string | number | null | undefined>) => t(count === 1 ? one : other, { count, ...values })

// Display dates in the screen language; stored dates keep their own format.
export const locale = () => (language === 'vi' ? 'vi-VN' : 'en-GB')

if (language === 'vi' && typeof document !== 'undefined') document.documentElement.lang = 'vi'
