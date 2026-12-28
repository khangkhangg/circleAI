import { expect, test } from 'bun:test'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SpeakerField, UploadArea } from './more'
import { ProgressBar, StatusBadge } from './labels'
import { ClockIcon } from '../shell/icons'
import { RecordingBar, Skeleton } from './states'

test('a full progress bar is green and a badge has its word', () => {
  const view = render(<><ProgressBar done={16} total={16} /><StatusBadge kind="at-risk" /></>)
  expect(view.container.querySelector('rect')?.getAttribute('class')).toBe('fill-ok')
  expect(screen.getByText('At risk')).toBeTruthy()
})

test('a slow skeleton offers Try again', async () => {
  render(<Skeleton onRetry={() => {}} after={10} />)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy())
})

test('a paused recording bar offers Resume and Stop', () => {
  render(<RecordingBar state="paused" time="12:04" />)
  expect(screen.getByRole('button', { name: 'Resume' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Stop and save' })).toBeTruthy()
})

test('a voice is named in 1 tap and This is me shows only when offered', () => {
  const picked: string[] = []
  render(<SpeakerField label="Speaker 2" state={{ kind: 'open', people: ['Daniel Reyes'] }} onPick={(name) => picked.push(name)} />)
  fireEvent.click(screen.getByRole('button', { name: 'Daniel' }))
  expect(picked).toEqual(['Daniel Reyes'])
  expect(screen.queryByRole('button', { name: 'This is me' })).toBeNull()
})

test('the upload area hands over a dropped file', () => {
  const files: string[] = []
  const view = render(<UploadArea onFile={(file) => files.push(file.name)} />)
  fireEvent.drop(view.container.querySelector('label')!, { dataTransfer: { files: [new File(['a'], 'sync.m4a')] } })
  expect(files).toEqual(['sync.m4a'])
})

test('a Display row with options opens a menu and picks that value, not the next one', async () => {
  const { DisplayPanel } = await import('./work')
  const picked: string[] = []
  render(<DisplayPanel rows={[{ label: 'Completed tasks', value: 'Past week', options: [['all', 'All'], ['none', 'None']], onPick: (id) => picked.push(id) }]} emptyGroups={false} properties={[]} />)
  fireEvent.click(screen.getByLabelText('Completed tasks'))
  fireEvent.click(await screen.findByText('None'))
  expect(picked).toEqual(['none'])
})

test('the Proposed badge shows a clock, not the quote mark that the quote chip uses', () => {
  const badge = render(<StatusBadge kind="proposed" />).container.querySelector('svg')!
  const clock = render(<ClockIcon />).container.querySelector('svg')!
  expect(badge.innerHTML).toBe(clock.innerHTML)
})

