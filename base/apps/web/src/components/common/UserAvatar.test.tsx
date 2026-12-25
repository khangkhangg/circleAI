import { expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import { UserAvatar } from './UserAvatar'

const person = { name: 'Ada Lovelace', color: '#ff0000' }

const presenceOf = (ui: React.ReactElement) => {
  const view = render(ui)
  const labels = [...view.container.querySelectorAll('[data-slot=avatar-badge]')].map((badge) => badge.textContent)
  view.unmount()
  return labels
}

test('the badge shows only with a status, and each status has a text label', () => {
  expect(presenceOf(<UserAvatar user={person} />)).toEqual([])
  expect(presenceOf(<UserAvatar user={person} status="online" />)).toEqual(['Online'])
  expect(presenceOf(<UserAvatar user={person} status="idle" />)).toEqual(['Idle'])
  expect(presenceOf(<UserAvatar user={person} status="dnd" />)).toEqual(['Do not disturb'])
  expect(presenceOf(<UserAvatar user={person} status="offline" />)).toEqual(['Offline'])
  expect(presenceOf(<UserAvatar user={person} status="invisible" />)).toEqual(['Invisible'])
})

test('initials sit on the type scale at every avatar size', () => {
  for (const size of [16, 20, 24, 28, 32, 40, 48, 64]) {
    const view = render(<UserAvatar user={person} size={size} />)
    const sizes = [...view.container.querySelectorAll<HTMLElement>('[style*="font-size"]')].map((node) => Number.parseFloat(node.style.fontSize))
    for (const px of sizes) expect([11, 12, 13, 14, 16, 20, 28]).toContain(px)
    view.unmount()
  }
})

test('three-word names get first and last initials so two members differ', () => {
  const view = render(<><UserAvatar user={{ name: 'Role Member One', color: '#ff0000' }} /><UserAvatar user={{ name: 'Role Member Two', color: '#ff0000' }} /></>)
  const text = [...view.container.querySelectorAll('[data-slot=avatar-fallback]')].map((el) => el.textContent)
  view.unmount()
  expect(text).toEqual(['RO', 'RT'])
})
