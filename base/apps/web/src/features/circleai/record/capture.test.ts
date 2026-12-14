import { expect, test } from 'bun:test'
import { canRecordTab, heard, record, SILENCE_MS } from './capture'

class FakeRecorder extends EventTarget {
  static last: FakeRecorder
  slice = 0
  constructor() { super(); FakeRecorder.last = this }
  start(ms: number) { this.slice = ms }
  stop() { this.piece('end'); this.dispatchEvent(new Event('stop')) }
  piece(text: string) { this.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob([text]) })) }
}

test('pieces are sent while the recording runs, in order, and again after a failure', async () => {
  globalThis.MediaRecorder = FakeRecorder as unknown as typeof MediaRecorder
  const got: number[] = []
  let offline = true
  const recording = record({} as MediaStream, async (_, seq) => {
    if (offline) { offline = false; throw new Error('offline') }
    got.push(seq)
  }, () => {}, async () => {})
  expect(FakeRecorder.last.slice).toBe(10_000)
  FakeRecorder.last.piece('a')
  await new Promise((done) => setTimeout(done))
  expect(got).toEqual([0])
  expect(await recording.stop()).toBe(2)
  expect(got).toEqual([0, 1])
})

test('a silent call tab is given up after 5 seconds, a sounding one at once', async () => {
  let waited = 0
  const wait = async (ms: number) => { waited += ms }
  expect(await heard(() => 0, wait)).toBe(false)
  expect(waited).toBe(SILENCE_MS)
  expect(await heard(() => 0.5, wait)).toBe(true)
  expect(waited).toBe(SILENCE_MS)
})

test('only desktop Chrome and Edge offer the call tab', () => {
  expect(canRecordTab('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/141.0 Safari/537.36 Edg/141.0')).toBe(true)
  expect(canRecordTab('Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/141.0 Mobile Safari/537.36')).toBe(false)
  expect(canRecordTab('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15')).toBe(false)
})
