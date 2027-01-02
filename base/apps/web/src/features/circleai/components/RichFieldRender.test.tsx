import { beforeAll, expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import { RichField } from './RichField'

beforeAll(() => {
  const meta = document.createElement('meta')
  meta.name = 'viewport'
  meta.content = 'width=device-width, initial-scale=1, interactive-widget=resizes-content'
  document.head.append(meta)
})

const MD = '# Goal\n\nShip **bold** and `code`\n\n- one\n- two\n\n1. first\n2. second\n\n- [ ] todo\n\n| a | b |\n| --- | --- |\n| 1 | 2 |'

async function mount(id: string, value: string) {
  const view = render(<RichField id={id} value={value} blocks={null} label="Description" onChange={() => {}} />)
  await view.findByText('Goal', {}, { timeout: 10000 })
  return view
}

test('markdown description renders every format, each time it is opened', async () => {
  for (const id of ['a', 'b']) {
    const { container, unmount } = await mount(id, MD)
    const q = (s: string) => container.querySelectorAll(s).length
    expect(q('[data-content-type="heading"]')).toBe(1)
    expect(q('strong, [data-style-type="bold"], b')).toBeGreaterThan(0)
    expect(q('[data-content-type="bulletListItem"]')).toBe(2)
    expect(q('[data-content-type="numberedListItem"]')).toBe(2)
    expect(q('[data-content-type="checkListItem"]')).toBe(1)
    expect(q('table')).toBe(1)
    unmount()
  }
}, 30000)
