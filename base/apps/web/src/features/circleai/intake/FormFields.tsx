import { cn } from 'cn'
import { buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { t } from '@/features/circleai/i18n'
import { PlusIcon } from '../shell/icons';
import type { Field } from './api';
import { MAX_FILES, type Uploads } from './uploads';
import { fixedFields, selectClass, type Values } from './answers';

/** One form, for the fill page and for the builder's preview. */
export function FormFields({ fields, values, onChange, disabled, errors, uploads }: { fields: Field[]; values: Values; onChange: (id: string, value: string | boolean) => void; disabled?: boolean; errors?: Record<string, string>; uploads?: Uploads }) {
  return (
    <>
      {[...fixedFields(), ...fields].map((field) => {
        const value = values[field.id];
        const label = (
          <span>
            {field.label}
            {field.required ? <span aria-hidden> *</span> : null}
          </span>
        );
        if (field.type === 'note') return <p key={field.id} className="text-sm text-muted-foreground">{field.label}</p>;
        if (field.type === 'file') {
        return (
          <div key={field.id} className="flex flex-col gap-1 text-sm">
            {label}
            <label className={cn(buttonVariants({ variant: 'outline' }), 'w-fit cursor-pointer touch:min-h-11 has-[:focus-visible]:shadow-focus', (disabled || !uploads || uploads.busy) && 'pointer-events-none opacity-50')}>
              <PlusIcon />
              {t('Choose files')}
              <input
                type="file"
                multiple
                className="sr-only"
                aria-label={field.label}
                disabled={disabled || !uploads || uploads.busy}
                onChange={(event) => {
                const chosen = Array.from(event.target.files ?? []);
                event.target.value = '';
                void uploads?.add(chosen);
                }}
              />
            </label>
            <span className="text-xs text-muted-foreground">
              {t('png, jpg, pdf, txt, csv, log. Up to {n} files, 10 MB each.', { n: MAX_FILES })}
            </span>
            {uploads?.files.map((file) => (
              <span key={file.id} className="flex items-center gap-2">
                <span className="min-w-0 truncate">{file.name}</span>
                <button type="button" className="text-xs text-primary underline" onClick={() => uploads.remove(file.id)}>
                  {t('Remove')}
                </button>
              </span>
            ))}
            {uploads?.error ? (
              <span role="alert" className="text-xs text-destructive">
                {uploads.error}
              </span>
            ) : null}
          </div>
        );
      }
      if (field.type === 'checkbox') {
          return (
            <label key={field.id} className="flex min-h-control items-center gap-2 text-sm">
              <Checkbox checked={value === true} disabled={disabled} onCheckedChange={(on) => onChange(field.id, on === true)} />
              {label}
            </label>
          );
        }
        return (
          <label key={field.id} className="flex flex-col gap-1 text-sm">
            {label}
            {field.type === 'longtext' ? (
              <Textarea value={String(value ?? '')} required={field.required} disabled={disabled} maxLength={5000} onChange={(event) => onChange(field.id, event.target.value)} />
            ) : field.type === 'dropdown' ? (
              <select className={selectClass} value={String(value ?? '')} required={field.required} disabled={disabled} onChange={(event) => onChange(field.id, event.target.value)}>
                <option value="">{t('Choose one')}</option>
                {field.options.map((option) => <option key={option}>{option}</option>)}
              </select>
            ) : (
              <Input
                type={field.type === 'text' ? 'text' : field.type}
                value={String(value ?? '')}
                required={field.required}
                disabled={disabled}
                maxLength={field.id === 'title' ? 200 : 300}
                onChange={(event) => onChange(field.id, event.target.value)}
              />
            )}
            {errors?.[field.id] ? (
              <span role="alert" className="text-xs text-destructive">
                {errors[field.id]}
              </span>
            ) : null}
          </label>
        );
      })}
    </>
  );
}
