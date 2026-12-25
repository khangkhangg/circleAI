import { afterEach, beforeEach, expect, test } from 'bun:test';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { renderWithWorkspace } from '@/test/renderWithWorkspace';
import { PRESETS, emptyDraft, type Draft, type Form, type Ticket } from './api';
import { answersOf } from './answers';
import { IntakeBuilder } from './IntakeBuilder';
import { IntakeFormPage } from './IntakeFormPage';
import userEvent from '@testing-library/user-event'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { TicketsTab } from './TicketsTab';

const originalFetch = globalThis.fetch;
// a wide window: the first ticket opens beside the list (below 1100 px it waits for a tap)
const originalMedia = window.matchMedia;
beforeEach(() => {
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  window.matchMedia = originalMedia;
  cleanup();
  globalThis.fetch = originalFetch;
});

const sent: { url: string; method: string; body: unknown }[] = [];
const serve = (routes: Record<string, unknown>, status = 200) => {
  sent.length = 0;
  globalThis.fetch = (async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.url;
    sent.push({ url, method: init?.method ?? 'GET', body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const found = Object.keys(routes).find((path) => url.endsWith(path));
    return Response.json(found ? routes[found] : { items: [] }, { status: found ? status : 200 });
  }) as unknown as typeof fetch;
};

const ticket = (id: string, code: string, extra: Partial<Ticket> = {}): Ticket => ({
  id, code, title: `Title ${code}`, severity: 'High', status: 'new', kind: 'bug', form: 'Bug report', from: 'Maya', guest: false,
  email: 'maya@example.com', project_id: 'p1', milestone_id: null, task_id: null, reply: null, created_at: '2026-12-17T09:00:00Z', ...extra,
});

test('a bug form starts with steps and a required severity, and the answers keep their types', () => {
  const fields = PRESETS.bug();
  expect(fields.map((field) => field.id)).toEqual(['steps', 'severity']);
  expect(fields[1].required).toBe(true);
  const numbered = [{ id: 'n', label: 'N', type: 'number' as const, required: false, options: [] }, ...fields];
  expect(answersOf(numbered, { n: '3', steps: '', severity: 'High' })).toEqual({ n: 3, severity: 'High' });
});

test('the builder saves what the owner typed, and only the owner can show the email in chat', async () => {
  const saved: Draft[] = [];
  const channels = [{ id: 'c1', name: 'portal', private: false }, { id: 'c2', name: 'leads', private: true }];
  const props = { projectName: 'Portal', milestones: [{ id: 'm1', name: 'Beta' }], channels, busy: false, onSave: (draft: Draft) => saved.push(draft) };
  renderWithWorkspace(<IntakeBuilder {...props} isOwner={false} />);
  expect(screen.queryByText('Show the sender email in chat')).toBeNull();
  fireEvent.change(screen.getByLabelText('Form name'), { target: { value: 'Bug report' } });
  fireEvent.change(screen.getByLabelText('Post new tickets to'), { target: { value: 'c1' } });
  fireEvent.change(screen.getByLabelText('Milestone'), { target: { value: 'm1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add field' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save form' }));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ title: 'Bug report', post_to: 'c1', milestone_id: 'm1', access: 'guests', show_email: false });
  expect(saved[0].fields).toHaveLength(3);
  cleanup();
  renderWithWorkspace(<IntakeBuilder {...props} isOwner />);
  fireEvent.change(screen.getByLabelText('Post new tickets to'), { target: { value: 'c2' } });
  expect(screen.getByText('Show the sender email in chat')).toBeTruthy();
  expect(emptyDraft('question').fields).toEqual([]);
});

test('a member fills the form and gets the ticket code', async () => {
  const form = { id: 'f1', project_id: 'p1', title: 'Bug report', intro: 'Tell us.', closed_at: null, fields: PRESETS.bug() };
  serve({ '/intake/f1': form, '/intake/f1/tickets': { id: 't1', code: 'REQ-7' } });
  renderWithWorkspace(
    <Routes><Route path="/projects/:projectId/intake/:formId" element={<IntakeFormPage />} /></Routes>,
    { path: '/projects/p1/intake/f1' },
  );
  fireEvent.change(await screen.findByLabelText(/Title/), { target: { value: 'Cannot save' } });
  fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Nothing happens' } });
  fireEvent.change(screen.getByLabelText(/Severity/), { target: { value: 'Blocker' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByText(/REQ-7/)).toBeTruthy();
  expect(sent.at(-1)?.body).toEqual({ title: 'Cannot save', description: 'Nothing happens', answers: { severity: 'Blocker' }, files: [] });
});

test('a closed form takes nothing', async () => {
  serve({ '/intake/f1': { id: 'f1', title: 'Bug', intro: '', closed_at: '2026-12-01T00:00:00Z', fields: [] } });
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/intake/:formId" element={<IntakeFormPage />} /></Routes>, { path: '/projects/p1/intake/f1' });
  expect(await screen.findByText('This form is closed')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Send' })).toBeNull();
});

test('the owner accepts with key 1 and rejects only with a reply', async () => {
  const detail = { ...ticket('a', 'REQ-1'), description: 'It spins.', answers: [{ label: 'Steps', value: 'Click' }], duplicate_of: null };
  serve({
    '/intake/tickets': { waiting: [ticket('a', 'REQ-1'), ticket('b', 'REQ-2')], decided: [], can_decide: true },
    '/intake/tickets/a': detail,
    '/intake/tickets/a/accept': { task_id: 't9' },
    '/intake/tickets/a/reject': { ok: true },
  });
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>);
  fireEvent.click(await screen.findByText('Title REQ-1'));
  expect(await screen.findByText('maya@example.com')).toBeTruthy();
  const reject = screen.getByRole('button', { name: 'Reject with reply' }) as HTMLButtonElement;
  expect(reject.disabled).toBe(true);
  fireEvent.change(screen.getByLabelText(/Reply to Maya/), { target: { value: 'Not planned' } });
  expect(reject.disabled).toBe(false);
  await userEvent.keyboard('1');
  await waitFor(() => expect(sent.some((call) => call.url.endsWith('/intake/tickets/a/accept') && call.method === 'POST')).toBe(true));
});

test('a member sees their own ticket and no buttons to decide', async () => {
  serve({
    '/intake/tickets': { waiting: [], decided: [ticket('a', 'REQ-1', { status: 'rejected', email: undefined, reply: 'Not planned' })], can_decide: false },
    '/intake/tickets/a': { ...ticket('a', 'REQ-1', { status: 'rejected', email: undefined, reply: 'Not planned' }), description: 'x', answers: [], duplicate_of: null },
  });
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>, { role: 'member' });
  fireEvent.click(await screen.findByText('Title REQ-1'));
  expect(await screen.findByText(/Not planned/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Accept as task' })).toBeNull();
});

test('with no tickets the tab says so', async () => {
  serve({ '/intake/tickets': { waiting: [], decided: [], can_decide: true } });
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>);
  expect(await screen.findByText('No tickets yet')).toBeTruthy();
});

test('each project header counts its own new tickets, the first ticket is open, and J moves on', async () => {
  const a = ticket('a', 'REQ-1'), b = ticket('b', 'REQ-2'), c = ticket('c', 'REQ-3', { project_id: 'p2' });
  const old = ticket('d', 'REQ-4', { status: 'rejected' });
  serve({
    '/intake/tickets': { waiting: [a, b, c], decided: [old], can_decide: true },
    '/intake/tickets/a': { ...a, description: 'x', answers: [], duplicate_of: null, duplicate_of_id: null },
    '/intake/tickets/d': { ...old, description: 'z', answers: [], duplicate_of: null, duplicate_of_id: null },
    '/intake/tickets/b': { ...b, description: 'y', answers: [], duplicate_of: 'REQ-4', duplicate_of_id: 'd' },
  });
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>);
  expect(await screen.findByText('2 new')).toBeTruthy();
  expect(screen.getByText('1 new')).toBeTruthy();
  const first = document.getElementById('ticket-a')!;
  await waitFor(() => expect(first.getAttribute('aria-current')).toBe('true'));
  // the picker offers the same project only, decided tickets too, and not the ticket itself
  fireEvent.click(await screen.findByRole('button', { name: 'Duplicate of...' }));
  expect((await screen.findAllByRole('option')).map((option) => option.textContent)).toEqual(['REQ-2 Title REQ-2', 'REQ-4 Title REQ-4']);
  await userEvent.keyboard('{Escape}');
  await userEvent.keyboard('j');
  await waitFor(() => expect(document.getElementById('ticket-b')!.getAttribute('aria-current')).toBe('true'));
  fireEvent.click(await screen.findByRole('button', { name: 'Duplicate of REQ-4' }));
  await waitFor(() => expect(document.getElementById('ticket-d')!.getAttribute('aria-current')).toBe('true'));
});

test('the builder column can shrink and a field row wraps instead of crushing its label', () => {
  const { container } = renderWithWorkspace(<IntakeBuilder projectName="Portal" milestones={[]} channels={[]} isOwner busy={false} onSave={() => undefined} />);
  // not browser-checked: a grid column and a fieldset grow to their content unless they may shrink
  expect(container.firstElementChild!.className).toContain('xl:flex-row');
  for (const fieldset of container.querySelectorAll('fieldset')) expect(fieldset.className).toContain('min-w-0');
  const label = screen.getAllByLabelText('Field label')[0];
  expect(label.parentElement!.className).toContain('flex-wrap');
  expect(label.parentElement!.className).not.toContain('flex-nowrap');
  expect(label.className).toContain('min-w-32');
  expect(label.className).toContain('min-h-10');
  expect(screen.getAllByLabelText('Field type')[0].className).toContain('w-28');
  expect(screen.getAllByRole('button', { name: /Remove field/ })[0].className).toContain('size-6');
});

test('the public link is off by default, only the owner sees the switch, and its link can be renewed', () => {
  const saved: Draft[] = [];
  const props = { projectName: 'Portal', milestones: [], channels: [], busy: false, onSave: (draft: Draft) => saved.push(draft) };
  expect(emptyDraft('bug').public).toBe(false);
  renderWithWorkspace(<IntakeBuilder {...props} isOwner={false} />);
  expect(screen.queryByText('Anyone with the link can send a ticket')).toBeNull();
  cleanup();
  const form = { ...emptyDraft('bug'), id: 'f1', title: 'Bug report', month: 0, link: '/x', closed_at: null, public: true, public_link: '/f/abc' } as unknown as Form;
  renderWithWorkspace(<IntakeBuilder {...props} isOwner form={form} />);
  expect(screen.getByText('/f/abc')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'New link' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save form' }));
  expect(saved[0]).toMatchObject({ public: true, regenerate_link: true });
});

test('a reply typed next to Accept as task goes to the service', async () => {
  const ticket_a = ticket('a', 'REQ-1');
  serve({
    '/intake/tickets': { waiting: [ticket_a], decided: [], can_decide: true },
    '/intake/tickets/a': { ...ticket_a, description: 'It spins.', answers: [], duplicate_of: null },
    '/intake/tickets/a/accept': { task_id: 't9' },
  });
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>);
  fireEvent.click(await screen.findByText('Title REQ-1'));
  fireEvent.change(await screen.findByLabelText(/Reply to Maya/), { target: { value: 'A developer is on it' } });
  fireEvent.click(screen.getByRole('button', { name: 'Accept as task' }));
  await waitFor(() => expect(sent.some((call) => call.url.endsWith('/accept') && JSON.stringify(call.body) === '{"reply":"A developer is on it"}')).toBe(true));
});
