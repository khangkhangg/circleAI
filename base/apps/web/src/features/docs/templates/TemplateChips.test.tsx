import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { TemplateChips, TemplatePicker } from './TemplatePicker'

afterEach(cleanup)

test('a chip picks its template', () => {
  const onPick = mock()
  render(<TemplateChips onPick={onPick} />)
  fireEvent.click(screen.getByRole('button', { name: /PRD/ }))
  expect(onPick.mock.calls[0][0].id).toBe('prd')
})

test('More templates opens a searchable list and Enter picks the match', async () => {
  const onPick = mock()
  render(<TemplateChips onPick={onPick} />)
  fireEvent.click(screen.getByRole('button', { name: 'More templates' }))
  const search = await screen.findByPlaceholderText('Search templates')
  fireEvent.change(search, { target: { value: 'retro' } })
  fireEvent.keyDown(search, { key: 'Enter' })
  expect(onPick.mock.calls[0][0].id).toBe('retro')
})

test('a long description cannot squeeze the template name into one letter per line', async () => {
  render(<TemplateChips onPick={mock()} />)
  fireEvent.click(screen.getByRole('button', { name: 'More templates' }))
  const name = (await screen.findAllByText('PRD')).find((node) => node.title === 'PRD')!
  const hint = name.nextElementSibling as HTMLElement
  expect(hint.className).toContain('line-clamp-2')
  expect(hint.className).toContain('max-w-1/2')
  expect(name.className).toContain('min-w-0')
})

test('More templates inside an existing page does not offer the Test matrix, which would insert nothing', async () => {
  render(<TemplateChips onPick={mock()} />)
  fireEvent.click(screen.getByRole('button', { name: 'More templates' }))
  const search = await screen.findByPlaceholderText('Search templates')
  fireEvent.change(search, { target: { value: 'matrix' } })
  expect(screen.queryByText('Test matrix')).toBeNull()
})

test('with onCreate the Test matrix is offered as a new database page, not an in-place fill', async () => {
  const onPick = mock()
  const onCreate = mock()
  render(<TemplateChips onPick={onPick} onCreate={onCreate} />)
  fireEvent.click(screen.getByRole('button', { name: 'More templates' }))
  const search = await screen.findByPlaceholderText('Search templates')
  fireEvent.change(search, { target: { value: 'matrix' } })
  expect(screen.getByText("Test cases with a Result column. A requirement counts as covered when a row's Feature matches its title.")).toBeTruthy()
  fireEvent.keyDown(search, { key: 'Enter' })
  expect(onCreate.mock.calls[0][0].id).toBe('test-matrix')
  expect(onPick).not.toHaveBeenCalled()
})

test('the sidebar picker (not in place) finds Test matrix and Test plan', async () => {
  render(<TemplatePicker onPick={mock()} trigger={<button type="button">New</button>} />)
  fireEvent.click(screen.getByRole('button', { name: 'New' }))
  const search = await screen.findByPlaceholderText('Search templates')
  fireEvent.change(search, { target: { value: 'matrix' } })
  expect(screen.getByText("Test cases with a Result column. A requirement counts as covered when a row's Feature matches its title.")).toBeTruthy()
  fireEvent.change(search, { target: { value: 'test plan' } })
  expect(screen.queryByText("Test cases with a Result column. A requirement counts as covered when a row's Feature matches its title.")).toBeNull()
  expect(screen.getAllByRole('option').length).toBeGreaterThan(0)
})

test('the empty page offers at most 5 chips plus More templates, and the list is a named dialog', async () => {
  render(<TemplateChips onPick={mock()} />)
  const group = screen.getByRole('group', { name: 'Start with a template' })
  const chips = within(group).getAllByRole('button').filter((button) => button.textContent !== 'More templates')
  expect(chips.length).toBeLessThanOrEqual(5)
  fireEvent.click(screen.getByRole('button', { name: 'More templates' }))
  expect((await screen.findByRole('dialog', { name: 'Templates' })).getAttribute('aria-label')).toBe('Templates')
})
