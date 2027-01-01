import { afterEach, expect, test } from 'bun:test';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { GuestIntakePage } from './GuestIntakePage';

const originalFetch = globalThis.fetch;
afterEach(() => {
  cleanup();
  globalThis.fetch = originalFetch;
});

test('a wrong guest form link shows the same plain page with a way home as the public form', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'gone' }, { status: 404 })) as unknown as typeof fetch;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/guest/bad/intake/bad']}>
        <Routes>
          <Route path="/guest/:token/intake/:formId" element={<GuestIntakePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByText('This form does not exist');
  expect(screen.getByRole('link', { name: 'Go to the CircleAI home page' }).getAttribute('href')).toBe('/');
});

test('a closed guest form keeps the way home', async () => {
  globalThis.fetch = (async () => Response.json({ title: 'Bugs', fields: [], closed_at: '2026-12-01T00:00:00Z' })) as unknown as typeof fetch;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/guest/tok/intake/f1']}>
        <Routes>
          <Route path="/guest/:token/intake/:formId" element={<GuestIntakePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByText('This form is closed');
  expect(screen.getByRole('link', { name: 'Go to the CircleAI home page' }).getAttribute('href')).toBe('/');
});
