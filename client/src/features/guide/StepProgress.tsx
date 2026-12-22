import { Check } from 'lucide-react';
import { cn } from '../../lib/cn';
import { STEPS } from './questions';

/**
 * Progress indicator. Visited steps are links so students can jump back
 * (user control), future steps are not (error prevention).
 */
export function StepProgress({ current, furthest, onJump }: { current: number; furthest: number; onJump: (i: number) => void }) {
  const pct = Math.round(((current + 1) / STEPS.length) * 100);
  return (
    <nav aria-label="Progress">
      {/* Compact version for small screens */}
      <div className="sm:hidden">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold text-ink">
            Step {current + 1} of {STEPS.length} · {STEPS[current].short}
          </span>
          <span className="text-ink-subtle">{pct}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full rounded-full bg-primary-700 transition-[width] duration-500 ease-out" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ol className="hidden items-center sm:flex">
        {STEPS.map((s, i) => {
          const done = i < current || (i <= furthest && i !== current);
          const reachable = i <= furthest && i !== current;
          const isCurrent = i === current;
          const content = (
            <>
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors',
                  isCurrent && 'border-primary-700 bg-primary-700 text-white',
                  !isCurrent && done && 'border-primary-700 bg-surface text-primary-700',
                  !isCurrent && !done && 'border-line-strong bg-surface text-ink-subtle',
                )}
                aria-hidden
              >
                {done && !isCurrent ? <Check className="size-4" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn('text-sm font-semibold whitespace-nowrap', isCurrent ? 'text-ink' : done ? 'text-ink-muted' : 'text-ink-subtle')}>
                {s.short}
                <span className="sr-only">{isCurrent ? ' (current step)' : done ? ' (completed)' : ' (not started)'}</span>
              </span>
            </>
          );
          return (
            <li key={s.id} className="flex flex-1 items-center last:flex-none" aria-current={isCurrent ? 'step' : undefined}>
              {reachable ? (
                <button type="button" onClick={() => onJump(i)} className="flex min-h-11 items-center gap-2 rounded-lg pr-2 hover:[&>span:last-child]:text-primary-700 hover:[&>span:last-child]:underline">
                  {content}
                </button>
              ) : (
                <span className="flex min-h-11 items-center gap-2 pr-2">{content}</span>
              )}
              {i < STEPS.length - 1 && (
                <span aria-hidden className={cn('mx-2 h-0.5 flex-1 rounded-full', i < Math.max(current, furthest) ? 'bg-primary-700/60' : 'bg-line')} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
