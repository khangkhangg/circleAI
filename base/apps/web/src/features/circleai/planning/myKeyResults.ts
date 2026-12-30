import type { KeyResult, Objective } from './api'

export interface Mine { result: KeyResult; objective: Objective }

const newest = (result: KeyResult) => result.history?.[0]?.at ?? ''

/** A key result is mine when I own it, whoever owns its objective. One row per key result: a copy listed under two objectives keeps the one with the newest check-in. */
export function myKeyResults(objectives: Objective[], meId: string | undefined | null): Mine[] {
  if (!meId) return []
  const byId = new Map<string, Mine>()
  for (const objective of objectives) {
    for (const result of objective.key_results) {
      if (result.owner?.id !== meId) continue
      const seen = byId.get(result.id)
      if (!seen || newest(result) > newest(seen.result)) byId.set(result.id, { result, objective })
    }
  }
  return [...byId.values()]
}

/** The ones of mine a typed value can go in: the service sets can_type for typed, open key results. */
export const typedKeyResults = (mine: Mine[]) => mine.filter(({ result }) => result.can_type)

/** The one count of key results: each id once, wherever it is listed (header counts on Objectives, My OKRs, Check-in). */
export const distinctKeyResults = (objectives: Objective[]): KeyResult[] => [
  ...new Map(objectives.flatMap((objective) => objective.key_results).map((result) => [result.id, result])).values(),
]

/** The average of the percents. No value counts 0, a key result with no target is left out (the rule of the server's scored()). */
export function averagePercent(results: KeyResult[]): number | null {
  const counted = results.filter((result) => result.target !== null)
  return counted.length === 0 ? null
    : Math.round(counted.reduce((sum, result) => sum + (result.percent ?? 0), 0) / counted.length)
}
