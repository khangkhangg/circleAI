import { afterEach } from 'bun:test'
import { cleanup, configure } from '@testing-library/react'
import { toast } from 'sonner'

// pages that post a form or copy text leave nodes in the body (a readonly textarea, forms); drop them so the next test starts clean
afterEach(() => {
  cleanup()
  toast.dismiss() // sonner keeps its toasts in a module store, so a toast would show again in the next file's Toaster
  document.body.replaceChildren()
  // a test that navigates the window (an iframe page, a redirect) must not break relative URLs in the next file
  if (window.location.href !== 'http://localhost/') (window as unknown as { happyDOM: { setURL(url: string): void } }).happyDOM.setURL('http://localhost/')
})

// findBy and waitFor give up after 1 s by default, which a late test in a full run can exceed
configure({ asyncUtilTimeout: 4000 })

/**
 * No test talks to a server socket. happy-dom's WebSocket fails to connect with an unhandled error event, so
 * sockets stay "connecting" instead (screens with a co-editing document show their read-only preview). Tests that
 * need a live document pass a fake connection (`@/test/fakeCollab`).
 */
class IdleWebSocket extends EventTarget {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3
  readyState = IdleWebSocket.CONNECTING
  binaryType = 'blob'
  url: string
  onopen: ((event: Event) => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: ((event: Event) => void) | null = null
  onclose: ((event: CloseEvent) => void) | null = null

  constructor(url: string | URL) {
    super()
    this.url = String(url)
  }

  send() {}

  close() {
    this.readyState = IdleWebSocket.CLOSED
  }
}
globalThis.WebSocket = IdleWebSocket as unknown as typeof WebSocket
