/**
 * The build puts the stylesheet link after the static shell so the shell paints first. React must not draw
 * before that CSS is there, or the page jumps when it lands. Resolves when every stylesheet link has loaded or
 * failed, or after `timeout` ms (then the app renders anyway). No link (dev server, tests) means no wait.
 */
export function whenStylesLoaded(timeout = 10_000): Promise<void> {
  const pending = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].filter((link) => !link.sheet)
  if (pending.length === 0) return Promise.resolve()
  return new Promise((resolve) => {
    let left = pending.length
    const done = () => { if (--left === 0) resolve() }
    for (const link of pending) {
      link.addEventListener('load', done, { once: true })
      link.addEventListener('error', done, { once: true })
    }
    setTimeout(resolve, timeout)
  })
}
