import { expect, test } from 'bun:test'
import { loginDestination, loginPath, returnParam } from './returnTo'

test('a sign-in goes back to the CircleAI page that asked for it', () => {
  expect(loginDestination('/tasks/abc?view=list#comment-1')).toBe('/tasks/abc?view=list#comment-1')
  expect(loginPath('/docs/page-1?x=1')).toBe('/login?return_to=%2Fdocs%2Fpage-1%3Fx%3D1')
  expect(loginPath('/')).toBe('/login')
  expect(loginPath('/login?return_to=%2Ftasks')).toBe('/login')
})

test('a sign-in never leaves CircleAI or goes back to a sign-in page', () => {
  for (const input of [null, '', 'tasks', '//evil.test', '/\\evil.test', 'https://evil.test/tasks', '/a\nb', '/login', '/login/callback', '/register?x=1', '/recovery', '/setup']) {
    expect(loginDestination(input)).toBe('/')
  }
})

test('an OAuth consent link keeps only a valid request id', () => {
  const request = 'a'.repeat(43)
  expect(loginDestination(`/oauth/consent?request=${request}&next=https://evil.test`)).toBe(`/oauth/consent?request=${request}`)
  expect(loginDestination('/oauth/consent?request=bad')).toBe('/')
})

test('a sign-in link may say next instead of return_to, and return_to wins', () => {
  expect(loginDestination(returnParam(new URLSearchParams('next=/changelog')))).toBe('/changelog')
  expect(loginDestination(returnParam(new URLSearchParams('next=/docs&return_to=/tasks')))).toBe('/tasks')
  expect(loginDestination(returnParam(new URLSearchParams('next=https://evil.test/x')))).toBe('/')
  expect(loginDestination(returnParam(new URLSearchParams('next=//evil.test')))).toBe('/')
})
