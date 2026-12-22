import { PenLine } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { formatDate } from '../../lib/text';
import type { Course, HelpCategory } from '../../lib/types';
import { STEPS, labelFor, visibleQuestions, type Answers, type Question, type StepId } from './questions';
import type { CategorySlug } from '../../lib/types';

function display(q: Question, answers: Answers, category: HelpCategory | undefined, courses: Course[]): string | null {
  const v = answers[q.id];
  if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) return null;
  switch (q.type) {
    case 'course': {
      if (v === 'not-listed') return String(answers[`${q.id}Other`] ?? 'Not listed');
      const c = courses.find((x) => x.code === v);
      return c ? `${c.code} — ${c.title}` : String(v);
    }
    case 'issue':
      return category?.issueTypes.find((i) => i.value === v)?.label ?? String(v);
    case 'multi':
      return (v as string[]).map((x) => labelFor(q, x)).join(' · ');
    case 'date':
      return formatDate(String(v));
    case 'choice':
    case 'yesno':
      return labelFor(q, String(v));
    default:
      return String(v);
  }
}

/** Summary of every answer with a "Change" button per step (recognition rather than recall). */
export function ReviewStep({ slug, answers, category, courses, onEdit }: { slug: CategorySlug; answers: Answers; category: HelpCategory | undefined; courses: Course[]; onEdit: (step: number) => void }) {
  return (
    <div className="space-y-4">
      {STEPS.slice(0, 4).map((s, i) => {
        const qs = visibleQuestions(slug, s.id as StepId, answers);
        return (
          <section key={s.id} aria-labelledby={`review-${s.id}`} className="rounded-xl border border-line bg-paper/60 p-5">
            <div className="flex items-center justify-between gap-4">
              <h3 id={`review-${s.id}`} className="font-sans text-sm font-semibold tracking-wide text-ink-subtle uppercase">
                {i + 1}. {s.short}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => onEdit(i)} icon={<PenLine className="size-4" aria-hidden />}>
                Change<span className="sr-only"> {s.short}</span>
              </Button>
            </div>
            <dl className="mt-3 space-y-3">
              {qs.map((q) => {
                const value = display(q, answers, category, courses);
                return (
                  <div key={q.id} className="grid gap-0.5 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-4">
                    <dt className="text-sm text-ink-subtle">{q.label}</dt>
                    <dd className={value ? 'text-ink' : 'text-ink-subtle italic'}>{value ?? 'Not answered'}</dd>
                  </div>
                );
              })}
            </dl>
          </section>
        );
      })}
    </div>
  );
}
