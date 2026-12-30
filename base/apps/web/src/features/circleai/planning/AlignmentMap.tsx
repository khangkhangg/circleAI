import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { t, tn } from '@/features/circleai/i18n';
import { StatusBadge } from '../components/labels';
import { EmptyState } from '../components/states';
import type { Objective } from './api';
import { ringTone, walk, type TreeNode } from './alignmentNodes';
import { ProgressRing } from './ProgressRing';
import { BADGE } from './resultConstants';

const CAP = 30;
const COLS = ['0', '1', '2'];

type Item = { id: string; node: TreeNode | null; name: string };

const projectId = (key: string) => key.split(':').slice(2).join(':');

// An objective that is not in the tree gets the same node shape the tree uses.
const loneNode = (o: Objective): TreeNode => ({
  key: `o:${o.id}`, kind: 'objective', objective: o, name: o.name, sub: '',
  score: o.score, state: o.state ?? undefined, depth: 1, children: [],
});

/** Reads columns and links off the tree nodes, so the Map never builds its own tree. */
function graph(roots: TreeNode[]) {
  const cols: Item[][] = [[], [], []];
  const seen = new Set<string>();
  const edges = new Map<string, [string, string]>();
  const idOf = (n: TreeNode) => (n.kind === 'project' ? `p:${projectId(n.key)}` : n.key);
  walk(roots, (n) => {
    if (n.kind === 'kr') return;
    const id = idOf(n);
    if (!seen.has(id)) {
      seen.add(id);
      cols[n.kind === 'project' ? 2 : n.objective.level === 'company' ? 0 : 1].push({ id, node: n, name: n.name });
    }
    n.children.forEach((c) => {
      if (c.kind !== 'kr') edges.set(`${id}>${idOf(c)}`, [id, idOf(c)]);
    });
  });
  const up = new Map<string, string[]>();
  const down = new Map<string, string[]>();
  edges.forEach(([a, b]) => {
    down.set(a, [...(down.get(a) ?? []), b]);
    up.set(b, [...(up.get(b) ?? []), a]);
  });
  return { cols, edges: [...edges.values()], up, down };
}

function reach(from: string, next: Map<string, string[]>) {
  const out = new Set([from]);
  const todo = [from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    (next.get(id) ?? []).forEach((x) => { if (!out.has(x)) { out.add(x); todo.push(x); } });
  }
  return out;
}

export function AlignmentMap({ roots, loose, looseProjects, picked, onPick, period }: {
  roots: TreeNode[]; loose: Objective[]; looseProjects: { id: string; name: string }[];
  picked: string | null; onPick: (n: TreeNode) => void; period: string;
}) {
  const g = useMemo(() => graph(roots), [roots]);
  const lane = useMemo<Item[]>(() => [
    ...loose.map((o) => ({ id: `o:${o.id}`, node: loneNode(o), name: o.name })),
    ...looseProjects.map((p) => ({ id: `p:${p.id}`, node: null, name: p.name })),
  ], [loose, looseProjects]);
  const [more, setMore] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [paths, setPaths] = useState<{ k: string; a: string; b: string; d: string }[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<string, HTMLElement>());

  const lists = [...g.cols, lane].map((items, i) => (more.has(String(i)) ? items : items.slice(0, CAP)));
  const first = lists.flat().find((i) => i.node)?.id ?? null;
  const active = hover ?? focus;
  const lit = useMemo(() => {
    if (!active) return null;
    return { anc: reach(active, g.up), desc: reach(active, g.down) };
  }, [active, g]);

  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      setPaths(g.edges.flatMap(([a, b]) => {
        const from = els.current.get(a)?.getBoundingClientRect();
        const to = els.current.get(b)?.getBoundingClientRect();
        if (!from || !to) return [];
        const x1 = from.right - box.left;
        const y1 = from.top + from.height / 2 - box.top;
        const x2 = to.left - box.left;
        const y2 = to.top + to.height / 2 - box.top;
        const mid = (x1 + x2) / 2;
        return [{ k: `${a}>${b}`, a, b, d: `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}` }];
      }));
    };
    draw();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => watch.disconnect();
  }, [g, more]);

  if (!lists.flat().length) {
    return (
      <EmptyState title={t('Nothing to draw yet')} sentence={t('Add an objective, then link projects to it.')}
        action={<Button render={<Link to={`/objectives?period=${period}&new=1`} />} nativeButton={false}>{t('New objective')}</Button>} />
    );
  }

  const nodes = () => [...(board.current?.querySelectorAll<HTMLElement>('[data-map-node]') ?? [])];
  const onKeyDown = (e: KeyboardEvent) => {
    if (!e.key.startsWith('Arrow')) return;
    const here = (e.target as HTMLElement).closest<HTMLElement>('[data-map-node]');
    if (!here) return;
    e.preventDefault();
    const col = here.dataset.col ?? '0';
    const inCol = (c: string) => nodes().filter((x) => x.dataset.col === c);
    const mine = inCol(col);
    const at = mine.indexOf(here);
    let go: HTMLElement | undefined;
    if (e.key === 'ArrowDown') go = mine[at + 1] ?? (col === 'lane' ? undefined : inCol('lane')[0]);
    else if (e.key === 'ArrowUp') go = mine[at - 1] ?? (col === 'lane' ? inCol('0')[0] : undefined);
    else if (col !== 'lane') {
      const to = COLS[COLS.indexOf(col) + (e.key === 'ArrowRight' ? 1 : -1)];
      const side = inCol(to ?? '');
      const linked = (e.key === 'ArrowRight' ? g.down : g.up).get(here.dataset.mapNode ?? '') ?? [];
      go = side.find((x) => linked.includes(x.dataset.mapNode ?? '')) ?? side[Math.min(at, side.length - 1)];
    }
    go?.focus();
  };

  const card = (c: string, item: Item) => {
    const { id, node, name } = item;
    const on = !lit || lit.anc.has(id) || lit.desc.has(id);
    const base = cn('flex min-h-12 w-full flex-col items-start gap-1 rounded-md border px-3 py-2 text-left text-sm',
      c === 'lane' ? 'border-dashed border-border-strong bg-sunken text-muted-foreground' : 'border-border bg-surface',
      node && picked === node.key && 'border-primary bg-selected', lit && on && 'border-primary',
      !on && 'opacity-40');
    const ref = (el: HTMLElement | null) => { if (el) els.current.set(id, el); else els.current.delete(id); };
    if (!node) return <li key={id}><div ref={ref} className={base}><span className="font-semibold wrap-break-word">{name}</span><span className="text-xs">{t('Project')}</span></div></li>;
    const badge = node.state ? BADGE[node.state as keyof typeof BADGE] : undefined;
    return (
      <li key={id}>
        <button type="button" ref={ref} data-map-node={id} data-col={c} tabIndex={(cursor ?? first) === id ? 0 : -1}
          aria-current={picked === node.key ? 'true' : undefined} className={base}
          onClick={() => onPick(node)} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}
          onFocus={() => { setFocus(id); setCursor(id); }} onBlur={() => setFocus(null)}>
          <span className="font-semibold wrap-break-word">{name}</span>
          <span className="flex items-center gap-2 text-xs">
            <ProgressRing percent={node.score} tone={ringTone(node.state)} />
            <span className="tabular-nums">{node.score == null ? t('No value yet') : `${Math.round(node.score)}%`}</span>
            {badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}
          </span>
        </button>
      </li>
    );
  };

  const column = (c: string, items: Item[]) => (
    <>
      <ul className={c === 'lane' ? 'grid grid-cols-3 gap-x-12 gap-y-2' : 'flex flex-col gap-2'}>{lists[c === 'lane' ? 3 : Number(c)].map((i) => card(c, i))}</ul>
      {items.length > CAP && !more.has(c === 'lane' ? '3' : c) ? (
        <Button variant="ghost" size="sm" className="self-start"
          onClick={() => setMore((prev) => new Set(prev).add(c === 'lane' ? '3' : c))}>
          {t('Show {n} more', { n: items.length - CAP })}
        </Button>
      ) : null}
    </>
  );

  const heads = [
    t('Company objectives {n}', { n: g.cols[0].length }),
    t('Team objectives {n}', { n: g.cols[1].length }),
    `${t('Projects')} ${g.cols[2].length}`,
  ];
  const lonely = lane.filter((i) => i.node).length;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">{t('Hover a node to light its path. Click opens the panel.')}</p>
      <div className="max-w-full overflow-x-auto">
        <div ref={board} className="map-board relative flex flex-col gap-6" role="group" aria-label={t('Alignment map')} onKeyDown={onKeyDown}>
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
            {paths.map((p) => {
              const on = !!lit && ((lit.anc.has(p.a) && lit.anc.has(p.b)) || (lit.desc.has(p.a) && lit.desc.has(p.b)));
              return <path key={p.k} d={p.d} data-lit={on ? 'true' : undefined} fill="none" strokeWidth={on ? 2 : 1}
                className={on ? 'stroke-primary' : cn('stroke-control-edge', lit && 'opacity-30')} />;
            })}
          </svg>
          <div className="relative grid grid-cols-3 gap-12">
            {g.cols.map((items, i) => (
              <section key={COLS[i]} aria-label={heads[i]} className="flex min-w-0 flex-col gap-2">
                <h3 className="text-sm font-semibold">{heads[i]}</h3>
                {column(COLS[i], items)}
              </section>
            ))}
          </div>
          {lane.length ? (
            <section id="map-not-aligned" aria-label={t('Not aligned')} className="relative flex flex-col gap-2 rounded-md border border-dashed border-border-strong p-3">
              <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted-foreground">
                {t('Not aligned')} {lane.length}
                <span className="font-normal">{t('{o} with no parent, {p} serving no objective', {
                  o: tn(lonely, '{count} objective', '{count} objectives'),
                  p: tn(lane.length - lonely, '{count} project', '{count} projects'),
                })}</span>
              </h3>
              <div className="flex flex-col gap-2">{column('lane', lane)}</div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
