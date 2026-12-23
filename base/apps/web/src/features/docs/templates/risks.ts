import { createDatabaseProperty, deleteDatabaseProperty, getDatabase, updateDatabaseProperty } from '@orbit/api/generated/sdk.gen'
import type { DatabasePropertyType } from '@orbit/api/generated/types.gen'
import { apiClient } from '@/api/client'
import { setUpMatrix } from './matrix'

const names = (...list: string[]) => ({ options: list.map((name) => ({ name })) })

/** QA-PLAN 6: a table of risks. The Release gate reads it by its title and these column names. */
export async function setUpRisks(workspaceId: string, databaseId: string) {
  const path = { workspace_id: workspaceId, database_id: databaseId }
  const { data } = await getDatabase({ client: apiClient, path, throwOnError: true })
  const title = data!.properties.find((property) => property.type === 'title')
  const tags = data!.properties.find((property) => property.type === 'multi_select')
  await updateDatabaseProperty({ client: apiClient, path: { ...path, property_id: title!.id }, body: { name: 'Risk' }, throwOnError: true })
  if (tags) await deleteDatabaseProperty({ client: apiClient, path: { ...path, property_id: tags.id }, throwOnError: true })
  const add = (name: string, type: DatabasePropertyType, config?: Record<string, unknown>) =>
    createDatabaseProperty({ client: apiClient, path, body: { name, type, config }, throwOnError: true })
  await add('Likelihood', 'select', names('Low', 'Medium', 'High'))
  await add('Impact', 'select', names('Low', 'Medium', 'High'))
  await add('Score', 'number')
  await add('Owner', 'person')
  await add('Mitigation', 'text')
  await add('Status', 'select', names('Open', 'Mitigated', 'Accepted', 'Closed'))
}

/** The columns a doc database template needs once its page exists. */
export const setUpTemplate = (templateId: string, workspaceId: string, databaseId: string) =>
  (templateId === 'risk-register' ? setUpRisks : setUpMatrix)(workspaceId, databaseId)
