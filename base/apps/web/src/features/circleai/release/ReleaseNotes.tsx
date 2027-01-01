import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { t } from '@/features/circleai/i18n'
import { cn } from '@/lib/utils'
import { SectionTitle } from '../components/SectionTitle'
import { focusRing } from '../shell/Sidebar'
import { type Note, type NoteEdit, type NoteKind, useNoteAction, useNotes } from './notesApi'

type Lang = 'en' | 'vi'
type Line = { key: number; kind: NoteKind; text_en: string; text_vi: string }
type Form = Omit<NoteEdit, 'items'> & { items: Line[] }

const KINDS: [NoteKind, () => string][] = [
  ['new', () => t('New')], ['improved', () => t('Improved')], ['fixed', () => t('Fixed')], ['security', () => t('Security')],
]
const kindLabel = (kind: NoteKind) => KINDS.find(([id]) => id === kind)?.[1]() ?? kind
const KEY = /\b[A-Z][A-Z0-9]+-\d+\b/
let next = 0

const formOf = (note?: Note): Form => ({
  title_en: note?.title_en ?? '', title_vi: note?.title_vi ?? '', summary_en: note?.summary_en ?? '', summary_vi: note?.summary_vi ?? '',
  image_alt_en: note?.image?.alt_en ?? '', image_alt_vi: note?.image?.alt_vi ?? '',
  items: (note?.items ?? []).map((item) => ({ key: next++, kind: item.kind, text_en: item.text_en, text_vi: item.text_vi })),
})
const bodyOf = (form: Form): NoteEdit => ({ ...form, items: form.items.map(({ kind, text_en, text_vi }) => ({ kind, text_en, text_vi })) })

/** The first reason the note cannot go public yet, or null. */
function blocker(form: Form, note: Note | undefined, privateName: string): string | null {
  if (!note) return t('Save the draft first')
  if (!form.title_en.trim() || !form.summary_en.trim()) return t('Write a title and a summary first')
  if (note.image && !form.image_alt_en.trim()) return t('Add image alt text first')
  const text = [form.title_en, form.summary_en, form.title_vi, form.summary_vi, ...form.items.flatMap((item) => [item.text_en, item.text_vi])].join('\n')
  if (KEY.test(text) || (privateName && text.toLowerCase().includes(privateName.toLowerCase()))) return t('Remove private names and task keys')
  return null
}

function LangButton({ lang, id, set, children }: { lang: Lang; id: Lang; set: (lang: Lang) => void; children: string }) {
  return <Button variant={lang === id ? 'default' : 'outline'} size="sm" aria-pressed={lang === id} onClick={() => set(id)}>{children}</Button>
}

/** R2: the Notes tab of a release, where the lead writes what the public changelog shows. */
export function ReleaseNotes({ projectId, releaseId, releaseName, projectName }: { projectId: string; releaseId: string; releaseName: string; projectName: string }) {
  const list = useNotes(projectId)
  const act = useNoteAction(projectId)
  const note = list.data?.items.find((item) => item.release_id === releaseId)
  const [form, setForm] = useState<Form>(() => formOf(note))
  const [lang, setLang] = useState<Lang>('en')
  const reset = `${note?.id}|${note?.updated_at}|${note?.status}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setForm(formOf(note)) }, [reset, list.isSuccess])

  if (list.isError) return <p role="alert" className="text-sm text-destructive">{t('The release notes could not load.')}</p>
  if (!list.data) return <p className="text-sm text-muted-foreground">{t('Loading')}</p>

  const set = (patch: Partial<Form>) => setForm({ ...form, ...patch })
  const setLine = (key: number, patch: Partial<Line>) => set({ items: form.items.map((line) => (line.key === key ? { ...line, ...patch } : line)) })
  const move = (at: number, by: number) => {
    const items = [...form.items]
    const [line] = items.splice(at, 1)
    items.splice(at + by, 0, line!)
    set({ items })
  }
  const text = (id: 'title' | 'summary' | 'image_alt') => `${id}_${lang}` as 'title_en'
  const shown = (en: string, vi: string) => (lang === 'vi' && vi.trim() ? vi : en)
  const reason = blocker(form, note, projectName)
  const save = () => (note
    ? act.mutateAsync({ method: 'PATCH', rest: `/${note.id}`, body: bodyOf(form) })
    : act.mutateAsync({ method: 'POST', body: { release_id: releaseId, version: releaseName, title_en: form.title_en || releaseName, summary_en: form.summary_en, items: form.items.map(({ kind, text_en }) => ({ kind, text_en })) } }))
  const draft = async () => {
    const created = note ?? (await act.mutateAsync({ method: 'POST', body: { release_id: releaseId, version: releaseName, title_en: form.title_en || releaseName, summary_en: form.summary_en, items: [] } }))
    await act.mutateAsync({ method: 'POST', rest: `/${created.id}/draft-from-tasks`, body: {} })
  }
  const published = note?.status === 'published'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <LangButton lang={lang} id="en" set={setLang}>English</LangButton>
        <LangButton lang={lang} id="vi" set={setLang}>Tiếng Việt</LangButton>
        {note?.missing_vi ? <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{t('Vietnamese shows English')}</span> : null}
        <Button variant="outline" className="ml-auto" disabled={act.isPending} onClick={() => void draft()}>{t('Draft from tasks')}</Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-3" aria-label={t('Edit notes')}>
          <label className="flex flex-col gap-1 text-sm">{t('Title')}
            <Input value={form[text('title')]} onChange={(event) => set({ [text('title')]: event.target.value })} />
          </label>
          <label className="flex flex-col gap-1 text-sm">{t('Summary')}
            <Textarea value={form[text('summary')]} onChange={(event) => set({ [text('summary')]: event.target.value })} />
          </label>
          <ul className="flex flex-col gap-3">
            {form.items.map((line, at) => (
              <li key={line.key} className="flex flex-col gap-2 rounded-md border border-border p-3">
                <div className="flex flex-wrap gap-1" role="group" aria-label={t('Kind')}>
                  {KINDS.map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={line.kind === id} onClick={() => setLine(line.key, { kind: id })}
                      className={cn('rounded-full px-2 py-0.5 text-xs', focusRing, line.kind === id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{label()}</button>
                  ))}
                </div>
                <Input aria-label={t('Line text')} value={line[`text_${lang}`]} onChange={(event) => setLine(line.key, { [`text_${lang}`]: event.target.value })} />
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" disabled={at === 0} onClick={() => move(at, -1)}>{t('Move up')}</Button>
                  <Button variant="ghost" size="sm" disabled={at === form.items.length - 1} onClick={() => move(at, 1)}>{t('Move down')}</Button>
                  <Button variant="ghost" size="sm" onClick={() => set({ items: form.items.filter((other) => other.key !== line.key) })}>{t('Remove')}</Button>
                </div>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="self-start" onClick={() => set({ items: [...form.items, { key: next++, kind: 'new', text_en: '', text_vi: '' }] })}>{t('Add line')}</Button>
          <label className="flex flex-col gap-1 text-sm">{t('Image alt text')}
            <Input value={form[text('image_alt')]} onChange={(event) => set({ [text('image_alt')]: event.target.value })} />
          </label>
        </section>
        <section className="flex min-w-0 flex-col gap-2 rounded-md bg-sunken p-4" aria-label={t('Preview')}>
          <SectionTitle small>{t('Preview')}</SectionTitle>
          <p className="text-base font-semibold">{shown(form.title_en, form.title_vi)}</p>
          <p className="text-sm text-muted-foreground">{shown(form.summary_en, form.summary_vi)}</p>
          <ul className="flex flex-col gap-2 text-sm">
            {form.items.map((line) => (
              <li key={line.key} className="flex gap-2"><span className="rounded-full bg-muted px-2 text-xs">{kindLabel(line.kind)}</span>{shown(line.text_en, line.text_vi)}</li>
            ))}
          </ul>
        </section>
      </div>
      <section className="flex flex-col gap-2" aria-label={t('Before you publish')}>
        <SectionTitle small>{t('Before you publish')}</SectionTitle>
        <p className="text-sm text-muted-foreground">{reason ?? t('Ready to publish')}</p>
        {act.isError ? <p role="alert" className="text-sm text-destructive">{act.error.message}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" disabled={act.isPending} onClick={() => void save()}>{t('Save draft')}</Button>
          {published
            ? <Button variant="outline" disabled={act.isPending} onClick={() => note && void act.mutateAsync({ method: 'POST', rest: `/${note.id}/unpublish` })}>{t('Unpublish')}</Button>
            : <Button disabled={act.isPending || reason !== null} onClick={() => note && void act.mutateAsync({ method: 'POST', rest: `/${note.id}/publish` })}>{t('Publish')}</Button>}
          {published && note ? <a className="text-sm text-primary hover:underline" href={`/changelog/${note.slug}`}>{`/changelog/${note.slug}`}</a> : null}
        </div>
      </section>
    </div>
  )
}
