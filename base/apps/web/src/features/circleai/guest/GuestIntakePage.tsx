import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { t } from '@/features/circleai/i18n';
import { answersOf, type Values } from '../intake/answers';
import type { Form } from '../intake/api';
import { FormFields } from '../intake/FormFields';
import { PublicGone } from '../intake/PublicGone';
import { useUploads } from '../intake/uploads';
import { EmptyState, Skeleton } from '../components/states';

const call = async <T,>(url: string, body?: unknown): Promise<T> => {
  const response = await fetch(url, body === undefined ? undefined
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? t('Not sent. Try again.'));
  return data as T;
};

/** An invited guest files a ticket from the shared project, through the link they were given and without a sign-in. */
export function GuestIntakePage() {
  const { token = '', formId = '' } = useParams();
  const base = `/ai/guest/${token}/intake/${formId}`;
  const found = useQuery({ queryKey: ['circleai', 'guest', token, 'intake', formId], queryFn: () => call<Form>(base), retry: false });
  const uploads = useUploads(`${base}/files`);
  const [values, setValues] = useState<Values>({});
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (found.isError) return <PublicGone title={t('This form does not exist')} sentence={t('The link may be wrong, or the form was taken down.')} />;
  if (!found.data) return <Skeleton rows={4} />;
  const form = found.data;
  if (form.closed_at) return <EmptyState locked title={t('This form is closed')} sentence={t('It is not taking reports right now.')} />;
  if (code) {
    return <EmptyState title={t('Thank you')} sentence={t('Your ticket is {code}. The project team reads it in their Inbox.', { code })} action={<Link to={`/guest/${token}`} className="text-sm underline">{t('Back to the project')}</Link>} />;
  }
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">{form.title}</h1>
      {form.intro ? <p className="text-sm text-muted-foreground">{form.intro}</p> : null}
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          call<{ code: string }>(base, {
            title: String(values.title ?? ''),
            description: String(values.description ?? ''),
            answers: answersOf(form.fields, values),
            files: uploads.files.map((file) => file.id),
          }).then(
            (sent) => setCode(sent.code),
            (reason: Error) => {
              setError(reason.message);
              setBusy(false);
            },
          );
        }}
      >
        <FormFields fields={form.fields} values={values} uploads={uploads} onChange={(id, value) => setValues((old) => ({ ...old, [id]: value }))} />
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy}>{t('Send')}</Button>
      </form>
    </main>
  );
}
