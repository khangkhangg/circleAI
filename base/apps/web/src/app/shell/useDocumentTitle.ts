import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { t } from '@/features/circleai/i18n'

/** The page name for a path: the part after /projects/:id/ for a project page, else the first part. Unknown paths have no name. */
export function pageName(pathname: string) {
  const parts = pathname.split('/').filter(Boolean)
  const key = parts[0] === 'projects' && parts[2] ? parts[2] : parts[0]
  const names: Record<string, string> = {
    inbox: t('Inbox'), 'my-tasks': t('My tasks'), tasks: t('Tasks'), work: t('Work'), notes: t('Notes'), docs: t('Docs'), objectives: t('Objectives'), 'my-okrs': t('My OKRs'),
    roadmap: t('Roadmap'), decisions: t('Decisions'), release: t('Release'), activity: t('Activity'), projects: t('Projects'), templates: t('Templates'), settings: t('Settings'),
    login: t('Sign in'), register: t('Create account'), recovery: t('Account recovery'), setup: t('Set up'), intake: t('Intake'), ask: t('Ask'), insights: t('Insights'), reports: t('Reports'),
  }
  return key ? names[key] : undefined
}

/** The browser tab title: the page name, then CircleAI. */
export function useDocumentTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const name = pageName(pathname)
    document.title = name ? `${name} · CircleAI` : 'CircleAI'
  }, [pathname])
}
