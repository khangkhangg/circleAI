import { isTaskVersionConflict } from '@/features/tasks/api/conflicts'

/** A save that lost a version race runs once more on the newest version, so it changes only its own fields. */
export async function saveMerging<T>(send: (version: number) => Promise<T>, version: number, newest: () => Promise<number | undefined>) {
  try {
    return await send(version)
  } catch (error) {
    if (!isTaskVersionConflict(error)) throw error
    const fresh = await newest()
    if (fresh === undefined) throw error
    return send(fresh)
  }
}
