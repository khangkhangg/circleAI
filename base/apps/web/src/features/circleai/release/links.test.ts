import { expect, test } from 'bun:test'
import { projectLinks } from '../shell/model'

test('the Release tab shows only when Quality tracking is on, and never for a guest', () => {
  const labels = (role: 'member' | 'guest', quality: boolean) => projectLinks(role, 'p1', [], quality).map((link) => link.label)
  expect(labels('member', false)).not.toContain('Release')
  expect(labels('member', true)).toContain('Release')
  expect(labels('guest', true)).not.toContain('Release')
})
