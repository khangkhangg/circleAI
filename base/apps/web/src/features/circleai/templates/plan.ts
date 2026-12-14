export interface Preset {
  name: string
  word: string
  access: 'workspace' | 'invited'
  guests: boolean
  audio?: number | null
  milestones: { name: string; weeks: number; tasks: string[]; workstreams: { name: string; tasks: string[] }[] }[]
}

/** What the preview shows: each milestone's date and task count, and the starter tasks in all. */
export function planOf(preset: Preset, start: string) {
  const milestones = preset.milestones.map((milestone) => ({
    ...milestone,
    due: start ? new Date(Date.parse(start) + milestone.weeks * 7 * 86_400_000).toISOString().slice(0, 10) : '',
    count: milestone.tasks.length + milestone.workstreams.reduce((sum, stream) => sum + stream.tasks.length, 0),
  }))
  return { milestones, tasks: milestones.reduce((sum, milestone) => sum + milestone.count, 0) }
}
