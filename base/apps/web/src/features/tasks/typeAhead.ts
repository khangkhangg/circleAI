/**
 * C60: a dialog that opens from a click can take a moment to draw. Keys typed meanwhile would go to the page
 * (and trigger its shortcuts) or nowhere. `startTypeAhead` holds the printable ones until the dialog takes them.
 */
let typed = ''
let stop: (() => void) | undefined

export function startTypeAhead(maxMs = 3000) {
  if (stop) return
  typed = ''
  const onKey = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key.length === 1) typed += event.key
    else if (event.key === 'Backspace') typed = typed.slice(0, -1)
    else return
    event.preventDefault()
    event.stopPropagation()
  }
  window.addEventListener('keydown', onKey, true)
  const timer = window.setTimeout(() => stop?.(), maxMs)
  stop = () => { window.removeEventListener('keydown', onKey, true); window.clearTimeout(timer); stop = undefined }
}

/** What was typed since the click; stops holding keys. */
export function takeTypeAhead(): string {
  stop?.()
  const text = typed
  typed = ''
  return text
}
