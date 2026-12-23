import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { t } from '@/features/circleai/i18n'
import { useCreatePage } from '../api/pages'
import { setUpTemplate } from './risks'
import { startingMarkdown, titleFor } from './pendingTemplate'
import type { DocTemplate } from './templates'

/** Makes a new page (a database for a database template) from a template and opens it. */
export function useCreateFromTemplate(workspaceId: string) {
  const createPage = useCreatePage(workspaceId)
  const navigate = useNavigate()
  // mutateAsync, so the page still opens when the palette that started it has closed
  return async (template: DocTemplate, teamspaceId?: string) => {
    if (createPage.isPending) return
    try {
      const created = await createPage.mutateAsync({ title: titleFor(template), ...(teamspaceId ? { teamspace_id: teamspaceId } : {}), ...(template.database ? { kind: 'database' as const } : {}) })
      if (template.markdown) startingMarkdown(created.id, template.markdown)
      if (template.database) await setUpTemplate(template.id, workspaceId, created.id).catch(() => toast.error(t('The matrix columns could not be added. Try again.')))
      void navigate(`/docs/${created.id}`)
    } catch {
      toast.error('Could not create the page. Try again.')
    }
  }
}
