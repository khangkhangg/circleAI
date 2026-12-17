import { Link } from 'react-router';
import { cn } from 'cn';
import { t } from '@/features/circleai/i18n';
import { useWorkspace } from '@/features/workspaces/workspaceContext';
import { projectSettingsGroups, projectSettingsPath, type ProjectSettingsSection } from '../projectSettingsNav';

/** The sections of a project's settings, on the left of the page. The CircleAI shell's sidebar has no project settings area. */
export function ProjectSettingsRail({ projectId, section }: { projectId: string; section?: string }) {
  const { workspace } = useWorkspace();
  return (
    <nav aria-label={t('Project settings')} className="sticky top-0 flex w-56 shrink-0 flex-col gap-4 self-start px-4 pt-10">
      {projectSettingsGroups(workspace).map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <h2 className="px-2 text-xs font-medium text-muted-foreground">{group.label}</h2>
          {group.items.map((item) => (
            <Link
              key={item.section}
              to={projectSettingsPath(projectId, item.section as ProjectSettingsSection)}
              aria-current={item.section === section ? 'page' : undefined}
              className={cn('flex min-h-control items-center gap-2 rounded-md px-2 text-sm hover:bg-hover', item.section === section && 'bg-selected font-medium')}
            >
              <item.icon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
