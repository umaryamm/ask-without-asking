import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, FilePenLine, Lock, RotateCcw, SearchX, UserRoundSearch } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../components/layout/PageHeader';
import { Alert } from '../components/ui/Alert';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useAnnounce } from '../components/ui/LiveRegion';
import { Skeleton } from '../components/ui/Spinner';
import { useGuide } from '../features/guide/GuideContext';
import { QuestionField } from '../features/guide/QuestionField';
import { STEPS, courseCodeOf, questionsFor, stepTitle, visibleQuestions, type Answers, type StepId } from '../features/guide/questions';
import { ReviewStep } from '../features/guide/ReviewStep';
import { buildStepSchema, firstIncompleteStep } from '../features/guide/schema';
import { StepProgress } from '../features/guide/StepProgress';
import { useReferenceData } from '../lib/ReferenceData';
import type { CategorySlug } from '../lib/types';

const REVIEW = 4;

export function QuestionnairePage() {
  const { category: slug } = useParams<{ category: CategorySlug }>();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const announce = useAnnounce();
  const { categoryBySlug, loading, error, retry } = useReferenceData();
  const { session, start, setAnswers, reset, chooseContact, clearPreferredContact } = useGuide();
  const [confirmReset, setConfirmReset] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const category = categoryBySlug(slug);

  // Deep links (or switching category) start a session for this category.
  useEffect(() => {
    if (slug && category && session.category !== slug) start(slug);
  }, [slug, category, session.category, start]);

  // Step lives in the URL so the browser back button works as expected.
  const requested = Math.max(1, Number(params.get('step')) || 1) - 1;
  const step = Math.min(requested, session.furthestStep, REVIEW);
  const meta = STEPS[step];
  const title = stepTitle(step, category?.slug);
  usePageTitle(category ? `${title} — ${category.shortName}` : 'Guided questions');

  useEffect(() => {
    if (requested !== step) setParams({ step: String(step + 1) }, { replace: true });
  }, [requested, step, setParams]);

  // Move focus to the step heading and announce progress when the step changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    announce(`Step ${step + 1} of ${STEPS.length}: ${title}`);
  }, [step, title, announce]);

  const goTo = (i: number) => setParams({ step: String(i + 1) });

  if (error) {
    return (
      <div className="container-narrow py-16">
        <ErrorState error={error} onRetry={retry} />
      </div>
    );
  }
  if (loading) {
    return (
      <div className="container-narrow space-y-6 py-16">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (!slug || !category) {
    return (
      <div className="container-narrow py-16">
        <EmptyState
          icon={<SearchX className="size-6" />}
          title="We could not find that help category"
          actions={<ButtonLink to="/find-help">Choose a category</ButtonLink>}
        >
          The link may be out of date. Pick the closest category and continue from there.
        </EmptyState>
      </div>
    );
  }

  // Wait one tick while a new session starts so old answers never leak into this category.
  if (session.category !== slug) return null;

  // Skip the suggestion only while the chosen contact still fits the answers.
  const preferred = session.preferredContact;
  const course = courseCodeOf(session.answers);
  const usePreferred = !!preferred && (preferred.courses.length === 0 || (!!course && preferred.courses.includes(course)));

  return (
    <div className="container-narrow pt-10 pb-8 sm:pt-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-primary-50 text-primary-700">
            <CategoryIcon name={category.icon} className="size-5" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">Getting help with</p>
            <p className="font-display font-bold text-ink">{category.name}</p>
          </div>
        </div>
        <Link to={`/find-help?category=${slug}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-700 hover:underline">
          Change category
        </Link>
      </div>

      <div className="mt-8">
        <StepProgress current={step} furthest={session.furthestStep} onJump={goTo} />
      </div>

      <Card className="mt-8 p-6 sm:p-9">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold outline-none sm:text-[1.9rem]">
          {title}
        </h1>
        <p className="mt-2 text-ink-muted">{meta.intro}</p>

        {preferred && (
          <Alert
            className="mt-6"
            title={`Preparing a request for ${preferred.name}`}
            action={
              <Button size="sm" variant="secondary" onClick={clearPreferredContact}>
                Suggest a contact for me instead
              </Button>
            }
          >
            {step === REVIEW && !usePreferred
              ? 'This contact does not cover the course you chose, so we will suggest someone else.'
              : 'You chose this contact in the directory.'}
          </Alert>
        )}

        {slug === 'general' && step === 0 && (
          <Alert tone="warning" className="mt-6" title="In danger, or need help right now?">
            Do not wait for a reply to a message. Contact campus security or emergency services directly, or speak to someone
            you trust right away.
          </Alert>
        )}

        {step === REVIEW ? (
          <ReviewPanel
            slug={slug}
            onEdit={goTo}
            contactChosen={usePreferred}
            onContinue={() => {
              if (usePreferred && preferred) {
                chooseContact(preferred.id);
                navigate(`/find-help/${slug}/request`);
              } else navigate(`/find-help/${slug}/contacts`);
            }}
            onBack={() => goTo(3)}
          />
        ) : (
          <StepForm
            key={`${slug}-${step}`}
            slug={slug}
            stepIndex={step}
            onBack={(values) => {
              setAnswers(values);
              if (step === 0) navigate(`/find-help?category=${slug}`);
              else goTo(step - 1);
            }}
            onNext={(values) => {
              setAnswers(values, step + 1);
              goTo(step + 1);
            }}
          />
        )}
      </Card>

      <div className="mt-6 flex flex-col items-start justify-between gap-3 text-sm text-ink-subtle sm:flex-row sm:items-center">
        <p className="flex items-start gap-2 sm:max-w-md">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
          What you type here stays in this browser tab. Only your category, course, issue and type of help are sent, to find a
          contact.
        </p>
        <Button variant="quiet" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => setConfirmReset(true)}>
          Start over
        </Button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Start over?"
        confirmLabel="Clear my answers"
        tone="danger"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          reset();
          setConfirmReset(false);
          navigate('/find-help');
        }}
      >
        This clears every answer and any message you prepared. It cannot be undone.
      </ConfirmDialog>
    </div>
  );

}

function ReviewPanel({ slug, onEdit, contactChosen, onContinue, onBack }: { slug: CategorySlug; onEdit: (i: number) => void; contactChosen: boolean; onContinue: () => void; onBack: () => void }) {
    const { session } = useGuide();
    const { categoryBySlug, courses } = useReferenceData();
    const category = categoryBySlug(slug);
    const incomplete = firstIncompleteStep(slug, session.answers);
    return (
      <div className="mt-8">
        {incomplete !== null && (
          <Alert
            tone="warning"
            className="mb-6"
            live
            title="One step still needs an answer"
            action={
              <Button size="sm" variant="secondary" onClick={() => onEdit(incomplete)}>
                Go to “{STEPS[incomplete].short}”
              </Button>
            }
          >
            We need a little more information before we can suggest a contact.
          </Alert>
        )}
        <ReviewStep slug={slug} answers={session.answers} category={category} courses={courses} onEdit={onEdit} />
        <NavBar
          onBack={onBack}
          backLabel="Back"
          next={
            <Button size="lg" onClick={onContinue} disabled={incomplete !== null} iconRight={contactChosen ? <FilePenLine className="size-5" aria-hidden /> : <UserRoundSearch className="size-5" aria-hidden />}>
              {contactChosen ? 'Prepare my request' : 'Find the right contact'}
            </Button>
          }
        />
      </div>
    );
  }

function StepForm({ slug, stepIndex, onBack, onNext }: { slug: CategorySlug; stepIndex: number; onBack: (v: Answers) => void; onNext: (v: Answers) => void }) {
  const { session } = useGuide();
  const { categoryBySlug, courses } = useReferenceData();
  const stepId = STEPS[stepIndex].id as StepId;
  const category = categoryBySlug(slug);

  const defaults = useMemo(() => {
    const d: Answers = {};
    for (const q of questionsFor(slug, stepId)) {
      d[q.id] = session.answers[q.id] ?? (q.type === 'multi' ? [] : '');
      if (q.type === 'course') d[`${q.id}Other`] = session.answers[`${q.id}Other`] ?? '';
    }
    return d;
    // Defaults are read once per step mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, stepId]);

  // The schema depends on what is visible, which depends on the answers.
  const resolver: Resolver<Answers> = (values, ctx, opts) =>
    (zodResolver(buildStepSchema(slug, stepId, { ...session.answers, ...values }) as never) as Resolver<Answers>)(values, ctx, opts);

  const { register, handleSubmit, watch, getValues, formState } = useForm<Answers>({
    defaultValues: defaults,
    resolver,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });

  // watch() re-renders on change so conditional questions appear immediately.
  // eslint-disable-next-line react-hooks/incompatible-library
  const values = watch();
  const visible = visibleQuestions(slug, stepId, { ...session.answers, ...values });
  const errorCount = Object.keys(formState.errors).length;

  /** Hidden questions are cleared so stale answers never end up in the message. */
  const clean = (v: Answers): Answers => {
    const out: Answers = { ...v };
    const visibleIds = new Set(visible.map((q) => q.id));
    for (const q of questionsFor(slug, stepId)) {
      if (!visibleIds.has(q.id)) {
        out[q.id] = undefined;
        if (q.type === 'course') out[`${q.id}Other`] = undefined;
      } else if (q.type === 'course' && v[q.id] !== 'not-listed') {
        out[`${q.id}Other`] = undefined;
      }
    }
    return out;
  };

  return (
    <form onSubmit={handleSubmit((v) => onNext(clean(v)))} noValidate className="mt-8">
      {formState.isSubmitted && errorCount > 0 && (
        <Alert tone="danger" live className="mb-6" title={errorCount === 1 ? 'One answer needs your attention' : `${errorCount} answers need your attention`}>
          The highlighted {errorCount === 1 ? 'question explains' : 'questions explain'} what is missing. Nothing you entered has been lost.
        </Alert>
      )}
      <div className="space-y-8">
        {visible.map((q) => (
          <div key={q.id} className="animate-fade-in">
            <QuestionField question={q} register={register} watch={watch} errors={formState.errors} category={category} courses={courses} />
          </div>
        ))}
      </div>
      <NavBar
        onBack={() => onBack(clean(getValues()))}
        backLabel={stepIndex === 0 ? 'Categories' : 'Back'}
        next={
          <Button type="submit" size="lg" iconRight={<ArrowRight className="size-5" aria-hidden />}>
            {stepIndex === 3 ? 'Review answers' : 'Continue'}
          </Button>
        }
      />
    </form>
  );
}

/** Back on the left, primary action on the right — same place on every step. */
function NavBar({ onBack, backLabel, next }: { onBack: () => void; backLabel: string; next: React.ReactNode }) {
  return (
    <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
      <Button variant="secondary" size="lg" onClick={onBack} icon={<ArrowLeft className="size-5" aria-hidden />}>
        {backLabel}
      </Button>
      {next}
    </div>
  );
}
