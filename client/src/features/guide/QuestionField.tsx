import { Check } from 'lucide-react';
import type { FieldErrors, UseFormRegister, UseFormWatch } from 'react-hook-form';
import { describedBy, Field, inputClasses } from '../../components/ui/Field';
import { cn } from '../../lib/cn';
import { formatDateLong } from '../../lib/text';
import type { Course, HelpCategory } from '../../lib/types';
import type { Answers, Option, Question } from './questions';

interface Props {
  question: Question;
  register: UseFormRegister<Answers>;
  watch: UseFormWatch<Answers>;
  errors: FieldErrors<Answers>;
  category: HelpCategory | undefined;
  courses: Course[];
}

const errorOf = (errors: FieldErrors<Answers>, id: string) => {
  const e = errors[id];
  return e && 'message' in e ? (e.message as string | undefined) : undefined;
};

/** Renders one question with the right control. All controls are native inputs. */
export function QuestionField({ question: q, register, watch, errors, category, courses }: Props) {
  const id = `q-${q.id}`;
  const error = errorOf(errors, q.id);
  const aria = { 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy(id, q.hint, error) };

  switch (q.type) {
    case 'course': {
      const list = q.labCoursesOnly ? courses.filter((c) => c.hasLab) : courses;
      const otherId = `${q.id}Other`;
      const otherError = errorOf(errors, otherId);
      const value = watch(q.id);
      return (
        <div className="space-y-4">
          <Field id={id} label={q.label} hint={q.hint ?? 'Sample course list — your real course may differ.'} error={error} required={q.required}>
            <select id={id} {...register(q.id)} {...aria} className={cn(inputClasses(!!error), 'appearance-none bg-[length:1.1rem] bg-[right_0.9rem_center] bg-no-repeat pr-10')} style={{ backgroundImage: CHEVRON }}>
              <option value="">Choose a course…</option>
              {list.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.title}
                </option>
              ))}
              <option value="not-listed">My course is not listed</option>
            </select>
          </Field>
          {value === 'not-listed' && (
            <div className="animate-fade-up">
              <Field id={`q-${otherId}`} label="What is the course called?" error={otherError} required>
                <input
                  id={`q-${otherId}`}
                  type="text"
                  maxLength={80}
                  placeholder="e.g. Probability & Statistics"
                  {...register(otherId)}
                  aria-invalid={otherError ? true : undefined}
                  aria-describedby={describedBy(`q-${otherId}`, undefined, otherError)}
                  className={inputClasses(!!otherError)}
                />
              </Field>
            </div>
          )}
        </div>
      );
    }

    case 'issue':
    case 'choice':
    case 'yesno': {
      const options: Option[] =
        q.type === 'issue' ? (category?.issueTypes ?? []).map((i) => ({ value: i.value, label: i.label })) : (q.options ?? []);
      const compact = q.type === 'yesno';
      return (
        <Field id={id} label={q.label} hint={q.hint} error={error} required={q.required} asFieldset>
          <div className={cn('grid gap-2.5', compact ? 'grid-cols-2 sm:max-w-sm' : options.length > 3 ? 'sm:grid-cols-2' : '')}>
            {options.map((o) => (
              <label
                key={o.value}
                className={cn(
                  'group flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border bg-surface px-4 py-3 transition-all duration-150',
                  'hover:border-primary-200 hover:bg-primary-50/40',
                  'has-[:checked]:border-primary-600 has-[:checked]:bg-primary-50 has-[:checked]:ring-2 has-[:checked]:ring-primary-100',
                  'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500',
                  error ? 'border-danger-700/50' : 'border-line-strong',
                )}
              >
                <input type="radio" value={o.value} {...register(q.id)} className="peer sr-only" aria-invalid={error ? true : undefined} />
                <span
                  aria-hidden
                  className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-line-strong transition-colors peer-checked:border-primary-700 peer-checked:bg-primary-700 [&>span]:opacity-0 peer-checked:[&>span]:opacity-100"
                >
                  <span className="size-2 rounded-full bg-white" />
                </span>
                <span className="text-[0.95rem] leading-snug font-medium text-ink">
                  {o.label}
                  {o.hint && <span className="block text-sm font-normal text-ink-subtle">{o.hint}</span>}
                </span>
              </label>
            ))}
          </div>
        </Field>
      );
    }

    case 'multi':
      return (
        <Field id={id} label={q.label} hint={q.hint} error={error} required={q.required} asFieldset>
          <div className="flex flex-wrap gap-2.5">
            {(q.options ?? []).map((o) => (
              <label
                key={o.value}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-[0.95rem] font-medium text-ink transition-all',
                  'hover:border-primary-200',
                  'has-[:checked]:border-primary-600 has-[:checked]:bg-primary-50 has-[:checked]:text-primary-900',
                  'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500',
                )}
              >
                <input type="checkbox" value={o.value} {...register(q.id)} className="peer sr-only" />
                <span
                  aria-hidden
                  className="grid size-5 shrink-0 place-items-center rounded-[5px] border-2 border-line-strong text-transparent transition-colors peer-checked:border-primary-700 peer-checked:bg-primary-700 peer-checked:text-white"
                >
                  <Check className="size-3" strokeWidth={3.5} />
                </span>
                {o.label}
              </label>
            ))}
          </div>
        </Field>
      );

    case 'textarea': {
      const value = (watch(q.id) as string | undefined) ?? '';
      const max = q.maxLength ?? 600;
      return (
        <Field
          id={id}
          label={q.label}
          hint={q.hint}
          error={error}
          required={q.required}
          counter={
            <p className={cn('mt-2 shrink-0 text-xs tabular-nums', value.length > max * 0.9 ? 'text-warning-700' : 'text-ink-subtle')} aria-hidden>
              {value.length}/{max}
            </p>
          }
        >
          <textarea id={id} rows={4} maxLength={max} placeholder={q.placeholder} {...register(q.id)} {...aria} className={cn(inputClasses(!!error), 'min-h-28 resize-y')} />
        </Field>
      );
    }

    case 'date': {
      const chosen = formatDateLong(watch(q.id) as string | undefined);
      return (
        <Field id={id} label={q.label} hint={q.hint} error={error} required={q.required}>
          <input id={id} type="date" {...register(q.id)} {...aria} className={cn(inputClasses(!!error), 'sm:max-w-xs')} />
          <p className="mt-2 text-sm font-medium text-ink" aria-live="polite">
            {chosen && `You chose ${chosen}`}
          </p>
        </Field>
      );
    }

    case 'text':
    default:
      return (
        <Field id={id} label={q.label} hint={q.hint} error={error} required={q.required}>
          <input id={id} type="text" maxLength={q.maxLength} placeholder={q.placeholder} autoComplete="off" {...register(q.id)} {...aria} className={inputClasses(!!error)} />
        </Field>
      );
  }
}

const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235f6580' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";
