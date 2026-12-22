import { afterEach, expect, spyOn, test } from 'bun:test'
import { toast } from 'sonner'
import { failToast, plainFailure } from './failure'

afterEach(() => {})

test('a lost connection and a server failure are told in plain words', () => {
  expect(plainFailure(new TypeError('Failed to fetch'))).toBe('Could not reach the server. Check your connection.')
  expect(plainFailure(new Error('Internal Server Error'))).toBe('Could not save. Try again.')
  expect(plainFailure(Object.assign(new Error('The name is taken.'), { problem: {} }))).toBe('The name is taken.')
})

test('a rate limit is told calmly, not with the server wording', () => {
  const limited = Object.assign(new Error('Too many requests were made to this endpoint class.'), { status: 429 })
  expect(plainFailure(limited)).toBe('The server is busy right now. Wait a moment and try again.')
})

test('a refusal from the service shows its own reason and a real version conflict keeps the stale-edit text', () => {
  expect(plainFailure(Object.assign(new Error('Move this team\'s objectives first'), { status: 409 }))).toBe('Move this team\'s objectives first')
  expect(plainFailure(Object.assign(new Error('conflict'), { status: 409, problem: {} }))).toBe('Changed by someone else. Reload the page.')
})

test('the failure toast has a Retry button that runs the save again', () => {
  const error = spyOn(toast, 'error').mockImplementation((() => 1) as never)
  let runs = 0
  failToast(new TypeError('Failed to fetch'), () => { runs += 1 })
  const options = error.mock.calls[0][1] as { action: { label: string; onClick: () => void } }
  expect(options.action.label).toBe('Retry')
  options.action.onClick()
  expect(runs).toBe(1)
  error.mockRestore()
})
