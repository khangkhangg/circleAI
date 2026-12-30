import { afterEach, expect, mock, test } from 'bun:test';
import userEvent from '@testing-library/user-event';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderWithWorkspace } from '@/test/renderWithWorkspace';
import type { Objective, Objectives } from './api';
import { buildTree } from './alignmentNodes';
import { AlignmentMap } from './AlignmentMap';
import { useMapAllowed } from './useMapAllowed';

afterEach(cleanup);

const maya = { id: 'm', name: 'Maya Okafor' };
const make = (id: string, level: string, extra: object = {}) => ({
  id, name: `Obj ${id}`, level, owner: maya, team_id: null, parent_id: null, score: 50, state: 'on_track',
  project_ids: [], key_results: [], ...extra,
}) as unknown as Objective;
const projects = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Project ${i + 1}` }));

const objectives = [
  make('c1', 'company', { project_ids: ['p1'] }),
  make('c2', 'company'),
  make('t1', 'team', { parent_id: 'c1', project_ids: ['p2'] }),
  make('t2', 'team'),
];
const data = { objectives, projects: projects(3), teams: [] } as unknown as Objectives;

function show(opts: { pick?: (key: string) => void; ids?: string[]; many?: number } = {}) {
  const all = opts.many ? Array.from({ length: opts.many }, (_, i) => make(`x${i}`, 'company')) : objectives;
  const d = { ...data, objectives: all } as Objectives;
  const roots = buildTree(d, all, 'all', []);
  const loose = all.filter((o) => o.level !== 'company' && !o.parent_id);
  return renderWithWorkspace(
    <AlignmentMap roots={roots} loose={loose} looseProjects={[{ id: 'p3', name: 'Project 3' }]}
      picked={null} onPick={(n) => opts.pick?.(n.key)} period="2026-Q4" />,
    { path: '/alignment' },
  );
}

test('three columns and the not aligned lane render from the tree nodes', async () => {
  show();
  const company = await screen.findByRole('region', { name: /^Company objectives/ });
  const team = screen.getByRole('region', { name: /^Team objectives/ });
  const project = screen.getByRole('region', { name: /^Projects/ });
  expect(within(company).getAllByRole('button')).toHaveLength(2);
  expect(within(team).getByRole('button', { name: /Obj t1/ })).toBeTruthy();
  expect(within(project).getAllByRole('button')).toHaveLength(2);
  const lane = screen.getByRole('region', { name: 'Not aligned' });
  expect(within(lane).getByText('Obj t2')).toBeTruthy();
  expect(within(lane).getByText('Project 3')).toBeTruthy();
});

test('arrow keys move between nodes and Enter opens the panel', async () => {
  const picked: string[] = [];
  show({ pick: (k) => picked.push(k) });
  const user = userEvent.setup();
  const first = await screen.findByRole('button', { name: /Obj c1/ });
  first.focus();
  await user.keyboard('{ArrowDown}');
  expect(document.activeElement?.textContent).toContain('Obj c2');
  await user.keyboard('{ArrowUp}{ArrowRight}');
  expect(document.activeElement?.textContent).toContain('Obj t1');
  await user.keyboard('{ArrowRight}');
  expect(document.activeElement?.textContent).toContain('Project 2');
  await user.keyboard('{Enter}');
  expect(picked).toEqual(['p:t1:p2']);
});

test('focus lights the path to the node', async () => {
  const { container } = show();
  fireEvent.focus(await screen.findByRole('button', { name: /Obj t1/ }));
  const lit = [...container.querySelectorAll('path[data-lit]')];
  expect(lit).toHaveLength(2);
});

test('a long column shows 30 nodes and then Show more', async () => {
  show({ many: 35 });
  const company = await screen.findByRole('region', { name: /^Company objectives/ });
  expect(within(company).getAllByRole('button').filter((b) => /Obj x/.test(b.textContent ?? ''))).toHaveLength(30);
  await userEvent.click(within(company).getByRole('button', { name: 'Show 5 more' }));
  expect(within(company).getAllByRole('button')).toHaveLength(35);
});

test('with nothing to draw it says what to do next', async () => {
  renderWithWorkspace(<AlignmentMap roots={[]} loose={[]} looseProjects={[]} picked={null} onPick={() => {}} period="2026-Q4" />, { path: '/alignment' });
  expect(await screen.findByText('Nothing to draw yet')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'New objective' })).toBeTruthy();
});

function Probe() {
  return <p>{useMapAllowed() ? 'map' : 'no map'}</p>;
}
const media = (matches: boolean) => {
  window.matchMedia = mock((query: string) => ({
    matches: matches && query.includes('768'), media: query, addEventListener() {}, removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
};

test('the Map is offered from 768 px and not on a phone', () => {
  const original = window.matchMedia;
  media(true);
  render(<Probe />);
  expect(screen.getByText('map')).toBeTruthy();
  cleanup();
  media(false);
  render(<Probe />);
  expect(screen.getByText('no map')).toBeTruthy();
  window.matchMedia = original;
});
