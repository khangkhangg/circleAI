export type Motion = 'system' | 'on' | 'off'

const KEY = 'circleai.motion'

/** The Reduce motion setting. It lives in this browser, like the sounds. */
export function readMotion(): Motion {
  try {
    const value = window.localStorage.getItem(KEY)
    return value === 'on' || value === 'off' ? value : 'system'
  } catch {
    return 'system'
  }
}

/** `reduce-motion` forces it on, `motion-ok` turns the system preference off (see index.css). */
export function applyMotion(motion: Motion) {
  const root = document.documentElement
  root.classList.toggle('reduce-motion', motion === 'on')
  root.classList.toggle('motion-ok', motion === 'off')
}

export function setMotion(motion: Motion) {
  try {
    if (motion === 'system') window.localStorage.removeItem(KEY)
    else window.localStorage.setItem(KEY, motion)
  } catch {
    // Storage is full or blocked: the setting lasts for this page only.
  }
  applyMotion(motion)
}
