import { ArrowLeft, ArrowRight, Info, MessageSquareText, MousePointerClick, SearchX, Sparkles } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { ErrorState } from '../components/ui/ErrorState';
import { inputClasses } from '../components/ui/Field';
import { Spinner } from '../components/ui/Spinner';
import { useGuide } from '../features/guide/GuideContext';
import { COURSE_RELATED, NOT_COURSE_RELATED, matchCategories, type CategoryMatch, type TreeOption } from '../features/guide/matcher';
import { cn } from '../lib/cn';
import { useReferenceData } from '../lib/ReferenceData';
import type { CategorySlug } from '../lib/types';

type Mode = 'describe' | 'questions';

export function NotSurePage() {
  const [mode, setMode] = useState<Mode>('describe');
  const { loading, error, retry } = useReferenceData();
  const { start } = useGuide();
  const navigate = useNavigate();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const go = (slug: CategorySlug) => {
    start(slug);
    navigate(`/find-help/${slug}?step=1`);
  };

  const modes: { key: Mode; label: string; icon: typeof MessageSquareText }[] = [
    { key: 'describe', label: 'Describe it in my own words', icon: MessageSquareText },
    { key: 'questions', label: 'Answer two quick questions', icon: MousePointerClick },
  ];

  // Arrow-key navigation between tabs (WAI-ARIA tabs pattern).
  const onTabKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + modes.length) % modes.length;
    setMode(modes[next].key);
    tabs.current[next]?.focus();
  };

  return (
    <div className="container-narrow pt-12 sm:pt-16">
      <Link to="/find-help" className="mb-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All categories
      </Link>
      <PageHeader eyebrow="Not sure where to start" title="Let’s work out where this belongs">
        That is completely normal — most students are not sure which office handles what. Pick whichever way feels easier.
      </PageHeader>

      <div role="tablist" aria-label="How would you like to start?" className="mt-10 grid gap-2 rounded-xl border border-line bg-paper-deep/70 p-1.5 sm:grid-cols-2">
        {modes.map((m, i) => (
          <button
            key={m.key}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`${id}-tab-${m.key}`}
            aria-selected={mode === m.key}
            aria-controls={`${id}-panel-${m.key}`}
            tabIndex={mode === m.key ? 0 : -1}
            onClick={() => setMode(m.key)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn(
              'flex min-h-12 items-center justify-center gap-2 rounded-lg px-4 text-[0.95rem] font-semibold transition-all',
              mode === m.key ? 'bg-surface text-primary-800 shadow-sm' : 'text-ink-muted hover:text-ink',
            )}
          >
            <m.icon className="size-4" aria-hidden />
            {m.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${id}-panel-${mode}`} aria-labelledby={`${id}-tab-${mode}`} className="mt-6">
        {error ? (
          <ErrorState error={error} onRetry={retry} />
        ) : loading ? (
          <Spinner label="Loading categories" />
        ) : mode === 'describe' ? (
          <DescribePanel onChoose={go} onSwitch={() => setMode('questions')} />
        ) : (
          <QuestionsPanel onChoose={go} />
        )}
      </div>
    </div>
  );
}

function DescribePanel({ onChoose, onSwitch }: { onChoose: (s: CategorySlug) => void; onSwitch: () => void }) {
  const { categories } = useReferenceData();
  const [text, setText] = useState('');
  const [results, setResults] = useState<CategoryMatch[] | null>(null);
  const [tooShort, setTooShort] = useState(false);
  const resultsRef = useRef<HTMLHeadingElement>(null);

  const suggest = () => {
    if (text.trim().length < 5) {
      setTooShort(true);
      setResults(null);
      return;
    }
    setTooShort(false);
    setResults(matchCategories(text, categories));
    requestAnimationFrame(() => resultsRef.current?.focus());
  };

  return (
    <Card className="p-6 sm:p-8">
      <label htmlFor="describe" className="block text-base font-semibold">
        What is going on?
      </label>
      <p id="describe-hint" className="mt-1 text-sm text-ink-subtle">
        Plain words are perfect, in English or simple Roman Urdu. This is matched on your device and is not saved or sent anywhere.
      </p>
      <textarea
        id="describe"
        rows={4}
        maxLength={500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) suggest();
        }}
        aria-describedby={`describe-hint${tooShort ? ' describe-error' : ''}`}
        aria-invalid={tooShort || undefined}
        placeholder="e.g. the oscilloscope in our lab is not showing anything and my report is due Friday"
        className={cn(inputClasses(tooShort), 'mt-3 resize-y')}
      />
      {tooShort && (
        <p id="describe-error" role="alert" className="mt-2 text-sm font-medium text-danger-700">
          Please write a few words first — even “lab equipment broken” is enough.
        </p>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Phones have no Ctrl key, so the tip only shows on wider screens. */}
        <span className="text-xs text-ink-subtle max-sm:hidden">Tip: press Ctrl + Enter to suggest</span>
        <Button onClick={suggest} icon={<Sparkles className="size-4" aria-hidden />}>
          Suggest a category
        </Button>
      </div>

      {results && (
        <div className="mt-8 border-t border-line pt-6 animate-fade-up">
          <h2 ref={resultsRef} tabIndex={-1} className="font-sans text-base font-semibold outline-none">
            {results.length ? 'Suggested matches' : 'No clear match yet'}
          </h2>
          {results.length ? (
            <>
              <p className="mt-1 flex items-start gap-2 text-sm text-ink-muted">
                <Info className="mt-0.5 size-4 shrink-0 text-primary-600" aria-hidden />
                Suggested from the words you used — not an official university decision. Pick the one that feels right.
              </p>
              <ul className="mt-4 space-y-3">
                {results.map((r, i) => (
                  <li key={r.category.slug}>
                    <div
                      className={cn(
                        'flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center',
                        i === 0 ? 'border-primary-200 bg-primary-50/50' : 'border-line',
                      )}
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-surface text-primary-700 shadow-xs">
                        <CategoryIcon name={r.category.icon} className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold">
                          {r.category.name}
                          {i === 0 && <span className="ml-2 align-middle text-xs font-semibold text-primary-600">Best match</span>}
                        </p>
                        <p className="mt-1 text-sm text-ink-muted">
                          Because you mentioned{' '}
                          {r.matched.map((m, j) => (
                            <span key={m}>
                              <mark className="rounded bg-lavender-100 px-1 text-ink">{m}</mark>
                              {j < r.matched.length - 1 ? ', ' : ''}
                            </span>
                          ))}
                        </p>
                      </div>
                      <Button
                        variant={i === 0 ? 'primary' : 'secondary'}
                        onClick={() => onChoose(r.category.slug)}
                        iconRight={<ArrowRight className="size-4" aria-hidden />}
                      >
                        Continue
                        <span className="sr-only"> with {r.category.name}</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="mt-3 flex flex-col gap-4 rounded-xl border border-dashed border-line-strong p-5 sm:flex-row sm:items-center">
              <SearchX className="size-6 shrink-0 text-ink-subtle" aria-hidden />
              <p className="flex-1 text-ink-muted">
                We could not match those words to a category. Try adding a word like “lab”, “exam” or “login” — or answer two
                quick questions instead.
              </p>
              <Button variant="secondary" onClick={onSwitch}>
                Answer two questions
              </Button>
            </div>
          )}
          <p className="mt-6 text-sm text-ink-muted">
            None of these fit?{' '}
            <button type="button" onClick={() => onChoose('not-sure')} className="font-semibold text-primary-700 underline hover:text-primary-900">
              Continue with general questions
            </button>
          </p>
        </div>
      )}
    </Card>
  );
}

function QuestionsPanel({ onChoose }: { onChoose: (s: CategorySlug) => void }) {
  const [courseRelated, setCourseRelated] = useState<'yes' | 'no' | 'unsure' | null>(null);
  const [choice, setChoice] = useState<TreeOption | null>(null);
  const { categoryBySlug } = useReferenceData();
  const options = courseRelated === 'yes' ? COURSE_RELATED : courseRelated === 'no' ? NOT_COURSE_RELATED : [...COURSE_RELATED, ...NOT_COURSE_RELATED];

  return (
    <Card className="space-y-8 p-6 sm:p-8">
      <fieldset>
        <legend className="text-base font-semibold">1. Is this connected to a specific course?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {([
            ['yes', 'Yes, a course'],
            ['no', 'No'],
            ['unsure', 'I am not sure'],
          ] as const).map(([v, label]) => (
            <RadioPill
              key={v}
              name="course-related"
              checked={courseRelated === v}
              onChange={() => {
                setCourseRelated(v);
                setChoice(null);
              }}
            >
              {label}
            </RadioPill>
          ))}
        </div>
      </fieldset>

      {courseRelated && (
        <fieldset className="animate-fade-up">
          <legend className="text-base font-semibold">2. Which of these is closest?</legend>
          <div className="mt-3 grid gap-2">
            {options.map((o) => (
              <RadioPill key={o.label} name="closest" checked={choice?.label === o.label} onChange={() => setChoice(o)} hint={o.hint}>
                {o.label}
              </RadioPill>
            ))}
          </div>
        </fieldset>
      )}

      {choice && (
        <div className="flex animate-fade-up flex-col gap-4 rounded-xl border border-primary-200 bg-primary-50/60 p-5 sm:flex-row sm:items-center" role="status">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-surface text-primary-700 shadow-xs">
            <CategoryIcon name={categoryBySlug(choice.category)?.icon ?? 'compass'} className="size-5" />
          </span>
          <p className="flex-1 text-ink-muted">
            This sounds like <span className="font-semibold text-ink">{categoryBySlug(choice.category)?.name}</span>.
            <span className="block text-sm">A suggestion, not an official decision — you can change it later.</span>
          </p>
          <Button onClick={() => onChoose(choice.category)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
            Continue
          </Button>
        </div>
      )}
    </Card>
  );
}

function RadioPill({ name, checked, onChange, children, hint }: { name: string; checked: boolean; onChange: () => void; children: string; hint?: string }) {
  return (
    <label
      className={cn(
        'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors',
        'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500',
        checked ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-100' : 'border-line-strong bg-surface hover:border-primary-200',
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="size-4 accent-primary-700" />
      <span>
        <span className="font-medium text-ink">{children}</span>
        {hint && <span className="block text-sm text-ink-subtle">{hint}</span>}
      </span>
    </label>
  );
}
