import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useConversations } from '@/features/chat/api/queries';
import { useProjects } from '@/features/tasks/api/projects';
import { useMilestones } from '@/features/tasks/api/milestones';
import { useWorkspace } from '@/features/workspaces/workspaceContext';
import { t } from '@/features/circleai/i18n';
import { plainFailure } from '../components/failure';
import { EmptyState, LoadFailure, Skeleton } from '../components/states';
import { PlusIcon } from '../shell/icons';
import { cn } from 'cn';
import { useDeleteForm, useForms, useSaveForm } from './api';
import { IntakeBuilder } from './IntakeBuilder';

/** Intake-builder-1440: Project settings, Intake forms. */
export function IntakeFormsCard({ projectId }: { projectId: string }) {
  const { workspace } = useWorkspace();
  const forms = useForms(workspace.id, projectId);
  const save = useSaveForm(workspace.id, projectId);
  const remove = useDeleteForm(workspace.id);
  const projects = useProjects(workspace.id).data ?? [];
  const milestones = useMilestones(workspace.id, projectId).data ?? [];
  const channels = (useConversations().data ?? []).filter((item) => item.kind !== 'dm' && !item.archived).map((item) => ({ id: item.id, name: item.name, private: item.kind === 'private' }));
  const [picked, setPicked] = useState<string>();

  if (forms.isError) return <LoadFailure error={forms.error} onRetry={() => void forms.refetch()} />;
  if (!forms.data) return <Skeleton rows={3} />;
  const { can_manage: manage } = forms.data;
  const list = forms.data.forms;
  const current = picked === 'new' ? undefined : list.find((form) => form.id === picked) ?? (picked ? undefined : list[0]);
  const creating = picked === 'new' || (manage && !list.length);
  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{t('Intake forms')}</h2>
          <p className="text-sm text-muted-foreground">{t('Members and guests file requests here. They land in the Inbox as tickets.')}</p>
        </div>
        {manage ? <Button onClick={() => setPicked('new')}><PlusIcon />{t('New form')}</Button> : null}
      </header>
      {list.length ? (
        <ul className="rounded-md border border-border">
          {list.map((form) => (
            <li key={form.id} className={cn('flex min-h-row flex-wrap items-center gap-x-3 border-b border-border px-3 text-sm last:border-b-0', form.id === current?.id && 'bg-selected')}>
              {manage ? (
                <button type="button" aria-current={form.id === current?.id} className="min-h-control min-w-0 basis-full truncate text-left font-medium sm:basis-0 sm:flex-1" onClick={() => setPicked(form.id)}>{form.title}</button>
              ) : (
                <Link className="min-h-control min-w-0 basis-full truncate font-medium text-primary underline sm:basis-0 sm:flex-1" to={form.link}>{form.title}</Link>
              )}
              <span className="text-muted-foreground">{form.access === 'guests' ? t('Invited guests') : t('Signed-in members')}</span>
              <span className="w-16 text-muted-foreground">{form.closed_at ? t('Closed') : t('Open')}</span>
              <span className="ml-auto text-right text-muted-foreground sm:w-28">{t('{n} this month', { n: form.month })}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {!list.length && !manage ? <EmptyState title={t('No intake forms yet')} sentence={t('The project owner has not made a form yet.')} /> : null}
      {!list.length && manage ? <p className="text-sm text-muted-foreground">{t('No intake forms yet. Make one so clients can send bugs and change requests.')}</p> : null}
      {manage && (creating || current) ? (
        <IntakeBuilder
          key={current?.id ?? 'new'}
          form={creating ? undefined : current}
          projectName={projects.find((project) => project.id === projectId)?.name ?? ''}
          milestones={milestones}
          channels={channels}
          isOwner={workspace.role === 'owner'}
          busy={save.isPending}
          error={save.error ? plainFailure(save.error) : undefined}
          onSave={(draft) => save.mutate({ id: creating ? undefined : current?.id, body: draft }, { onSuccess: (made) => setPicked(made.id ?? current?.id) })}
          onToggleClosed={current ? () => save.mutate({ id: current.id, body: { closed: !current.closed_at } }) : undefined}
          onDelete={current ? () => remove.mutate(current.id, { onSuccess: () => setPicked(undefined) }) : undefined}
        />
      ) : null}
    </section>
  );
}
