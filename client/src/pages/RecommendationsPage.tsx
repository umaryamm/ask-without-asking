import { ArrowLeft, ArrowRight, Check, ClipboardList, Lightbulb, PenLine, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ContactDetails } from '../components/contacts/ContactDetails';
import { VerificationBadge } from '../components/contacts/VerificationBadge';
import { PageHeader } from '../components/layout/PageHeader';
import { Alert } from '../components/ui/Alert';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useAnnounce } from '../components/ui/LiveRegion';
import { Skeleton } from '../components/ui/Spinner';
import { useGuide } from '../features/guide/GuideContext';
import { courseCodeOf } from '../features/guide/questions';
import { isComplete } from '../features/guide/schema';
import { api } from '../lib/api';
import { cn } from '../lib/cn';
import { useReferenceData } from '../lib/ReferenceData';
import type { CategorySlug, ScoredContact, SupportType } from '../lib/types';
import { useAsync } from '../lib/useAsync';

const CONFIDENCE_TEXT: Record<ScoredContact['confidence'], string> = {
  strong: 'Strong match',
  good: 'Good match',
  possible: 'Possible match',
};

export function RecommendationsPage() {
  const { category: slug } = useParams<{ category: CategorySlug }>();
  const { session, chooseContact } = useGuide();
  const { categoryBySlug } = useReferenceData();
  const navigate = useNavigate();
  const announce = useAnnounce();
  const category = categoryBySlug(slug);
  const answers = session.answers;
  const ready = !!slug && session.category === slug && isComplete(slug, answers);

  // Only structured choices are sent. The description stays in the browser.
  const input = {
    category: slug as CategorySlug,
    courseCode: courseCodeOf(answers),
    issueType: typeof answers.issueType === 'string' && answers.issueType ? answers.issueType : undefined,
    supportType: (answers.supportType as SupportType | undefined) || undefined,
  };
  const key = JSON.stringify(input);
  const result = useAsync((signal) => (ready ? api.recommend(input, signal) : Promise.resolve(null)), [key, ready]);

  const headingRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (result.data?.primary) announce(`Suggested first contact: ${result.data.primary.contact.roleLabel}`);
  }, [result.data, announce]);

  const choose = (id: string) => {
    chooseContact(id);
    navigate(`/find-help/${slug}/request`);
  };

  if (!ready) {
    return (
      <div className="container-narrow py-16">
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="A few answers are still missing"
          actions={
            slug && session.category === slug ? (
              <ButtonLink to={`/find-help/${slug}?step=5`}>Review my answers</ButtonLink>
            ) : (
              <ButtonLink to="/find-help">Start the help finder</ButtonLink>
            )
          }
        >
          We suggest contacts based on your answers, so we need those first. Anything you already entered is saved in this tab.
        </EmptyState>
      </div>
    );
  }

  const officeGuess = typeof answers.officeGuess === 'string' ? answers.officeGuess.trim() : '';

  return (
    <div className="container-page pt-10 sm:pt-14">
      <Link
        to={`/find-help/${slug}?step=5`}
        className="mb-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden /> Back to my answers
      </Link>
      <div ref={headingRef}>
        <PageHeader eyebrow={category?.name} title="Here is who can help">
          Based on your answers, this is the person most likely to sort it out — and why.
        </PageHeader>
      </div>

      <div className="mt-10" aria-busy={result.loading}>
        {result.error ? (
          <ErrorState error={result.error} onRetry={result.retry} title="We could not load suggestions" />
        ) : result.loading || !result.data ? (
          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <Skeleton className="h-96" />
            <div className="space-y-4">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          </div>
        ) : !result.data.primary ? (
          <EmptyState
            icon={<Sparkles className="size-6" />}
            title="No contact found for this yet"
            actions={
              <>
                <ButtonLink to="/directory" variant="secondary">Browse the directory</ButtonLink>
                <ButtonLink to={`/find-help?category=${slug}`}>Try another category</ButtonLink>
              </>
            }
          >
            The sample directory does not include anyone for this situation. Your class faculty advisor is usually a safe place to start.
          </EmptyState>
        ) : (
          <div className="animate-fade-up">
            <Alert
              tone="info"
              icon={<Lightbulb className="size-5 text-lavender-700" aria-hidden />}
              className="mb-8 border-lavender-200 bg-lavender-50 text-ink"
              title="Why this suggestion"
            >
              <p className="text-[0.95rem]">{result.data.explanation}</p>
              {officeGuess && (
                <p className="mt-2 text-sm text-ink-muted">
                  You thought “{officeGuess}” might be involved — that is a useful instinct; compare it with the options below.
                </p>
              )}
              <p className="mt-2 text-sm text-ink-subtle">
                A suggestion based on your answers, not an official university decision.
              </p>
            </Alert>

            <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
              <PrimaryCard s={result.data.primary} onChoose={choose} selected={session.contactId === result.data.primary.contact.id} />
              <section aria-labelledby="alt-title">
                <h2 id="alt-title" className="font-sans text-sm font-semibold tracking-wide text-ink-subtle uppercase">
                  {result.data.alternatives.length ? 'Also worth considering' : 'Other options'}
                </h2>
                {result.data.alternatives.length ? (
                  <ul className="mt-4 space-y-4">
                    {result.data.alternatives.map((a) => (
                      <li key={a.contact.id}>
                        <AltCard s={a} onChoose={choose} selected={session.contactId === a.contact.id} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-ink-muted">
                    This was the only strong match. You can also{' '}
                    <Link to="/directory" className="font-semibold text-primary-700 underline">
                      browse the full directory
                    </Link>
                    .
                  </p>
                )}
                <div className="mt-6 rounded-xl border border-line p-5 text-sm text-ink-muted">
                  <p className="font-semibold text-ink">Not quite right?</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink to={`/find-help/${slug}?step=1`} variant="secondary" size="sm" icon={<PenLine className="size-4" aria-hidden />}>
                      Edit my answers
                    </ButtonLink>
                    <ButtonLink to={`/find-help?category=${slug}`} variant="ghost" size="sm">
                      Change category
                    </ButtonLink>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Reasons({ reasons }: { reasons: string[] }) {
  return (
    <ul className="space-y-1.5">
      {reasons.map((r) => (
        <li key={r} className="flex items-start gap-2 text-[0.95rem] text-ink-muted">
          <Check className="mt-1 size-4 shrink-0 text-success-700" aria-hidden strokeWidth={2.5} />
          {r}
        </li>
      ))}
    </ul>
  );
}

function PrimaryCard({ s, onChoose, selected }: { s: ScoredContact; onChoose: (id: string) => void; selected: boolean }) {
  const c = s.contact;
  return (
    <Card className="relative overflow-hidden border-primary-200 p-6 shadow-md sm:p-8">
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-primary-700" />
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-primary-800 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">Best first contact</span>
        <span className="text-xs font-semibold text-primary-600">{CONFIDENCE_TEXT[s.confidence]}</span>
        <VerificationBadge status={c.verificationStatus} />
      </div>
      <h2 className="mt-5 text-2xl font-extrabold">{c.name}</h2>
      <p className="mt-1 text-ink-subtle">
        {c.roleLabel} · {c.department}
      </p>
      <p className="mt-4 leading-relaxed text-ink-muted">{c.description}</p>

      <div className="mt-6 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
        <div>
          <h3 className="font-sans text-sm font-semibold text-ink">Why we suggest them</h3>
          <div className="mt-3">
            <Reasons reasons={s.reasons} />
          </div>
        </div>
        <div>
          <h3 className="font-sans text-sm font-semibold text-ink">How to reach them</h3>
          <div className="mt-3">
            <ContactDetails contact={c} />
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button size="lg" onClick={() => onChoose(c.id)} iconRight={<ArrowRight className="size-5" aria-hidden />}>
          {selected ? 'Continue to my request' : 'Prepare my request'}
        </Button>
        <p className="text-sm text-ink-subtle">Nothing is sent. You will review it first.</p>
      </div>
    </Card>
  );
}

function AltCard({ s, onChoose, selected }: { s: ScoredContact; onChoose: (id: string) => void; selected: boolean }) {
  const c = s.contact;
  return (
    <Card className={cn('p-5', selected && 'border-primary-600 ring-2 ring-primary-100')}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold tracking-wide text-primary-600 uppercase">{c.roleLabel}</span>
        <VerificationBadge status={c.verificationStatus} />
      </div>
      <h3 className="mt-2 text-lg font-bold">{c.name}</h3>
      <div className="mt-3">
        <Reasons reasons={s.reasons.slice(0, 3)} />
      </div>
      <Button variant="secondary" className="mt-4 w-full sm:w-auto" onClick={() => onChoose(c.id)}>
        Prepare request for this contact
      </Button>
    </Card>
  );
}
