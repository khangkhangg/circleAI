import type { Lead } from './LeadStack'
import type { Objective } from './api'

/** A lead is on an objective when she owns it or owns one of its key results. */
export const leadsObjective = (objective: Objective, id: string) => objective.owner?.id === id || objective.key_results.some((result) => result.owner?.id === id)

export interface Narrow {
  leads: string[]
  picked: string[]
  team: string
}

export const narrowObjectives = (objectives: Objective[], { leads, picked, team }: Narrow) =>
  objectives.filter(
    (objective) =>
      (!picked.length || picked.includes(objective.id)) &&
      (team === 'all' || objective.team_id === team) &&
      (!leads.length || leads.some((id) => leadsObjective(objective, id))),
  )

/** Everyone who owns an objective or a key result. The Objectives page has no portfolio call, so the stack is built from the rows. */
export function leadsOf(objectives: Objective[]): Lead[] {
  const found = new Map<string, Lead>()
  for (const objective of objectives) {
    const owners = [objective.owner, ...objective.key_results.map((result) => result.owner)].filter((owner) => owner?.id)
    for (const owner of new Map(owners.map((item) => [item!.id, item!])).values()) {
      const lead = found.get(owner.id) ?? { id: owner.id, name: owner.name ?? '', avatar_url: null, projects: 0, objectives: 0 }
      lead.objectives += 1
      found.set(owner.id, lead)
    }
  }
  return [...found.values()]
}

/** Move up is off on the first row and Move down on the last. */
export const shownRange = (index: number, count: number) => ({ up: index > 0, down: index < count - 1 })
