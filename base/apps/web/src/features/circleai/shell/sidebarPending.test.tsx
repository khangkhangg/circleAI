import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { useSidebarData } from './sidebarData'
import { pinColors, tileColor } from './Rail'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

function Probe() {
  const { myTasks } = useSidebarData('w1', 'u1', [], false)
  return <p>{myTasks === undefined ? 'pending' : `count ${myTasks}`}</p>
}

test('My tasks has no count while its query is still loading', async () => {
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  renderWithWorkspace(<Probe />)
  expect(await screen.findByText('pending')).toBeTruthy()
})

test('two project tiles with different ids get different colours', () => {
  expect(tileColor('portal')).not.toBe(tileColor('billing'))
  expect(tileColor('portal')).toBe(tileColor('portal'))
})

test('pinned tiles that share a colour get different ones by position', () => {
  const same = pinColors([{ id: 'a', color: '#5e6ad2' }, { id: 'b', color: '#5e6ad2' }, { id: 'c', color: '#5e6ad2' }])
  expect(new Set(same).size).toBe(3)
  expect(pinColors([{ id: 'a', color: '#111' }, { id: 'b', color: '#222' }])).toEqual(['#111', '#222'])
})
