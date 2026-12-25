import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { DateField, Field } from './ItemPage'

afterEach(cleanup)

function rows(): void {
  render(
    <div>
      <Field label="Feature" value="" options={[['', 'No feature'], ['f1', 'Billing', <i key="i" />]]} onPick={() => {}} />
      <DateField label="Due" inline value="2027-01-01" note="by Friday" onPick={() => {}} />
    </div>,
  )
}

test('every row has the same label column, row height and touch height', () => {
  rows()
  const labels = [...document.querySelectorAll('span.text-muted-foreground')].filter((el) => el.className.includes('--panel-label'))
  expect(labels.length).toBe(2)
  for (const el of labels) expect(el.className).toContain('w-(--panel-label)')
  for (const row of document.querySelectorAll('[data-prop-row], div.min-h-9')) expect(row.className).toContain('max-sm:min-h-11')
})

test('values are borderless with a hover fill, a focus outline and a quiet caret', () => {
  rows()
  for (const name of ['Feature', 'Due']) {
    const cls = screen.getByRole('button', { name }).className
    expect(cls).toContain('border-transparent')
    expect(cls).toContain('hover:bg-hover')
    expect(cls).toContain('focus-visible:outline-2')
    expect(cls).toContain('max-sm:h-11')
  }
})

test('the weekday note sits on the value line, inside the trigger', () => {
  rows()
  expect(screen.getByRole('button', { name: 'Due' }).textContent).toContain('by Friday')
})

test('Enter opens the feature picker, Escape closes it', async () => {
  rows()
  screen.getByRole('button', { name: 'Feature' }).focus()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByText('Billing')).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByPlaceholderText('Search')).toBeNull()
})

test('a value that is not among the options shows blank, not the first option', () => {
  render(<Field label="Milestone" value="archived" options={[['m1', 'Design']]} onPick={() => {}} />)
  expect(screen.getByRole('button', { name: 'Milestone' }).textContent).not.toContain('Design')
})

test('picking the value it already has sends nothing', async () => {
  const picked: string[] = []
  render(<Field label="Milestone" value="m1" options={[['m1', 'Design'], ['m2', 'Build']]} onPick={(id) => picked.push(id)} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Milestone' }))
  await userEvent.setup().click(screen.getAllByText('Design').at(-1) as HTMLElement)
  expect(picked).toEqual([])
  await userEvent.setup().click(screen.getByRole('button', { name: 'Milestone' }))
  await userEvent.setup().click(await screen.findByText('Build'))
  expect(picked).toEqual(['m2'])
})
