import { ai } from '../work/api'

/** Sends a file in parts and skips the parts the server already has. */
export async function sendFile(call: typeof ai, workspaceId: string, recordingId: string, file: Blob, chunkSize: number, onProgress: (percent: number) => void) {
  const base = `${workspaceId}/recordings/${recordingId}`
  const have = new Set((await call<{ chunks: number[] }>(base)).chunks)
  const chunks = Math.ceil(file.size / chunkSize)
  for (let seq = 0; seq < chunks; seq++) {
    const percent = (bytes: number) => onProgress(Math.min(100, Math.round(((seq * chunkSize + bytes) / file.size) * 100)))
    if (!have.has(seq)) await call(`${base}/chunks/${seq}`, 'PUT', file.slice(seq * chunkSize, (seq + 1) * chunkSize), percent)
    percent(chunkSize)
  }
  await call(`${base}/done`, 'POST', { chunks })
}

/** Seconds from the start of the recording as mm:ss. */
export const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
