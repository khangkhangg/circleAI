import { Navigate, useParams, useSearchParams } from 'react-router'
import { useTask } from '@/features/tasks/api/tasks'
import { TasksPage } from '@/features/tasks/pages/TasksPage'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Skeleton } from '../components/states'

/** A task has 1 page. Orbit's page stays for "All fields and attachments" and for links to a comment. */
export function TaskRoute() {
  const { taskId } = useParams()
  const [params] = useSearchParams()
  const { workspace } = useWorkspace()
  const old = params.has('all') || params.has('comment')
  const task = useTask(workspace.id, old ? undefined : taskId)
  if (old || task.isError) return <TasksPage />
  if (!task.data) return <Skeleton />
  return task.data.project_id ? <Navigate to={`/work/${task.data.project_id}/${task.data.id}`} replace /> : <TasksPage />
}
