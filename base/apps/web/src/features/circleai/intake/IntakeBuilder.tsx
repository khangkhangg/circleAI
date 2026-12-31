import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { t } from '@/features/circleai/i18n';
import { CloseIcon, LockIcon } from '../shell/icons';
import { PRESETS, emptyDraft, type Draft, type Field, type FieldType, type Form, type FormKind } from './api';
import { fixedFields, selectClass } from './answers';
import { FormFields } from './FormFields';

export interface Channel {
  id: string;
  name: string;
  private: boolean;
}

const KINDS = () => [['bug', t('Bug report')], ['change', t('Change request')], ['question', t('Question')]] as const;
const TYPES = (): [FieldType, string][] => [
  ['text', t('Short text')],
  ['longtext', t('Long text')],
  ['dropdown', t('Dropdown')],
  ['checkbox', t('Checkbox')],
  ['file', t('File')],
  ['number', t('Number')],
  ['date', t('Date')],
  ['email', t('Email')],
  ['note', t('Note')],
];

const toDraft = (form: Form): Draft => ({
  title: form.title, intro: form.intro, kind: form.kind, access: form.access, milestone_id: form.milestone_id,
  post_to: form.post_to, show_email: form.show_email, limit_hour: form.limit_hour, public: form.public, fields: form.fields,
});

const Labeled = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
    <span className="text-muted-foreground">{label}</span>
    {children}
  </label>
);

/** Intake-builder-1440: the form on the left, what a submitter sees on the right. `form` is empty for a new one. */
export function IntakeBuilder({ form, projectName, milestones, channels, isOwner, busy, error, onSave, onToggleClosed, onDelete }: {
  form?: Form;
  projectName: string;
  milestones: { id: string; name: string }[];
  channels: Channel[];
  isOwner: boolean;
  busy: boolean;
  error?: string;
  onSave: (draft: Draft) => void;
  onToggleClosed?: () => void;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => (form ? toDraft(form) : emptyDraft()));
  const [copied, setCopied] = useState(false);
  const [publicCopied, setPublicCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [dragged, setDragged] = useState<number>();
  const set = (changes: Partial<Draft>) => setDraft((old) => ({ ...old, ...changes }));
  const setField = (index: number, changes: Partial<Field>) => set({ fields: draft.fields.map((field, at) => (at === index ? { ...field, ...changes } : field)) });

  return (
    <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
      <form
        className="flex min-w-0 flex-col gap-4 xl:flex-1"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
        }}
      >
        <Labeled label={t('Form name')}>
          <Input value={draft.title} required maxLength={120} onChange={(event) => set({ title: event.target.value })} />
        </Labeled>
        {form ? null : (
          <Labeled label={t('Start from')}>
            <select className={selectClass} value={draft.kind} onChange={(event) => set({ kind: event.target.value as FormKind, fields: PRESETS[event.target.value as FormKind]() })}>
              {KINDS().map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </Labeled>
        )}
        <Labeled label={t('Intro text')}>
          <Textarea value={draft.intro} maxLength={1000} onChange={(event) => set({ intro: event.target.value })} />
        </Labeled>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Labeled label={t('Project')}>
            <Input disabled value={projectName} />
          </Labeled>
          <Labeled label={t('Milestone')}>
            <select className={selectClass} value={draft.milestone_id ?? ''} onChange={(event) => set({ milestone_id: event.target.value || null })}>
              <option value="">{t('No milestone')}</option>
              {milestones.map((milestone) => <option key={milestone.id} value={milestone.id}>{milestone.name}</option>)}
            </select>
          </Labeled>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Labeled label={t('Who can fill it in')}>
            <select className={selectClass} value={draft.access} onChange={(event) => set({ access: event.target.value as Draft['access'] })}>
              <option value="guests">{t('Invited guests')}</option>
              <option value="members">{t('Signed-in members')}</option>
            </select>
          </Labeled>
          <Labeled label={t('Severity maps to')}>
            <Input disabled value={t('Task priority')} />
          </Labeled>
        </div>
        <div className="flex flex-col gap-1">
          <Labeled label={t('Post new tickets to')}>
            <select className={selectClass} value={draft.post_to ?? ''} onChange={(event) => set({ post_to: event.target.value || null })}>
              <option value="">{t('Off')}</option>
              {channels.map((channel) => <option key={channel.id} value={channel.id}>{channel.private ? t('{name} (private)', { name: channel.name }) : `# ${channel.name}`}</option>)}
            </select>
          </Labeled>
          <span className="text-xs text-muted-foreground">{t('One message per ticket. The sender email is not shown in chat.')}</span>
        </div>
        {isOwner && draft.post_to ? (
          <label className="flex min-h-control items-center gap-2 text-sm">
            <Checkbox checked={draft.show_email} onCheckedChange={(on) => set({ show_email: on === true })} />
            {t('Show the sender email in chat')}
          </label>
        ) : null}
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="text-sm text-muted-foreground">{t('Fields')}</legend>
          {fixedFields().map((field) => (
            <p key={field.id} className="flex min-h-row items-center gap-2 border-b border-border text-sm">
              <LockIcon />
              <span className="flex-1">{field.label}</span>
              <span className="text-muted-foreground">{t('Required')}</span>
            </p>
          ))}
          {draft.fields.map((field, index) => (
            <div
              key={field.id}
              className="flex min-w-0 flex-col gap-1 border-b border-border pb-2"
              draggable
              onDragStart={() => setDragged(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragged === undefined || dragged === index) return;
                const moved = [...draft.fields];
                moved.splice(index, 0, ...moved.splice(dragged, 1));
                set({ fields: moved });
                setDragged(undefined);
              }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <svg aria-hidden viewBox="0 0 8 14" className="h-3.5 w-2 shrink-0 cursor-grab fill-current text-muted-foreground">{[2, 7, 12].flatMap((y) => [1.5, 6.5].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1" />))}</svg>
                <Input aria-label={t('Field label')} className="min-h-10 min-w-32 flex-1 basis-32" value={field.label} maxLength={120} onChange={(event) => setField(index, { label: event.target.value })} />
                <select aria-label={t('Field type')} className="min-h-10 w-28 shrink-0 rounded-md border border-control-edge bg-surface px-2 text-sm" value={field.type} onChange={(event) => {
                const type = event.target.value as FieldType
                setField(index, { type, ...(type === 'file' && !field.label.trim() ? { label: t('Attachment') } : {}) })
              }}>
                  {TYPES().map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
                <label className="flex h-10 shrink-0 items-center gap-1 rounded-md bg-hover px-2 text-xs">
                  <Checkbox checked={field.required} onCheckedChange={(on) => setField(index, { required: on === true })} />
                  {t('Required')}
                </label>
                <Button type="button" variant="ghost" size="icon" className="size-6 shrink-0" aria-label={t('Remove field {label}', { label: field.label })} onClick={() => set({ fields: draft.fields.filter((_, at) => at !== index) })}>
                  <CloseIcon />
                </Button>
              </div>
              {field.type === 'dropdown' ? (
                <Input aria-label={t('Choices, separated by commas')} placeholder={t('Choices, separated by commas')} value={field.options.join(', ')} onChange={(event) => setField(index, { options: event.target.value.split(',').map((option) => option.trim()).filter(Boolean) })} />
              ) : null}
              {field.id === 'severity' ? <span className="text-xs text-muted-foreground">{t('Severity sets the priority of the task.')}</span> : null}
            </div>
          ))}
          <Button type="button" variant="outline" className="self-start" onClick={() => set({ fields: [...draft.fields, { id: `f${crypto.randomUUID().slice(0, 8)}`, label: '', type: 'text', required: false, options: [] }] })}>
            {t('Add field')}
          </Button>
        </fieldset>
        {isOwner ? (
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="text-sm text-muted-foreground">{t('Public link')}</legend>
            <label className="flex min-h-control items-center gap-2 text-sm">
              <Checkbox checked={draft.public} onCheckedChange={(on) => set({ public: on === true })} />
              {t('Anyone with the link can send a ticket')}
            </label>
            <span className="text-xs text-muted-foreground">
              {t('Off until you turn it on. Senders confirm their email and pass a captcha that runs in their browser.')}
            </span>
            {form?.public_link && draft.public ? (
              <div className="flex flex-wrap items-center gap-2 rounded-md bg-hover px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate">{form.public_link}</span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    void navigator.clipboard.writeText(`${window.location.origin}${form.public_link}`).then(
                      () => setPublicCopied(true),
                      () => setPublicCopied(false),
                    )
                  }
                >
                  {publicCopied ? t('Link copied') : t('Copy link')}
                </Button>
                <Button type="button" variant="outline" onClick={() => set({ regenerate_link: true })}>
                  {t('New link')}
                </Button>
              </div>
            ) : null}
            {draft.regenerate_link ? (
              <span className="text-xs text-muted-foreground">{t('The old link stops working when you save.')}</span>
            ) : null}
          </fieldset>
        ) : null}
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="text-sm text-muted-foreground">{t('Abuse protection')}</legend>
          <Labeled label={t('Limit per person')}>
            <select className={selectClass} value={draft.limit_hour} onChange={(event) => set({ limit_hour: Number(event.target.value) })}>
              {[1, 5, 10, 20, 60].map((limit) => <option key={limit} value={limit}>{t('{n} per hour', { n: limit })}</option>)}
            </select>
          </Labeled>
        </fieldset>
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy || !draft.title.trim()}>{t('Save form')}</Button>
          {form && onToggleClosed ? <Button type="button" variant="outline" disabled={busy} onClick={onToggleClosed}>{form.closed_at ? t('Open form') : t('Close form')}</Button> : null}
          {form && isOwner && onDelete ? <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirming(true)}>{t('Delete form')}</Button> : null}
        </div>
        {confirming ? (
          <div role="alertdialog" aria-label={t('Delete form')} className="flex flex-col gap-2 rounded-md border border-border p-3 text-sm">
            <p>{t('Delete this form with all its tickets, replies and files? Tasks already made from tickets stay. This cannot be undone.')}</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onDelete}>{t('Delete for good')}</Button>
              <Button type="button" variant="outline" onClick={() => setConfirming(false)}>{t('Cancel')}</Button>
            </div>
          </div>
        ) : null}
      </form>
      <section aria-label={t('Preview')} className="flex min-w-0 flex-col gap-3 xl:w-90 xl:shrink-0">
        <h3 className="text-sm font-medium">{t('Preview')}</h3>
        <div className="flex flex-col gap-3 rounded-md border border-border p-6">
          <h4 className="text-xl font-semibold">{draft.title || t('Form name')}</h4>
          {draft.intro ? <p className="text-sm text-muted-foreground">{draft.intro}</p> : null}
          <FormFields disabled fields={draft.fields} values={{}} onChange={() => undefined} />
          <Button type="button" disabled>{t('Send')}</Button>
        </div>
        {form ? (
          <div className="flex items-center justify-between gap-2 rounded-md bg-hover px-3 py-2 text-sm">
            <span className="truncate">{form.link}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => void navigator.clipboard.writeText(`${window.location.origin}${form.link}`).then(() => setCopied(true), () => setCopied(false))}
            >
              {copied ? t('Link copied') : t('Copy link')}
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
