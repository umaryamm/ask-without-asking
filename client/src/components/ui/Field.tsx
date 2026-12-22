import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

interface FieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
  /** Render label as a <legend> for radio/checkbox groups. */
  asFieldset?: boolean;
  counter?: ReactNode;
}

/** Label + hint + error wrapper. Ids are wired up for aria-describedby by the caller. */
export function Field({ id, label, hint, error, required, children, asFieldset, counter }: FieldProps) {
  const labelContent = (
    <>
      <span>{label}</span>
      {required ? (
        <span className="ml-2 align-middle text-xs font-medium text-ink-subtle">Required</span>
      ) : (
        <span className="ml-2 align-middle text-xs font-medium text-ink-subtle">Optional</span>
      )}
    </>
  );
  const meta = (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-subtle">
          {hint}
        </p>
      )}
    </>
  );
  const err = error ? (
    <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger-700">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {error}
    </p>
  ) : null;

  if (asFieldset) {
    return (
      <fieldset aria-describedby={describedBy(id, hint, error)}>
        <legend className="text-base font-semibold text-ink">{labelContent}</legend>
        {meta}
        <div className="mt-3">{children}</div>
        {err}
      </fieldset>
    );
  }
  return (
    <div>
      <label htmlFor={id} className="block text-base font-semibold text-ink">
        {labelContent}
      </label>
      {meta}
      <div className="mt-2.5">{children}</div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">{err}</div>
        {counter}
      </div>
    </div>
  );
}

export function describedBy(id: string, hint?: unknown, error?: unknown): string | undefined {
  const ids = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ');
  return ids || undefined;
}

export const inputClasses = (invalid?: boolean) =>
  [
    'block w-full rounded-lg border bg-surface px-4 py-3 text-base text-ink shadow-xs',
    'placeholder:text-ink-subtle/80 transition-colors duration-150',
    'hover:border-primary-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100',
    invalid ? 'border-danger-700/60 bg-danger-50/30' : 'border-line-strong',
  ].join(' ');
