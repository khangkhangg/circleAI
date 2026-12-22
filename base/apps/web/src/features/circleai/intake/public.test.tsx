import { afterEach, expect, test } from 'bun:test';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { solve } from './altcha';
import { PublicFormPage } from './PublicFormPage';
import { PublicStatusPage } from './PublicStatusPage';

const originalFetch = globalThis.fetch;
afterEach(() => {
  cleanup();
  globalThis.fetch = originalFetch;
});

const sha = async (text: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), (b) => b.toString(16).padStart(2, '0')).join('');

const challenge = async () => ({ algorithm: 'SHA-256', challenge: await sha('salt42'), salt: 'salt', maxnumber: 100, signature: 'sig' });

const serve = (answer: (url: string, method: string, body: unknown) => unknown, calls: { url: string; body: unknown }[] = []) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, body });
    const found = (await answer(url, init?.method ?? 'GET', body)) as { status?: number; json: unknown };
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

test('the browser finds the number behind the challenge', async () => {
  const payload = JSON.parse(atob(await solve(await challenge())));
  expect(payload.number).toBe(42);
});

test('a visitor fills the public form, waits for the captcha and gets a code', async () => {
  const calls = serve(async (url, method) => {
    if (url.endsWith('/challenge')) return { json: await challenge() };
    if (method === 'POST') return { json: { code: 'REQ-41' } };
    return { json: { title: 'Report a bug', intro: '', closed: false, fields: [{ id: 'severity', label: 'Severity', type: 'dropdown', required: false, options: ['Low', 'High'] }] } };
  });
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  const send = await screen.findByRole('button', { name: 'Send report' });
  await waitFor(() => expect(screen.getByText('Verified, you are not a robot')).toBeTruthy());
  fireEvent.change(screen.getByLabelText(/Your email/), { target: { value: 'maya@example.com' } });
  fireEvent.change(screen.getByLabelText(/Title/), { target: { value: 'It breaks' } });
  fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Nothing happens' } });
  fireEvent.submit(send.closest('form')!);
  await screen.findByText(/Report REQ-41 is received/);
  const posted = calls.find((call) => call.body)!;
  expect(posted.url).toBe('/ai/public/intake/abc');
  expect(posted.body).toMatchObject({ title: 'It breaks', email: 'maya@example.com', website: '' });
  expect(typeof (posted.body as { altcha: string }).altcha).toBe('string');
});

test('a closed or unknown link shows a plain page', async () => {
  serve(() => ({ json: { title: 'Bug', intro: '', closed: true, fields: [] } }));
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  await screen.findByText('This form is closed');
  cleanup();
  serve(() => ({ status: 404, json: { error: 'This form does not exist' } }));
  open('/f/zzz', <PublicFormPage />, '/f/:slug');
  await screen.findByText('This form does not exist');
});

test('the status page confirms the email, shows team replies and takes a note', async () => {
  let verified: string | null = null;
  const calls = serve((url) => {
    if (url.endsWith('/confirm')) verified = '2026-12-17T10:00:00Z';
    return {
      json: {
        code: 'REQ-41', title: 'It breaks', form: 'Report a bug', sent_at: '2026-12-17T09:00:00Z', verified_at: verified,
        status: 'accepted', decided_at: '2026-12-17T11:00:00Z', can_note: !!verified,
        replies: [{ author: 'Hana', body: 'A developer is on it.', at: '2026-12-17T11:00:00Z', mine: false }],
      },
    };
  });
  open('/intake/status/tok', <PublicStatusPage />, '/intake/status/:token');
  await screen.findByText('A developer is on it.');
  expect(screen.queryByLabelText('Add a note')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm my email' }));
  const box = await screen.findByLabelText('Add a note');
  fireEvent.change(box, { target: { value: 'Also on Safari' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send note' }));
  await waitFor(() => expect(calls.some((call) => call.url.endsWith('/note'))).toBe(true));
  expect(calls.find((call) => call.url.endsWith('/note'))!.body).toEqual({ body: 'Also on Safari' });
});

const formJson = { title: 'Report a bug', intro: '', closed: false, fields: [] };

test('missing answers show our own message by the field, and nothing is sent', async () => {
  const calls = serve(async (url) => ({ json: url.endsWith('/challenge') ? await challenge() : formJson }));
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  const send = await screen.findByRole('button', { name: 'Send report' });
  await waitFor(() => expect(screen.getByText('Verified, you are not a robot')).toBeTruthy());
  fireEvent.submit(send.closest('form')!);
  expect(screen.getAllByRole('alert').map((node) => node.textContent)).toEqual(['Fill this in', 'Fill this in', 'Fill this in']);
  expect(send.closest('form')!.noValidate).toBe(true);
  expect(calls.some((call) => call.body)).toBe(false);
});

test('each public page has its own tab title', async () => {
  serve(async (url) => ({ json: url.endsWith('/challenge') ? await challenge() : formJson }));
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  await waitFor(() => expect(document.title).toBe('Report a bug - CircleAI'));
  cleanup();
  serve(() => ({ json: { code: 'REQ-41', title: 'T', form: 'F', sent_at: '2026-12-17T09:00:00Z', verified_at: null, status: 'new', decided_at: null, can_note: false, replies: [] } }));
  open('/intake/status/tok', <PublicStatusPage />, '/intake/status/:token');
  await waitFor(() => expect(document.title).toBe('REQ-41 - CircleAI'));
});

test('the note box has a label and an empty Send says so', async () => {
  const calls = serve(() => ({ json: { code: 'REQ-41', title: 'T', form: 'F', sent_at: '2026-12-17T09:00:00Z', verified_at: '2026-12-17T10:00:00Z', status: 'new', decided_at: null, can_note: true, replies: [] } }));
  open('/intake/status/tok', <PublicStatusPage />, '/intake/status/:token');
  await screen.findByLabelText('Add a note');
  fireEvent.click(screen.getByRole('button', { name: 'Send note' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Write a note first');
  expect(calls.some((call) => call.url.endsWith('/note'))).toBe(false);
});

test('closed and wrong links share one page with a way out, and the thank-you lines up with the form', async () => {
  serve(() => ({ json: { ...formJson, closed: true } }));
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  const link = await screen.findByRole('link', { name: 'Go to the CircleAI home page' });
  expect(link.getAttribute('href')).toBe('/');
  cleanup();
  serve(() => ({ status: 404, json: { error: 'x' } }));
  open('/intake/status/zzz', <PublicStatusPage />, '/intake/status/:token');
  await screen.findByRole('link', { name: 'Go to the CircleAI home page' });
  cleanup();
  serve(async (url, method) => (url.endsWith('/challenge') ? { json: await challenge() } : method === 'POST' ? { json: { code: 'REQ-41' } } : { json: formJson }));
  open('/f/abc', <PublicFormPage />, '/f/:slug');
  await waitFor(() => expect(screen.getByText('Verified, you are not a robot')).toBeTruthy());
  fireEvent.change(screen.getByLabelText(/Your email/), { target: { value: 'maya@example.com' } });
  fireEvent.change(screen.getByLabelText(/Title/), { target: { value: 'It breaks' } });
  fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Nothing happens' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Send report' }).closest('form')!);
  const thanks = await screen.findByText('Thank you');
  expect(thanks.closest('main')!.className).toContain('max-w-xl');
  expect(thanks.closest('main')!.className).not.toContain('items-center');
  expect(screen.getByTestId('done-icon')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Go to the CircleAI home page' }).getAttribute('href')).toBe('/');
});
