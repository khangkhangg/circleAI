import { expect, test } from 'bun:test'
import { clock, sendFile } from './upload'

test('a resumed upload sends only the missing parts, then says it is done', async () => {
  const calls: string[] = []
  const call = async (path: string, method = 'GET') => {
    calls.push(`${method} ${path}`)
    return (method === 'GET' ? { chunks: [0] } : {}) as never
  }
  const percents: number[] = []
  await sendFile(call, 'w1', 'r1', new Blob(['abcdefg']), 3, (percent) => percents.push(percent))
  expect(calls).toEqual(['GET w1/recordings/r1', 'PUT w1/recordings/r1/chunks/1', 'PUT w1/recordings/r1/chunks/2', 'POST w1/recordings/r1/done'])
  expect(percents.at(-1)).toBe(100)
  expect(clock(75.4)).toBe('01:15')
})
