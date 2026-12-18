import type { Objective } from './api'
import { LEVEL_NAME } from './levels'

export const LevelChip = ({ level }: { level: Objective['level'] }) => (
  <span className="inline-flex shrink-0 items-center rounded-md bg-sunken px-2 text-xs text-muted-foreground">{LEVEL_NAME[level ?? 'company']}</span>
)
