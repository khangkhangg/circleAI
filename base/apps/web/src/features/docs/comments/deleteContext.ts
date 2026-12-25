import { createContext } from 'react'

/** Deleting hides the comment at once; the server call waits for the Undo toast (see `useDeferredDelete`). */
export const CommentDeleteContext = createContext<{
  hidden: ReadonlySet<string>
  remove: (args: { id: string; message: string; send: () => Promise<unknown> }) => void
}>({ hidden: new Set(), remove: ({ send }) => void send().catch(() => {}) })
