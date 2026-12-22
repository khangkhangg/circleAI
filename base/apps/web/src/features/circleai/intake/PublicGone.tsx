import { LockIcon } from '../shell/icons';
import { t } from '@/features/circleai/i18n';

/** The plain page of a public link that gives nothing: closed, wrong link, or sent. Left aligned, in the width of the form. */
export function PublicGone({ title, sentence, noLink }: { title: string; sentence: string; noLink?: boolean }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-3 p-6">
      {noLink ? null : <LockIcon className="text-muted-foreground" />}
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{sentence}</p>
      {noLink ? null : (
        <a href="/" className="text-sm underline">
          {t('Go to the CircleAI home page')}
        </a>
      )}
    </main>
  );
}
