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

test('a piece the server fails on is sent again, and a refused one is not', async () => {
  let puts = 0
  const call = (status: number) => async (_: string, method = 'GET') => {
    if (method === 'PUT' && ++puts === 1) throw Object.assign(new Error('no'), { status })
    return { chunks: [] } as never
  }
  await sendFile(call(500), 'w1', 'r1', new Blob(['ab']), 3, () => {}, 0)
  expect(puts).toBe(2)
  puts = 0
  await expect(sendFile(call(413), 'w1', 'r1', new Blob(['ab']), 3, () => {}, 0)).rejects.toThrow('no')
  expect(puts).toBe(1)
})
