const KEY = 'circleai.boot'

export interface BootHint {
  workspace: string
  user: string
}

/** Last signed-in workspace and name, so a reload paints the shell frame before the session answers. */
export function readBootHint(): BootHint | null {
  try {
    const hint = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return typeof hint?.workspace === 'string' ? { workspace: hint.workspace, user: String(hint.user ?? '') } : null
  } catch {
    return null
  }
}

export function writeBootHint(hint: BootHint) {
  try {
    localStorage.setItem(KEY, JSON.stringify(hint))
  } catch {
    // shortcut: a full or blocked store just means a grey skeleton on the next reload
  }
}

export function clearBootHint() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // see writeBootHint
  }
}
