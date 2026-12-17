import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { t } from '@/features/circleai/i18n';
import type { Field } from './api';
import { fixedFields, selectClass, type Values } from './answers';

/** One form, for the fill page and for the builder's preview. */
export function FormFields({ fields, values, onChange, disabled }: { fields: Field[]; values: Values; onChange: (id: string, value: string | boolean) => void; disabled?: boolean }) {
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
          </label>
        );
      })}
    </>
  );
}
