import { t, tn } from '@/features/circleai/i18n'
import type { KeyResult, Named, Objective, Objectives } from './api'
import { levelName } from './levels'
import { amount, day } from './words'

export type Scope = 'all' | 'company' | 'team' | 'mine'

export interface TreeNode {
  key: string
  kind: 'objective' | 'project' | 'kr'
  objective: Objective
  name: string
  sub: string
  score: number | null
  state?: string
  lead?: Named
  depth: number
  children: TreeNode[]
}

export const ringTone = (state?: string) => (state === 'at_risk' ? 'text-warn' : state === 'on_track' || state === 'done' ? 'text-ok' : 'text-muted-foreground')

const krNode = (kr: KeyResult, objective: Objective, depth: number): TreeNode => ({
  key: `k:${kr.id}`, kind: 'kr', objective, name: kr.name, depth, children: [], lead: kr.owner ?? undefined,
  sub: kr.target == null ? '' : t('{a} of {b}', { a: amount(kr.actual ?? 0, kr.unit), b: amount(kr.target, kr.unit) }),
  score: kr.percent, state: kr.state,
})

/** Keeps the objectives that match with everything under them, and the objectives above them with only the matching branches. */
const narrow = (nodes: TreeNode[], match: (o: Objective) => boolean): TreeNode[] =>
  nodes.flatMap((n) => {
    if (n.kind === 'objective' && match(n.objective)) return [n]
    const kids = narrow(n.children, match)
    return kids.length ? [{ ...n, children: kids }] : []
  })

/** Company objectives down to team objectives, projects and key results. A key result with a project sits under it. */
export function buildTree(data: Objectives, objectives: Objective[], scope: Scope, leads: string[], picked: string[] = [], team = 'all'): TreeNode[] {
  const make = (o: Objective, depth: number, deep: boolean): TreeNode => {
    const projects = data.projects.filter((p) => o.project_ids.includes(p.id))
    const under = (id: string) => o.key_results.filter((kr) => kr.project_id === id)
    const free = o.key_results.filter((kr) => !projects.some((p) => p.id === kr.project_id))
    const children = deep
      ? [
          ...objectives.filter((c) => c.parent_id === o.id).map((c) => make(c, depth + 1, deep)),
          ...free.map((kr) => krNode(kr, o, depth + 1)),
          ...projects.map((p): TreeNode => ({ key: `p:${o.id}:${p.id}`, kind: 'project', objective: o, name: p.name, sub: p.due ? t('Due {n1}', { n1: day(p.due) }) : '', score: p.score ?? null, lead: p.lead ?? undefined, depth: depth + 1, children: under(p.id).map((kr) => krNode(kr, o, depth + 2)) })),
        ]
      : []
    return {
      key: `o:${o.id}`, kind: 'objective', objective: o, name: o.name, depth, children, score: o.score, state: o.state ?? undefined, lead: o.owner,
      sub: [o.level === 'team' ? levelName(o, data.teams) : '', // the same sentence and the same count as the Objectives page
      o.key_results.length ? t('{n1} of {n2} key results on track', { n1: o.on_track, n2: o.key_results.length }) : '', tn(o.project_ids.length, '{count} project', '{count} projects')].filter(Boolean).join(', '),
    }
  }
  const ids = new Set(objectives.map((o) => o.id))
  const roots = scope === 'team'
    ? objectives.filter((o) => o.level === 'team')
    : objectives.filter((o) => o.level === 'company' && !(o.parent_id && ids.has(o.parent_id)))
  const prune = (n: TreeNode, inherited: boolean): TreeNode | null => {
    const here = inherited || !leads.length || (!!n.lead && leads.includes(n.lead.id))
    const kids = n.children.map((c) => prune(c, here)).filter((c): c is TreeNode => !!c)
    return here || kids.length ? { ...n, children: kids } : null
  }
  const tree = roots.map((o) => prune(make(o, 1, scope !== 'company'), false)).filter((n): n is TreeNode => !!n)
  const byPick = picked.length ? narrow(tree, (o) => picked.includes(o.id)) : tree
  return team === 'all' ? byPick : narrow(byPick, (o) => o.level === 'team' && o.team_id === team)
}

export const walk = (nodes: TreeNode[], visit: (n: TreeNode) => void) => nodes.forEach((n) => { visit(n); walk(n.children, visit) })
