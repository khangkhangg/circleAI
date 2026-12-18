import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { t } from '@/features/circleai/i18n';
import { EmptyState, Skeleton } from '../components/states';
import { answersOf, type Values } from './answers';
import { solve } from './altcha';
import { publicChallenge, publicForm, publicSend, type PublicForm } from './api';
import { FormFields } from './FormFields';

const inputClass = 'min-h-control rounded-md border border-control-edge bg-surface px-3 text-sm';

/**
 * Intake-public-form-1440 and 390: anyone with the link sends a ticket. It asks the service for the form only, so no project data
 * reaches this page, and it solves the captcha in the browser while the visitor types.
 */
export function PublicFormPage() {
  const { slug = '' } = useParams();
  const [form, setForm] = useState<PublicForm | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [values, setValues] = useState<Values>({});
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [proof, setProof] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const prove = () => {
    setProof(null);
    void publicChallenge(slug).then(solve).then(setProof, () => setProof(null));
  };
  useEffect(() => {
    publicForm(slug).then(
      (found) => {
        setForm(found);
        if (!found.closed) prove();
      },
      (reason: Error) => setFailed(reason.message),
    );
    // the challenge is fetched once per visit, and again after each send
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (failed) return <EmptyState title={t('This form does not exist')} sentence={t('The link may be wrong, or the owner turned it off.')} />;
  if (!form) return <Skeleton rows={4} />;
  if (form.closed) return <EmptyState locked title={t('This form is closed')} sentence={t('It is not taking reports right now.')} />;
  if (code) {
    return (
      <EmptyState
        title={t('Thank you')}
        sentence={t('Report {code} is received. Check your email to confirm your address, then follow the status link in that mail.', { code })}
      />
    );
  }

  const send = () => {
    setBusy(true);
    setError(null);
    publicSend(slug, {
      title: String(values.title ?? ''),
      description: String(values.description ?? ''),
      answers: answersOf(form.fields, values),
      email,
      name,
      website,
      altcha: proof,
    }).then(
      (sent) => setCode(sent.code),
      (reason: Error) => {
        setError(reason.message);
        setBusy(false);
        prove();
      },
    );
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">{form.title}</h1>
      {form.intro ? <p className="text-sm text-muted-foreground">{form.intro}</p> : null}
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <FormFields
          fields={form.fields}
          values={values}
          onChange={(id, value) => setValues((old) => ({ ...old, [id]: value }))}
        />
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">{t('Your name')}</span>
          <input className={inputClass} value={name} maxLength={100} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">
            {t('Your email')} <span aria-hidden>*</span>
          </span>
          <input className={inputClass} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <span className="text-xs text-muted-foreground">{t('We confirm it by link and use it only to write back.')}</span>
        </label>
        {/* the honeypot: a field no person sees, so a filled value is a robot */}
        <input
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          name="website"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
        <p className="text-sm text-muted-foreground" role="status">
          {proof ? t('Verified, you are not a robot') : t('Checking that you are not a robot')}
        </p>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy || !proof}>
          {t('Send report')}
        </Button>
        <p className="text-xs text-muted-foreground">
          {t('The owner of this form keeps your answers for 90 days. Ask them to delete your data at any time.')}
        </p>
      </form>
    </main>
  );
}
