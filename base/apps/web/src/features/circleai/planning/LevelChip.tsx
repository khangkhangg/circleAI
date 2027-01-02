import { Pill } from '@/components/common/Pill'
import type { Objective } from './api'
import { LEVEL_NAME } from './levels'

export const LevelChip = ({ level }: { level: Objective['level'] }) => (
  <Pill>{LEVEL_NAME[level ?? 'company']}</Pill>
)
