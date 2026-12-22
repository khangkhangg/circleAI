import { LockIcon } from '../shell/icons';
import { t } from '@/features/circleai/i18n';

/** The plain page of a public link that gives nothing: closed, wrong link, or sent. Left aligned, in the width of the form. */
export function PublicGone({ title, sentence, done }: { title: string; sentence: string; done?: boolean }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-3 p-6">
      {done ? (
        <svg aria-hidden data-testid="done-icon" viewBox="0 0 24 24" className="size-6 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12l5 5 9-10" />
        </svg>
      ) : (
        <LockIcon className="text-muted-foreground" />
      )}
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{sentence}</p>
      <a href="/" className="text-sm underline">
        {t('Go to the CircleAI home page')}
      </a>
    </main>
  );
}
