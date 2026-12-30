import { useState, type ReactNode } from 'react'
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

function Row({ node, closed, onToggle, selected, onSelect, children }: { node: TreeNode; closed: boolean; onToggle: () => void; selected: boolean; onSelect: () => void; children: ReactNode }) {
  const parent = node.children.length > 0
  const badge = node.state ? BADGE[node.state as keyof typeof BADGE] : undefined
  return (
    <>
      <div
        role="treeitem" aria-level={node.depth} aria-expanded={parent ? !closed : undefined} aria-selected={selected}
        className={cn('relative flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 pr-4', selected && 'bg-selected')}
        style={{ paddingLeft: `${(node.depth - 1) * 1.5 + 0.5}rem` }}
      >
        {Array.from({ length: node.depth - 1 }, (_, i) => (
          <span key={i} data-guide aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-border" style={{ left: `${i * 1.5 + 1.25}rem` }} />
        ))}
        <span className="flex min-w-0 flex-1 basis-64 items-center gap-2">
          {parent ? (
            <button type="button" aria-label={closed ? t('Expand {name}', { name: node.name }) : t('Collapse {name}', { name: node.name })} onClick={onToggle} className="flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-hover touch:size-11">
              {closed ? <ChevronRightIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
            </button>
          ) : <span className="size-6 shrink-0" aria-hidden />}
          <ProgressRing percent={node.score} tone={ringTone(node.state)} />
          <button type="button" onClick={onSelect} className="flex min-w-0 flex-col text-left">
            <span className="font-semibold wrap-break-word">{node.name}</span>
            {node.sub ? <span className="text-xs text-muted-foreground">{node.sub}</span> : null}
          </button>
        </span>
        <span className={COLS}>{node.kind === 'objective' ? <LevelChip level={node.objective.level} /> : <span className="rounded-md bg-sunken px-2 text-xs">{node.kind === 'kr' ? t('Key result') : t('Project')}</span>}</span>
        <span className={cn(COLS, 'tabular-nums')}>{node.score == null ? t('No value yet') : `${Math.round(node.score)}%`}</span>
        <span className="w-24 shrink-0">{badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}</span>
        <span className="w-8 shrink-0">{node.lead ? <Avatar name={node.lead.name ?? ''} /> : null}</span>
      </div>
      {closed ? null : children}
    </>
  )
}

export function AlignmentTree({ roots, collapsed, onToggle, picked, onPick }: { roots: TreeNode[]; collapsed: Set<string>; onToggle: (key: string) => void; picked: string | null; onPick: (node: TreeNode) => void }) {
  const [more, setMore] = useState<Set<string>>(new Set())
  const rows = (nodes: TreeNode[]): ReactNode =>
    nodes.map((n) => {
      let seen = 0
      const shown = more.has(n.key) ? n.children : n.children.filter((c) => c.kind !== 'project' || ++seen <= PROJECT_CAP)
      const hidden = n.children.length - shown.length
      return (
        <Row key={n.key} node={n} closed={collapsed.has(n.key)} onToggle={() => onToggle(n.key)} selected={picked === n.key} onSelect={() => onPick(n)}>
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
    <div role="tree" aria-label={t('Alignment')}>
      <div aria-hidden className="flex items-center gap-x-4 border-b border-border px-2 py-1 text-xs text-muted-foreground">
        <span className="min-w-0 flex-1 basis-64">{t('Objective, project or key result')}</span>
        <span className="w-20 shrink-0">{t('Level')}</span><span className="w-20 shrink-0">{t('Score')}</span><span className="w-24 shrink-0">{t('Status')}</span><span className="w-8 shrink-0">{t('Lead')}</span>
      </div>
      {rows(roots)}
    </div>
  )
}
