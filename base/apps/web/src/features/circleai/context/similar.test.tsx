import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SimilarHint, similarEntry } from './similar'

afterEach(cleanup)

const rule = (text: string) => ({ text })

test('equal text matches whatever the case and spacing', () => {
  expect(similarEntry([rule('Ship on Fridays')], '  ship ON fridays ')).toBeTruthy()
  expect(similarEntry([rule('Ship on Fridays')], 'Ship on Mondays')).toBeUndefined()
})

test('90 percent of the same words matches in a text of 4 words or more', () => {
  const long = 'we never ship code on a friday afternoon because nobody is around to fix it on the weekend ok'
  expect(similarEntry([rule(long)], `${long} now`)).toBeTruthy()
  expect(similarEntry([rule(long)], 'we never ship code on a friday afternoon')).toBeUndefined()
})

test('the hint names the entry and opens it, and says nothing when there is no match', () => {
  const opened: string[] = []
  const entries = [{ id: 'e1', versions: [{ text: '**Ship on Fridays**' }] }]
  const view = render(<SimilarHint entries={entries} text="ship on fridays" onOpen={(id) => opened.push(id)} />)
  expect(screen.getByRole('status').textContent).toContain('Looks like an existing rule: Ship on Fridays.')
  fireEvent.click(screen.getByRole('button', { name: 'Open it' }))
  expect(opened).toEqual(['e1'])
  view.rerender(<SimilarHint entries={entries} text="something else" onOpen={() => {}} />)
  expect(screen.queryByRole('status')).toBeNull()
})
