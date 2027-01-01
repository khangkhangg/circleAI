import { displayKitName } from '@/features/circleai/components/kitNames';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TaskRecord } from '@orbit/api/generated/types.gen';
import type { TaskStatusDef } from '@/features/tasks/api/models';
import { Button } from '@/components/ui/button';
import { cn } from 'cn';
import { BoardItem, type CardData } from '../components/work';
import { BlockedIcon, CheckIcon, ChevronRightIcon, PlusIcon } from '../shell/icons';
import { statusIcon } from '../shell/statusIcon';
import { StatusMenu } from './useWork';
import { t, tn } from '@/features/circleai/i18n'
import { estimateShortLabel } from '@/features/tasks/planningLib';

const rank = (status: TaskStatusDef) => status.name === 'Blocked' ? 3.5 : ['backlog', 'unstarted', 'started', 'completed'].indexOf(status.category) + 1 || 6;

const HOLD = 250; // ms of a held touch before a card lifts
const EDGE = 48; // px from a scroller edge where the board scrolls itself
const STEP = 14; // px scrolled per frame at the edge
const SETTLE = 150; // ms for a dropped or cancelled card to ease into its slot

// a column in a lane is named lane|status so a drop knows both; ids never hold a pipe
const cellKey = (lane: string | undefined, status: string) => (lane ? `${lane}|${status}` : status);
const cellStatus = (cell: string) => cell.slice(cell.indexOf('|') + 1);
const cellLane = (cell: string) => (cell.includes('|') ? cell.slice(0, cell.indexOf('|')) : undefined);

interface Lift { id: string; w: number; h: number; dx: number; dy: number; x: number; y: number; over: string | null; calm: boolean; settle?: { x: number; y: number } }

/** "4 tasks, 12 pts" once any card in the column has an estimate, else the count. */
export const headCount = (column: TaskRecord[]) => {
  const points = column.reduce((sum, task) => sum + (task.estimate ?? 0), 0)
  return points ? `${tn(column.length, '{count} task', '{count} tasks')}, ${estimateShortLabel(points)}` : column.length
}

/** The days since a card was last touched, once it passes two weeks and the card is not done. */
const IDLE_DAYS = 14
const idleDays = (task: TaskRecord, statuses: TaskStatusDef[]) => {
  if (statuses.find((status) => status.id === task.status_id)?.category === 'completed') return undefined
  const days = Math.floor((Date.now() - Date.parse(task.updated_at)) / 864e5)
  return days >= IDLE_DAYS ? days : undefined
}

/** Work-board-1440: one column for each status. A card moves by drag (mouse, or a 250 ms touch hold), by Space and the arrow keys, or by its status button (D58). Cards keep their place in a column: the data has no card order, so a drop changes the column only. */
export function BoardView({ statuses, tasks, card, emptyColumns, onMove, onOpen, onAdd, adding, older, onOlder, ticked, onTick, ownerSlot, onAssign, lanes, laneOf, dropNote, onToggle }: {
  statuses: TaskStatusDef[]; tasks: TaskRecord[]; card: (task: TaskRecord) => CardData; emptyColumns: boolean;
  onMove?: (task: TaskRecord, statusId: string, laneId?: string) => void; onOpen: (task: TaskRecord) => void; onAdd?: (statusId: string) => void;
  adding: (statusId: string) => React.ReactNode;
  /** done tasks the list setting leaves out */
  older?: number; onOlder?: () => void; ticked?: ReadonlySet<string>; onTick?: (id: string) => void;
  /** the owner avatar of a card, usually a button that opens the assign picker */
  ownerSlot?: (task: TaskRecord) => React.ReactNode;
  /** A on a focused card */
  onAssign?: (task: TaskRecord) => void;
  /** Group by person: one row of columns per lane, a drop in another lane calls onMove with its id */
  lanes?: { id: string; header: (folded: boolean, toggle: () => void) => React.ReactNode }[];
  laneOf?: (task: TaskRecord) => string;
  /** what a drop on that lane would do, shown in the lane while a card is held over it */
  dropNote?: (task: TaskRecord, laneId: string) => string;
  /** pick a card without Select mode: shift or ctrl click, X, the checkbox */
  onToggle?: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  // phones open the lanes as an accordion, shut until tapped
  const [narrow] = useState(() => typeof matchMedia === 'function' && matchMedia('(max-width: 639px)').matches);
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(new Set());
  const flip = (id: string) => setFlipped((old) => { const next = new Set(old); if (!next.delete(id)) next.add(id); return next; });
  const [lift, setLift] = useState<Lift | null>(null);
  const [pick, setPick] = useState<{ id: string; over: string; h: number } | null>(null);
  const [said, setSaid] = useState('');
  const scroller = useRef<HTMLDivElement>(null)
  const hovered = useRef('')
  const [more, setMore] = useState(0)

  // columns whose right edge is past the scroller's, so the chip can say how many are out of sight
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const measure = () => {
      const edge = el.getBoundingClientRect().right
      const ids = new Set<string>()
      el.querySelectorAll<HTMLElement>('[data-board-column]').forEach((column) => {
        if (column.getBoundingClientRect().right > edge + 1) ids.add(column.dataset.boardColumn ?? '')
      })
      setMore(ids.size)
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [statuses, tasks, lanes])
  // A opens the owner picker of the card that has focus, else the one under the pointer, else the one ticked card
  useEffect(() => {
    if (!onAssign) return
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.key.toLowerCase() !== 'a') return
      const target = event.target as HTMLElement
      const card = target.closest<HTMLElement>('[data-board-card]')
      if (!card && target !== document.body) return
      const id = card?.dataset.boardCard ?? (ticked?.size === 1 ? [...ticked][0] : hovered.current)
      const task = tasks.find((one) => one.id === id)
      if (!task) return
      event.preventDefault()
      onAssign(task)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  });
  const clicked = useRef(false);

  const columns = [...statuses].sort((a, b) => rank(a) - rank(b) || a.position - b.position).flatMap((status) => {
    const done = status.category === 'completed';
    const all = tasks.filter((task) => task.status_id === status.id);
    // Done keeps the 4 latest, other columns the first 30; the rest opens in place
    const column = done ? [...all].sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? '')) : all;
    const cap = done ? 4 : 30;
    const shown = expanded.has(status.id) ? column : column.slice(0, cap);
    // an unused Backlog or Cancelled column is noise, whatever the empty setting says
    if (!all.length && (!emptyColumns || ['backlog', 'cancelled', 'duplicate'].includes(status.category))) return [];
    return [{ status, done, column, shown, more: column.length - shown.length }];
  });
  const nameOf = (id: string) => displayKitName(statuses.find((status) => status.id === id)?.name ?? '');
  const pickTask = pick && tasks.find((task) => task.id === pick.id);
  const over = lift?.over ?? (pick ? cellKey(pickTask ? laneOf?.(pickTask) : undefined, pick.over) : null);
  const placeholder = lift ?? pick;
  const heldTask = tasks.find((task) => task.id === placeholder?.id);

  const press = (event: React.PointerEvent<HTMLDivElement>, task: TaskRecord) => {
    if (!onMove || lift || pick || event.button !== 0 || (lanes && event.pointerType === 'touch') || (event.target as HTMLElement).closest('button:not([data-card-title]), a, input')) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const touch = event.pointerType === 'touch';
    const from = { x: event.clientX, y: event.clientY };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointer = from;
    let active = false;
    let frame = 0;
    let timer = 0;
    const at = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-board-column]')?.dataset.boardColumn ?? null;
    const show = () => setLift({ id: task.id, w: rect.width, h: rect.height, dx: from.x - rect.left, dy: from.y - rect.top, x: pointer.x, y: pointer.y, over: at(pointer.x, pointer.y), calm });
    const block = (e: TouchEvent) => e.preventDefault();
    const tick = () => {
      const box = scroller.current?.getBoundingClientRect();
      const list = document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLElement>('[data-board-list]');
      const rows = list?.getBoundingClientRect();
      const sideways = !box ? 0 : pointer.x < box.left + EDGE ? -STEP : pointer.x > box.right - EDGE ? STEP : 0;
      const down = !rows ? 0 : pointer.y < rows.top + EDGE ? -STEP : pointer.y > rows.bottom - EDGE ? STEP : 0;
      if (sideways && scroller.current) scroller.current.scrollLeft += sideways;
      if (down && list) list.scrollTop += down;
      if (sideways || down) show();
      frame = requestAnimationFrame(tick);
    };
    const begin = () => {
      active = true;
      if (touch) window.addEventListener('touchmove', block, { passive: false });
      frame = requestAnimationFrame(tick);
      show();
    };
    const end = (drop: boolean) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', esc, true);
      window.removeEventListener('touchmove', block);
      if (!active) return;
      clicked.current = true;
      setTimeout(() => { clicked.current = false; }, 0);
      const target = drop ? at(pointer.x, pointer.y) : null;
      const toLane = target ? cellLane(target) : undefined;
      const moving = target && (cellStatus(target) !== task.status_id || (toLane !== undefined && toLane !== laneOf?.(task))) ? target : null;
      const slot = document.querySelector(moving ? '[data-board-placeholder]' : `[data-board-card="${task.id}"]`)?.getBoundingClientRect();
      setLift((old) => old && { ...old, over: null, settle: slot && !calm ? { x: slot.left, y: slot.top } : undefined });
      if (moving) onMove(task, cellStatus(moving), cellLane(moving));
      setTimeout(() => setLift(null), calm ? 0 : SETTLE);
    };
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (active) return show();
      if (Math.hypot(pointer.x - from.x, pointer.y - from.y) < (touch ? 8 : 4)) return;
      // a finger that moves before the hold ends is a scroll, not a drag
      if (touch) end(false); else begin();
    };
    const up = () => end(true);
    const cancel = () => end(false);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); end(false); } };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', esc, true);
    if (touch) timer = window.setTimeout(begin, HOLD);
  };

  const key = (event: React.KeyboardEvent<HTMLDivElement>, task: TaskRecord) => {
    if (onToggle && !pick && !event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'x' && (event.target as HTMLElement).closest('[data-card-title]')) {
      event.preventDefault();
      onToggle(task.id);
      return;
    }
    if (onAssign && !pick && !event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'a' && (event.target as HTMLElement).closest('[data-card-title]')) {
      event.preventDefault();
      onAssign(task);
      return;
    }
    if (!onMove) return;
    if (!pick) {
      if (event.key !== ' ' || !(event.target as HTMLElement).closest('[data-card-title]')) return;
      event.preventDefault();
      setPick({ id: task.id, over: task.status_id, h: event.currentTarget.getBoundingClientRect().height });
      return setSaid(t('Picked up {title}. Arrow keys choose a status, Space drops, Esc cancels.', { title: task.title }));
    }
    if (pick.id !== task.id) return;
    const ids = columns.map((column) => column.status.id);
    const done = (text: string) => { setPick(null); setSaid(text); setTimeout(() => document.querySelector<HTMLElement>(`[data-board-card="${task.id}"] [data-card-title]`)?.focus(), 0); };
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); done(t('Move cancelled.')); }
    else if (event.key === ' ') {
      event.preventDefault();
      if (pick.over === task.status_id) return done(t('Move cancelled.'));
      onMove(task, pick.over);
      done(t('Moved {title} to {status}.', { title: task.title, status: nameOf(pick.over) }));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const index = Math.min(ids.length - 1, Math.max(0, ids.indexOf(pick.over) + (event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0)));
      setPick({ ...pick, over: ids[index] });
      setSaid(t('Move to {status}, {n} of {m}. Space drops.', { status: nameOf(ids[index]), n: index + 1, m: ids.length }));
    }
  };

  const settle = lift?.settle
  // the lane caption floats above the dragged card so the card cannot hide it
  const dropLane = lift?.over ? cellLane(lift.over) : undefined
  const caption = lift && heldTask && dropLane && dropLane !== laneOf?.(heldTask) ? dropNote?.(heldTask, dropLane) : undefined;
  return (
    <div className="relative flex min-h-0 flex-1">
      {more > 0 ? <Button variant="outline" size="sm" className="absolute right-2 top-2 z-30 shadow-float" onClick={() => scroller.current?.scrollTo({ left: scroller.current.scrollWidth, behavior: 'smooth' })} aria-label={tn(more, '{count} more column to the right', '{count} more columns to the right')}>{tn(more, '{count} more column', '{count} more columns')}<ChevronRightIcon className="size-4" /></Button> : null}
      <div ref={scroller} data-testid="board-scroll" className={cn(lanes ? 'flex min-h-0 flex-1 flex-col gap-2 overflow-auto pb-4' : 'flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto pb-4', lift && 'select-none')}>
        {lanes ? <div aria-hidden className="hidden gap-3 sm:flex">{columns.map(({ status, column }) => <div key={status.id} className="min-w-65 flex-1 shrink-0 px-3 text-sm font-medium text-muted-foreground">{displayKitName(status.name)} <span className="tabular-nums">{headCount(column)}</span></div>)}</div> : null}
        {(lanes ?? [undefined]).map((lane) => {
        const folded = lane ? narrow !== flipped.has(lane.id) : false;
        // phones show one short line instead of four blocks, empty statuses stay out of it
          const line = lane ? columns.flatMap(({ status }) => { const n = tasks.filter((task) => laneOf?.(task) === lane.id && task.status_id === status.id).length; return n ? [`${n} ${displayKitName(status.name)}`] : [] }).join(', ') : ''
          const cells = folded ? null : columns.map(({ status, done, column: whole, shown: top }) => {
        const cell = cellKey(lane?.id, status.id);
        const column = lane ? whole.filter((task) => laneOf?.(task) === lane.id) : whole;
        const shown = lane ? (expanded.has(cell) ? column : column.slice(0, done ? 4 : 30)) : top;
        const more = column.length - shown.length;
        const here = placeholder && over === cell && !column.some((task) => task.id === placeholder.id);
          return (
            <section
              key={status.id}
              data-board-column={cell}
              aria-label={`${displayKitName(status.name)}, ${column.length} ${column.length === 1 ? 'task' : 'tasks'}`}
              className={cn('flex min-w-65 flex-1 shrink-0 snap-start flex-col gap-2 rounded-lg bg-sunken p-2', over === cell && 'bg-primary/5 ring-1 ring-primary', lane && !column.length && 'max-sm:hidden')}
            >
              <header className={cn('flex min-h-control items-center gap-2 px-1 text-sm text-muted-foreground', lane && 'sm:sr-only')}>
                {status.name === 'Blocked' ? <BlockedIcon /> : statusIcon(status.category, status.name)}<h2 className="text-sm font-medium">{displayKitName(status.name)}</h2>
                <span className="ml-auto tabular-nums">{headCount(column)}{status.category === 'completed' && older ? ` · ${t('{older} older', { older })}` : ''}</span>
                {onAdd ? <Button variant="ghost" size="icon" aria-label={t('New task in {name}', { name: status.name })} onClick={() => onAdd(status.id)}><PlusIcon /></Button> : null}
              </header>
              <div data-board-list className="flex flex-col gap-2">
                {adding(status.id)}
              
                {!column.length && !here && (!lane || status.id === columns[0].status.id) ? <p className="px-2 text-sm text-muted-foreground">{lane ? t('Drop a task here') : t('No tasks')}</p> : null}
                {shown.map((task) => (
                  <div
                    key={task.id}
                    data-board-card={task.id} onPointerEnter={() => { hovered.current = task.id }} onPointerLeave={() => { hovered.current = '' }}
                className="group relative"
                    onPointerDown={(event) => press(event, task)}
                    onKeyDown={(event) => key(event, task)}
                    onBlur={() => pick?.id === task.id && setPick(null)}
                    onClickCapture={(event) => {
                if (onToggle && (event.shiftKey || event.ctrlKey || event.metaKey)) { event.stopPropagation(); event.preventDefault(); onToggle(task.id); return; } if (clicked.current) { event.stopPropagation(); event.preventDefault(); } }}
                  >
                    {onToggle ? <button type="button" aria-pressed={ticked?.has(task.id) ?? false} aria-label={t('Select {title}', { title: task.title })} onClick={() => onToggle(task.id)} className="absolute right-1 top-1 z-10 inline-flex size-6 touch:size-11 items-center justify-center rounded border border-border bg-surface opacity-0 focus-visible:opacity-100 group-hover:opacity-100 aria-pressed:opacity-100 aria-pressed:bg-primary aria-pressed:text-primary-foreground"><CheckIcon className="size-3.5" /></button> : null}
                <BoardItem card={{ ...card(task), owner: lane ? undefined : card(task).owner, idle: idleDays(task, statuses) }}
                      selected={ticked?.has(task.id)}
                      onOpen={() => (onTick ? onTick(task.id) : onOpen(task))}
                      className={cn(onMove && 'cursor-grab active:cursor-grabbing', 'focus-within:ring-1 focus-within:ring-primary', placeholder?.id === task.id && 'border-dashed opacity-40')}
                      ownerSlot={lane && ownerSlot ? <span className="sr-only">{ownerSlot(task)}</span> : ownerSlot?.(task)} statusSlot={onMove ? <StatusMenu task={task} statuses={statuses} onPick={(id) => onMove(task, id)} /> : undefined}
                    />
                  </div>
                ))}
                {here ? <div data-board-placeholder className="shrink-0 rounded-lg border border-dashed border-primary/40 bg-primary/10" style={{ height: placeholder.h }} /> : null}
                {more > 0 ? <Button variant="ghost" className="self-start text-muted-foreground" onClick={() => setExpanded(new Set(expanded).add(cell))}>{done ? t('{n1} older', { n1: more }) : t('Show {n1} more', { n1: more })}</Button> : null}
                {status.category === 'completed' && older && onOlder ? <Button variant="ghost" className="self-start text-muted-foreground" onClick={onOlder}>{t('{older} older', { older })}</Button> : null}
              </div>
            </section>
          );
        });
        return lane ? (
          <div key={lane.id} className="flex flex-col gap-2 border-t border-border pt-2 first:border-t-0">
            {lane.header(folded, () => flip(lane.id))}
            {cells ? <div className="flex flex-col gap-3 sm:flex-row">{line ? <p className="px-1 text-xs text-muted-foreground sm:hidden">{line}</p> : null}{cells}</div> : null}
          </div>
        ) : cells;
      })}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent" />
      <p role="status" aria-live="polite" className="sr-only">{said}</p>
      {lift && caption ? createPortal(<p aria-hidden className="pointer-events-none fixed left-0 top-0 z-50 max-w-72 rounded-md bg-surface px-2 py-1 text-xs shadow-float ring-1 ring-primary" style={{ transform: `translate3d(${Math.max(4, lift.x - lift.dx)}px, ${Math.max(4, lift.y - lift.dy - 36)}px, 0)` }}>{caption}</p>, document.body) : null}
      {lift && heldTask ? createPortal(
        <div
          aria-hidden
          className={cn('pointer-events-none fixed left-0 top-0 z-40 shadow-float', settle && 'transition-transform duration-(--dur-fast) ease-out')}
          style={{ width: lift.w, transform: `translate3d(${settle ? settle.x : lift.x - lift.dx}px, ${settle ? settle.y : lift.y - lift.dy}px, 0) scale(${settle || lift.calm ? 1 : 1.02})` }}
        >
          <BoardItem card={card(heldTask)} className="cursor-grabbing" />
        </div>,
        document.body,
      ) : null}
    </div>
  );
}
