import { Pill } from '@/components/common/Pill'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from 'cn'
import { t, tn } from '@/features/circleai/i18n'
import { Button } from '@/components/ui/button'
import { Avatar, StatusBadge } from '../components/labels'
import { ChevronDownIcon, ChevronRightIcon } from '../shell/icons'
import { LevelChip } from './LevelChip'
import { ProgressRing } from './ProgressRing'
import { ringTone, type TreeNode } from './alignmentNodes'
import { BADGE } from './resultConstants'

/** Projects shown under one objective before the Show more button (the board's default). */
const PROJECT_CAP = 5
const COLS = 'w-20 shrink-0 text-sm text-muted-foreground'

function Row({ node, closed, onToggle, selected, onSelect, tab, flash, onFocus, onKey, children }: { node: TreeNode; closed: boolean; onToggle: () => void; selected: boolean; onSelect: () => void; tab: boolean; flash: boolean; onFocus: () => void; onKey: (e: KeyboardEvent<HTMLElement>) => void; children: ReactNode }) {
  const parent = node.children.length > 0
  const badge = node.state ? BADGE[node.state as keyof typeof BADGE] : undefined
  return (
    <>
      <div
        role="treeitem"
        data-key={node.key}
        data-flash={flash ? 'true' : undefined}
        tabIndex={tab ? 0 : -1}
        onFocus={onFocus}
        onKeyDown={onKey}
        aria-level={node.depth}
        aria-expanded={parent ? !closed : undefined}
        aria-selected={selected}
        className={cn('relative flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 pr-4 transition-colors', (selected || flash) && 'bg-selected')}
        style={{ paddingLeft: `${(node.depth - 1) * 1.5 + 0.5}rem` }}
      >
        {Array.from({ length: node.depth - 1 }, (_, i) => (
          <span key={i} data-guide aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-border" style={{ left: `${i * 1.5 + 1.25}rem` }} />
        ))}
        <span className="flex min-w-0 flex-1 basis-64 items-center gap-2 max-sm:basis-0">
          {parent ? (
            <button type="button" aria-label={closed ? t('Expand {name}', { name: node.name }) : t('Collapse {name}', { name: node.name })} onClick={onToggle} className="flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-hover touch:size-11">
              {closed ? <ChevronRightIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
            </button>
          ) : <span className="size-6 shrink-0" aria-hidden />}
          <ProgressRing percent={node.score} tone={ringTone(node.state)} />
          <button type="button" onClick={onSelect} className="flex min-w-0 flex-col text-left touch:min-h-11 touch:justify-center">
            <span className="font-semibold wrap-break-word">{node.name}</span>
            {node.sub ? <span className="text-xs text-muted-foreground">{node.sub}</span> : null}
          </button>
        </span>
        <span className={cn(COLS, 'max-sm:hidden')}>{node.kind === 'objective' ? <LevelChip level={node.objective.level} /> : <Pill>{node.kind === 'kr' ? t('Key result') : t('Project')}</Pill>}</span>
        <span className={cn(COLS, 'tabular-nums max-sm:hidden')}>{node.score == null ? t('No value yet') : `${Math.round(node.score)}%`}</span>
        <span className="w-24 shrink-0 max-sm:w-auto">{badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}</span>
        <span className="w-8 shrink-0">{node.lead ? <Avatar name={node.lead.name ?? ''} /> : null}</span>
      </div>
      {closed ? null : children}
    </>
  )
}

export function AlignmentTree({ roots, collapsed, onToggle, picked, onPick, flashKey = null }: { roots: TreeNode[]; collapsed: Set<string>; onToggle: (key: string) => void; picked: string | null; onPick: (node: TreeNode) => void; flashKey?: string | null }) {
  const [more, setMore] = useState<Set<string>>(new Set())
  const [active, setActive] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const shownKids = (n: TreeNode) => {
    let seen = 0
    return more.has(n.key) ? n.children : n.children.filter((c) => c.kind !== 'project' || ++seen <= PROJECT_CAP)
  }
  const keysOf = (nodes: TreeNode[]): string[] => nodes.flatMap((n) => [n.key, ...(collapsed.has(n.key) ? [] : keysOf(shownKids(n)))])
  const keys = keysOf(roots)
  // roving tabindex: one row is the tab stop, the arrows move between rows
  const stop = active && keys.includes(active) ? active : keys[0]
  const rowEls = () => Array.from(box.current?.querySelectorAll<HTMLElement>('[data-key]') ?? [])

  // a just linked project may sit behind Show more: open that list, then scroll to the row
  useEffect(() => {
    if (!flashKey) return
    const owner = (nodes: TreeNode[]): TreeNode | undefined => {
      for (const n of nodes) {
        if (n.children.some((c) => c.key === flashKey)) return n
        const found = owner(n.children)
        if (found) return found
      }
      return undefined
    }
    const parent = owner(roots)
    if (parent) setMore((prev) => (prev.has(parent.key) ? prev : new Set(prev).add(parent.key)))
  }, [flashKey, roots])
  useEffect(() => {
    if (!flashKey) return
    rowEls().find((el) => el.getAttribute('data-key') === flashKey)?.scrollIntoView?.({ block: 'center' })
  }, [flashKey, more, roots])

  const onKey = (e: KeyboardEvent<HTMLElement>, node: TreeNode, closed: boolean) => {
    if (e.target !== e.currentTarget) return
    const rows = rowEls()
    const i = rows.indexOf(e.currentTarget)
    const level = (el: HTMLElement) => Number(el.getAttribute('aria-level'))
    const go = (el?: HTMLElement) => { if (el) { e.preventDefault(); el.focus() } }
    const parent = node.children.length > 0
    if (e.key === 'ArrowDown') go(rows[i + 1])
    else if (e.key === 'ArrowUp') go(rows[i - 1])
    else if (e.key === 'Home') go(rows[0])
    else if (e.key === 'End') go(rows[rows.length - 1])
    else if (e.key === 'ArrowRight' && parent) { if (closed) { e.preventDefault(); onToggle(node.key) } else go(rows[i + 1]) }
    else if (e.key === 'ArrowLeft') {
      if (parent && !closed) { e.preventDefault(); onToggle(node.key) } else go(rows.slice(0, i).reverse().find((el) => level(el) < level(e.currentTarget)))
    } else if (e.key === 'Enter') { e.preventDefault(); onPick(node) }
  }

  const rows = (nodes: TreeNode[]): ReactNode =>
    nodes.map((n) => {
      const shown = shownKids(n)
      const hidden = n.children.length - shown.length
      return (
        <Row key={n.key} node={n} closed={collapsed.has(n.key)} onToggle={() => onToggle(n.key)} selected={picked === n.key} onSelect={() => onPick(n)} tab={stop === n.key} flash={flashKey === n.key} onFocus={() => setActive(n.key)} onKey={(e) => onKey(e, n, collapsed.has(n.key))}>
          {rows(shown)}
          {hidden ? (
            <div role="treeitem" aria-level={n.depth + 1} className="flex min-h-12 items-center border-b border-border py-2 pr-4" style={{ paddingLeft: `${n.depth * 1.5 + 0.5}rem` }}>
              <Button variant="ghost" size="sm" onClick={() => setMore((prev) => new Set(prev).add(n.key))}>
                {tn(hidden, 'Show {count} more project', 'Show {count} more projects')}
              </Button>
            </div>
          ) : null}
        </Row>
      )
    })

  return (
    <div ref={box} role="tree" aria-label={t('Alignment')}>
      <div aria-hidden className="flex items-center gap-x-4 border-b border-border px-2 py-1 text-xs text-muted-foreground max-sm:hidden">
        <span className="min-w-0 flex-1 basis-64">{t('Objective, project or key result')}</span>
        <span className="w-20 shrink-0">{t('Level')}</span><span className="w-20 shrink-0">{t('Score')}</span><span className="w-24 shrink-0">{t('Status')}</span><span className="w-8 shrink-0">{t('Lead')}</span>
      </div>
      {rows(roots)}
    </div>
  )
}
