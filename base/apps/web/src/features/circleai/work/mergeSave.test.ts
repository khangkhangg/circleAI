import { expect, test } from 'bun:test'
import { ApiProblem } from '@orbit/api/problem'
import { saveMerging } from './mergeSave'

const clash = new ApiProblem({ type: 'about:blank', title: 'Conflict', status: 409, detail: 'x', code: 'task_conflict', instance: '/', request_id: 'r' } as never)

test('a version clash retries once on the newest version', async () => {
  const seen: number[] = []
  const result = await saveMerging(async (version) => { seen.push(version); if (version === 1) throw clash; return 'ok' }, 1, async () => 2)
  expect(result).toBe('ok')
  expect(seen).toEqual([1, 2])
})

test('other failures and a missing task are not retried', async () => {
  const seen: number[] = []
  await expect(saveMerging(async (version) => { seen.push(version); throw new Error('down') }, 1, async () => 2)).rejects.toThrow('down')
  await expect(saveMerging(async () => { throw clash }, 1, async () => undefined)).rejects.toBe(clash)
  expect(seen).toEqual([1])
})
