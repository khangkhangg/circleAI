import { useNavigate } from 'react-router'
import { PrivateSource, ProofBlock } from '../components/proof'
import { clock } from '../notes/upload'
import type { Item } from './api'
import { shortDay } from './words'

/** C15: the quote behind an item, or only that it came from a private note (D233). */
export function Proof({ item, onUndo, note }: { item: Item; onUndo?: () => void; note?: string }) {
  const navigate = useNavigate()
  const { quote, note: meeting } = item
  if (!quote || !meeting) return item.private ? <PrivateSource label={item.private} /> : null
  // shortcut: no "Play 10 seconds" until playback is built (U04)
  return <ProofBlock clip={false} quote={{ text: quote.text, speaker: quote.speaker, said: `${shortDay(meeting.date)}, ${clock(quote.at)}`, meeting: meeting.title }} onOpen={() => navigate(`/notes/${meeting.id}`)} onUndo={onUndo} note={note} />
}
