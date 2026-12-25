import { createContext } from 'react'
import type { AnyCommentEditor } from './CommentComposer'

/** Unsent reply text by thread id, kept by the thread list while another thread is selected. */
export const ReplyDraftsContext = createContext<Map<string, AnyCommentEditor['document']> | null>(null)
