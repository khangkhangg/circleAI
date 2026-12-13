import { expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Labels, StatesBoard } from './Labels'
import { Inputs } from './Components'
import { Lists } from './Lists'
import { CreateBoard, MemoryBoard, OkrBoard, ProofBoard, WorkBoard } from './More'
import { Overlays } from './Overlays'

test('every component board renders inside the app router', () => {
  for (const Page of [Labels, StatesBoard, Lists, Overlays, Inputs, WorkBoard, ProofBoard, CreateBoard, MemoryBoard, OkrBoard]) {
    const view = render(<MemoryRouter><Page /></MemoryRouter>)
    expect(view.container.querySelector('h1')).toBeTruthy()
    view.unmount()
  }
})
