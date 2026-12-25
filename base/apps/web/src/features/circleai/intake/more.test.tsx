import { afterEach, beforeEach, expect, test } from 'bun:test';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { renderWithWorkspace } from '@/test/renderWithWorkspace';
import { GuestIntakePage } from '../guest/GuestIntakePage';
import { emptyDraft, type Form } from './api';
import { IntakeBuilder } from './IntakeBuilder';
import { PublicFormPage } from './PublicFormPage';
import { PublicStatusPage } from './PublicStatusPage';
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { TicketsTab } from './TicketsTab';

const originalFetch = globalThis.fetch;
// a wide window: the first ticket opens beside the list (below 1100 px it waits for a tap)
const originalMedia = window.matchMedia
beforeEach(() => {
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  window.matchMedia = originalMedia
  cleanup();
  globalThis.fetch = originalFetch;
});

type Call = { url: string; method: string; body: unknown; headers: Record<string, string> };
const serve = (answer: (call: Call) => unknown) => {
  const calls: Call[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const raw = init?.body;
    const call = { url, method: init?.method ?? 'GET', body: typeof raw === 'string' ? JSON.parse(raw) : raw, headers: (init?.headers ?? {}) as Record<string, string> };
    calls.push(call);
    const found = (await answer(call)) as { status?: number; json: unknown };
    return Response.json(found.json, { status: found.status ?? 200 });
  }) as unknown as typeof fetch;
  return calls;
};

const open = (path: string, element: React.ReactNode, route: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={element} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

const FILE = { id: 'shot', label: 'Screenshot', type: 'file', required: false, options: [] };
const formJson = { title: 'Report a bug', intro: '', closed: false, fields: [FILE] };

test('a file chosen on the public form is uploaded with its name and the ticket names it by id', async () => {
  const calls = serve((call) => {
    if (call.url.endsWith('/files')) return { json: { id: 'f1', name: 'shot.png', size: 9 } };
    if (call.url.endsWith('/challenge')) return { json: { algorithm: 'SHA-256', challenge: '0', salt: 's', maxnumber: 0, signature: 'x' } };
    if (call.method === 'POST') return { json: { code: 'REQ-1' } };
    return { json: formJson };
  });
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  const input = (await screen.findByLabelText('Screenshot')) as HTMLInputElement;
  fireEvent.change(input, { target: { files: [new File(['x'], 'my shot.png', { type: 'image/png' })] } });
  await screen.findByText('shot.png');
  const upload = calls.find((call) => call.url === '/ai/public/intake/abc/files')!;
  expect(upload.method).toBe('POST');
  expect(upload.headers['X-File-Name']).toBe('my%20shot.png');
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  expect(screen.queryByText('shot.png')).toBeNull();
});

test('a file with a type that is not allowed never leaves the browser', async () => {
  const calls = serve(() => ({ json: formJson }));
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  const input = (await screen.findByLabelText('Screenshot')) as HTMLInputElement;
  fireEvent.change(input, { target: { files: [new File(['x'], 'run.exe')] } });
  await screen.findByText('This file type is not allowed.');
  expect(calls.some((call) => call.url.endsWith('/files'))).toBe(false);
});

test('a guest fills the form of the shared project and gets the code', async () => {
  const calls = serve((call) => (call.method === 'POST' ? { json: { id: 't', code: 'REQ-7' } } : { json: { ...formJson, closed_at: null, fields: [] } }));
  open('/guest/tok/intake/f1', <GuestIntakePage />, '/guest/:token/intake/:formId');
  fireEvent.change(await screen.findByLabelText(/Title/), { target: { value: 'It breaks' } });
  fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Always' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  await screen.findByText(/Your ticket is REQ-7/);
  expect(calls.find((call) => call.method === 'POST')!.url).toBe('/ai/guest/tok/intake/f1');
});

test('only a confirmed Delete removes the form', () => {
  const removed: number[] = [];
  const form = { ...emptyDraft('bug'), id: 'f1', title: 'Bug report', month: 0, link: '/x', closed_at: null, public_link: null } as unknown as Form;
  const props = { projectName: 'Portal', milestones: [], channels: [], busy: false, onSave: () => undefined, onDelete: () => removed.push(1) };
  renderWithWorkspace(<IntakeBuilder {...props} isOwner={false} form={form} />);
  expect(screen.queryByRole('button', { name: 'Delete form' })).toBeNull();
  cleanup();
  renderWithWorkspace(<IntakeBuilder {...props} isOwner form={form} />);
  fireEvent.click(screen.getByRole('button', { name: 'Delete form' }));
  expect(removed).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('alertdialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Delete form' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete for good' }));
  expect(removed).toEqual([1]);
});

test('managers get the CSV link and the files of a ticket as downloads', async () => {
  const ticket = { id: 'a', code: 'REQ-1', title: 'Crash', severity: 'High', status: 'new', kind: 'bug', form: 'Bug', from: 'Maya', guest: false, project_id: 'p1', milestone_id: null, task_id: null, reply: null, created_at: '2026-12-17T09:00:00Z' };
  serve((call) => {
    if (call.url.endsWith('/intake/tickets')) return { json: { waiting: [ticket], decided: [], can_decide: true } };
    return { json: { ...ticket, description: 'x', answers: [], duplicate_of: null, duplicate_of_id: null, files: [{ id: 'f1', name: 'shot.png', size: 2048 }] } };
  });
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>);
  const csv = await screen.findByRole('link', { name: 'Export CSV' });
  expect(csv.className).toContain('border');
  expect(csv.className).not.toContain('underline');
  expect(csv.getAttribute('href')).toEndWith('/intake/export');
  const file = await screen.findByRole('link', { name: 'shot.png' });
  expect(file.getAttribute('href')).toEndWith('/intake/tickets/a/files/f1');
});

test('a merged ticket tells the sender how the other one stands', async () => {
  serve(() => ({
    json: { code: 'REQ-2', title: 'T', form: 'F', sent_at: '2026-12-17T09:00:00Z', verified_at: '2026-12-17T10:00:00Z', status: 'duplicate', decided_at: null, can_note: false, replies: [], twin: { code: 'REQ-1', status: 'accepted' } },
  }));
  open('/intake/status/tok', <PublicStatusPage />, '/intake/status/:token');
  await waitFor(() => expect(screen.getByText('Same as REQ-1, now: Accepted, in progress.')).toBeTruthy());
});
