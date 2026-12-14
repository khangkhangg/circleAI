import { expect, test } from 'bun:test'
import { addresses } from './InviteDialog'

test('addresses are read one per line, once each', () => {
  expect(addresses(' maya@x.example \n\nben@x.example, maya@x.example;\nnot-an-address')).toEqual(['maya@x.example', 'ben@x.example', 'not-an-address'])
})
