import { useState } from 'react';
import { useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/features/workspaces/workspaceContext';
import { t } from '@/features/circleai/i18n';
import { EmptyState, LoadFailure, Skeleton, isMissing } from '../components/states';
import { plainFailure } from '../components/failure';
import { useForm, useSubmitTicket } from './api';
import { answersOf, type Values } from './answers';
import { FormFields } from './FormFields';
import { useUploads } from './uploads';

/** Intake-public-form-1440, for a signed-in member: fill the form, get a ticket code. */
export function IntakeFormPage() {
  const { formId = '' } = useParams();
  const { workspace } = useWorkspace();
  const form = useForm(workspace.id, formId);
  const submit = useSubmitTicket(workspace.id, formId);
  const [values, setValues] = useState<Values>({});
  const uploads = useUploads(`/ai/workspaces/${workspace.id}/intake/${formId}/files`);

  if (form.isError) return isMissing(form.error) ? <EmptyState title={t('This form does not exist')} sentence={t('The link may be wrong, or the form was taken down.')} /> : <LoadFailure error={form.error} onRetry={() => void form.refetch()} />;
  if (!form.data) return <Skeleton rows={4} />;
  if (form.data.closed_at) return <EmptyState locked title={t('This form is closed')} sentence={t('It is not taking tickets right now. Try again later or write to the project owner.')} />;
  if (submit.data) return <EmptyState title={t('Sent')} sentence={t('Your ticket is {code}. The project team reads it in their Inbox.', { code: submit.data.code })} />;

  const data = form.data;
  const send = () => submit.mutate({ title: String(values.title ?? ''), description: String(values.description ?? ''), answers: answersOf(data.fields, values), files: uploads.files.map((file) => file.id) });
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">{data.title}</h1>
      {data.intro ? <p className="text-sm text-muted-foreground">{data.intro}</p> : null}
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <FormFields fields={data.fields} uploads={uploads} values={values} onChange={(id, value) => setValues((old) => ({ ...old, [id]: value }))} />
        {submit.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(submit.error)}</p> : null}
        <Button type="submit" disabled={submit.isPending}>{t('Send')}</Button>
      </form>
    </main>
  );
}
