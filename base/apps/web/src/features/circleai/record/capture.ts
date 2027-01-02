/** The browser side of a recording: get the sound, check the call tab is audible, send pieces while it runs. */
export const PIECE_MS = 10_000
export const SILENCE_MS = 5_000

/** D14: only desktop Chrome and Edge can share the sound of another tab. */
export const canRecordTab = (agent = navigator.userAgent) => /Chrome\//.test(agent) && !/Android|Mobile/.test(agent)

export interface Sound { stream: MediaStream; you: () => number; call?: () => number; onCallEnded: (end: () => void) => void; close: () => void }

export async function openSound(withTab: boolean): Promise<Sound> {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
  let tab: MediaStream | undefined
  try {
    tab = withTab ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }) : undefined
  } catch (error) {
    mic.getTracks().forEach((track) => track.stop())
    throw error
  }
  const context = new AudioContext()
  // made after awaits, so it can start suspended and then the meters read silence
  void context.resume()
  const mix = context.createMediaStreamDestination()
  const meter = (stream: MediaStream) => {
    if (!stream.getAudioTracks().length) return () => 0
    const source = context.createMediaStreamSource(stream)
    const analyser = context.createAnalyser()
    source.connect(analyser)
    source.connect(mix)
    const samples = new Uint8Array(analyser.fftSize)
    return () => {
      analyser.getByteTimeDomainData(samples)
      return samples.reduce((peak, value) => Math.max(peak, Math.abs(value - 128)), 0) / 128
    }
  }
  const you = meter(mic)
  const call = tab ? meter(tab) : undefined
  return {
    stream: tab ? mix.stream : mic,
    you,
    call,
    onCallEnded: (end) => tab?.getAudioTracks().forEach((track) => track.addEventListener('ended', end)),
    close: () => {
      for (const track of [...mic.getTracks(), ...(tab?.getTracks() ?? [])]) track.stop()
      void context.close()
    },
  }
}

const delay = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** D43: true as soon as the tab makes a sound, false after 5 seconds with none. */
export async function heard(level: () => number, wait = delay) {
  for (let waited = 0; waited < SILENCE_MS; waited += 200) {
    if (level() > 0.01) return true
    await wait(200)
  }
  return false
}

/** Records in 10 second pieces and sends them one at a time. A piece that fails is sent again until it arrives. */
export function record(stream: MediaStream, send: (piece: Blob, seq: number) => Promise<unknown>, onWaiting: (waiting: boolean) => void, wait = delay) {
  const recorder = new MediaRecorder(stream)
  let count = 0
  let sent = Promise.resolve()
  // shortcut: pieces that wait for the network are kept in memory, so closing the tab while offline loses them
  recorder.addEventListener('dataavailable', ({ data }) => {
    if (!data.size) return
    const seq = count++
    sent = sent.then(async () => {
      for (;;) {
        try {
          await send(data, seq)
          return onWaiting(false)
        } catch {
          onWaiting(true)
          await wait(3000)
        }
      }
    })
  })
  recorder.start(PIECE_MS)
  return {
    pause: () => recorder.pause(),
    resume: () => recorder.resume(),
    /** Resolves with the number of pieces once the service has them all. */
    async stop() {
      await new Promise<void>((done) => {
        recorder.addEventListener('stop', () => done(), { once: true })
        recorder.stop()
      })
      await sent
      return count
    },
  }
}
