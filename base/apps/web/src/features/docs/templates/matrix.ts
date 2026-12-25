import { createDatabaseProperty, createDatabaseView, getDatabase, updateDatabaseProperty, updateDatabaseView } from '@orbit/api/generated/sdk.gen'
import type { DatabasePropertyType } from '@orbit/api/generated/types.gen'
import { apiClient } from '@/api/client'

export const MATRIX_STATUS = [
  { name: 'Pass', color: 'green', group: 'done' },
  { name: 'Fail', color: 'red', group: 'done' },
  { name: 'Blocked', color: 'orange', group: 'in_progress' },
  { name: 'Not run', color: 'gray', group: 'todo' },
]

const names = (...list: string[]) => ({ options: list.map((name) => ({ name })) })

/** QA-PLAN step 3: shapes a new database into the test matrix (table with a count footer, plus a board by Result). Linked bug is text, because a relation needs a bug database to point at. */
export async function setUpMatrix(workspaceId: string, databaseId: string) {
  const path = { workspace_id: workspaceId, database_id: databaseId }
  const { data } = await getDatabase({ client: apiClient, path, throwOnError: true })
  const detail = data!
  const title = detail.properties.find((property) => property.type === 'title')!
  const tags = detail.properties.find((property) => property.type === 'multi_select')
  await updateDatabaseProperty({ client: apiClient, path: { ...path, property_id: title.id }, body: { name: 'Case' }, throwOnError: true })
  if (tags) await updateDatabaseProperty({ client: apiClient, path: { ...path, property_id: tags.id }, body: { name: 'Platform', config: names('Web', 'iOS', 'Android') }, throwOnError: true })
  const add = async (name: string, type: DatabasePropertyType, config?: Record<string, unknown>) => (await createDatabaseProperty({ client: apiClient, path, body: { name, type, config }, throwOnError: true })).data!
  const feature = await add('Feature', 'select', names())
  const role = await add('Role', 'select', names('Owner', 'Admin', 'Member', 'Guest'))
  const result = await add('Result', 'status', { options: MATRIX_STATUS })
  const build = await add('Build', 'text')
  const runBy = await add('Run by', 'person')
  const evidence = await add('Evidence', 'files')
  const bug = await add('Linked bug', 'text')
  // 7 columns that fit the page width, Result next to the other short ones; the rest stay a click away
  const col = (property: { id: string }, width: number, hidden = false) => ({ property_id: property.id, width, hidden })
  const columns = [
    col(title, 140), col(feature, 100), ...(tags ? [col(tags, 90)] : []), col(role, 76), col(result, 88), col(build, 64), col(bug, 90),
    col(runBy, 120, true), col(evidence, 120, true),
  ]
  const view = detail.views.find((item) => item.type === 'table') ?? detail.views[0]
  if (view) await updateDatabaseView({ client: apiClient, path: { ...path, view_id: view.id }, body: { config: { ...view.config, calculations: { [title.id]: 'count_all' }, columns } }, throwOnError: true })
  // grouping is a board setting, so the groups by Result live in their own view
  await createDatabaseView({ client: apiClient, path, body: { name: 'By result', type: 'board', config: { group_by: result.id } }, throwOnError: true })
}
