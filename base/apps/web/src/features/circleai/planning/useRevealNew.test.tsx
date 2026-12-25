import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useRevealNew } from './useRevealNew'

afterEach(cleanup)

function Rows({ ids }: { ids: string[] }) {
  const reveal = useRevealNew()
  return (
    <>
      <button type="button" onClick={() => reveal('new')}>Add</button>
      {ids.map((id) => <section key={id} data-objective={id}><button type="button" data-add-kr>{`Add to ${id}`}</button></section>)}
    </>
  )
}

test('the new objective row is scrolled into view and its Add key result button is focused', async () => {
  let scrolled = ''
  Element.prototype.scrollIntoView = function (this: Element) { scrolled = this.getAttribute('data-objective') ?? '' }
  render(<Rows ids={['old', 'new']} />)
  fireEvent.click(screen.getByRole('button', { name: 'Add' }))
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Add to new' })))
  expect(scrolled).toBe('new')
})
