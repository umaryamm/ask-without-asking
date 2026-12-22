import {
  ArrowRight, Check, Copy, EyeOff, Hand, ListChecks, Lock, MessageSquareText, PenLine, Route, ShieldCheck, UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/layout/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { Skeleton } from '../components/ui/Spinner';
import { ResumeBanner } from '../features/guide/ResumeBanner';
import { useReferenceData } from '../lib/ReferenceData';

const STEPS = [
  { icon: Route, title: 'Choose what it is about', text: 'Pick a category — or tell us you are not sure and we will work it out together.' },
  { icon: ListChecks, title: 'Answer a few short questions', text: 'Only the questions that matter for your situation. Most take a tap, not a paragraph.' },
  { icon: UserRound, title: 'See who to contact, and why', text: 'A suggested first contact with a plain explanation, plus alternatives if it is not quite right.' },
  { icon: PenLine, title: 'Review, edit, send it yourself', text: 'We put your request into clear, respectful words. You stay in control of what is sent.' },
];

export function LandingPage() {
  usePageTitle('Not sure who to ask? Start here');
  return (
    <>
      <Hero />
      <HowItWorks />
      <Categories />
      <Privacy />
    </>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* Soft, quiet backdrop — a single radial wash, no busy gradients */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,var(--color-lavender-100),transparent_70%)]"
      />
      <div className="container-page relative grid items-center gap-14 pt-14 pb-20 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-24 lg:pb-28">
        <div className="animate-fade-up">
          <ResumeBanner className="mb-8" />
          <p className="eyebrow">For NUST SEECS students</p>
          <h1
            id="hero-title"
            className="mt-4 text-[2.6rem] leading-[1.05] font-extrabold tracking-[-0.03em] sm:text-6xl lg:text-[4.1rem]"
          >
            Not sure who to ask?{' '}
            <span className="text-primary-700">Start&nbsp;here.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted sm:text-xl">
            Tell us what is going on. We will help you find the right person and put your request into words.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/find-help" size="lg" iconRight={<ArrowRight className="size-5" aria-hidden />}>
              Find help
            </ButtonLink>
            <ButtonLink to="/#how-it-works" variant="secondary" size="lg">
              How it works
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
            {['No sign-up or CMS ID', 'Nothing is sent for you', 'About three minutes'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="size-4 text-success-700" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <HeroIllustration />
      </div>
    </section>
  );
}

/** A quiet, static preview of the three moments in the guided flow. Decorative. */
function HeroIllustration() {
  return (
    <div
      role="img"
      aria-label="Preview: a student picks Labs, the app suggests the lab engineer, and a polite request is drafted, ready to copy."
      className="relative mx-auto w-full max-w-[30rem] animate-fade-up [animation-delay:120ms] lg:mr-0"
    >
      {/* 1 — the question */}
      <div className="relative z-10 w-[86%] rounded-xl border border-line bg-surface p-5 shadow-md">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink-subtle">
          <span className="grid size-5 place-items-center rounded-full bg-primary-800 text-[0.65rem] text-white">1</span>
          What do you need help with?
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip icon="book-open">Coursework</Chip>
          <Chip icon="flask-conical" selected>
            Labs
          </Chip>
          <Chip icon="laptop">Technical</Chip>
          <Chip icon="compass">Not sure</Chip>
        </div>
      </div>

      {/* 2 — the suggestion */}
      <div className="relative z-20 -mt-3 ml-[10%] w-[86%] rounded-xl border border-line bg-surface p-5 shadow-lg">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink-subtle">
          <span className="grid size-5 place-items-center rounded-full bg-primary-800 text-[0.65rem] text-white">2</span>
          Suggested first contact
        </div>
        <div className="mt-3 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-lavender-100 text-lavender-700">
            <CategoryIcon name="flask-conical" className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-ink">Lab Engineer · Electronics Labs</p>
            <p className="mt-0.5 text-sm text-ink-muted">Your issue is about lab equipment — they look after it.</p>
          </div>
        </div>
      </div>

      {/* 3 — the drafted request */}
      <div className="relative z-30 -mt-3 w-[92%] rounded-xl border border-line bg-surface p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-subtle">
            <span className="grid size-5 place-items-center rounded-full bg-primary-800 text-[0.65rem] text-white">3</span>
            Your request, ready to review
          </div>
          <span className="rounded-full bg-success-50 px-2 py-0.5 text-[0.7rem] font-semibold text-success-700">Not sent</span>
        </div>
        <p className="mt-3 text-sm font-semibold text-ink">Request for assistance: Lab 6 (EE-221)</p>
        <div className="mt-2 space-y-1.5 text-[0.8rem] leading-relaxed text-ink-muted">
          <p>Dear Sir/Ma’am,</p>
          <p>
            During Lab 6, I am facing a problem with the oscilloscope at bench 4. Channel 2 shows no signal
            <span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 animate-pulse bg-primary-600 motion-reduce:animate-none" />
          </p>
        </div>
        <div className="mt-4 flex gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-primary-800 px-3 py-1.5 text-xs font-semibold text-white">
            <Copy className="size-3.5" /> Copy message
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-line-strong px-3 py-1.5 text-xs font-semibold text-primary-800">
            <PenLine className="size-3.5" /> Edit
          </span>
        </div>
      </div>
    </div>
  );
}

function Chip({ icon, children, selected }: { icon: string; children: string; selected?: boolean }) {
  return (
    <span
      className={
        selected
          ? 'inline-flex items-center gap-1.5 rounded-lg border border-primary-600 bg-primary-50 px-3 py-1.5 text-sm font-semibold text-primary-800 ring-2 ring-primary-100'
          : 'inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink-muted'
      }
    >
      <CategoryIcon name={icon} className="size-4" />
      {children}
      {selected && <Check className="size-3.5" />}
    </span>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-24 border-y border-line bg-surface">
      <div className="container-page py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 id="how-title" className="mt-3 text-3xl font-extrabold sm:text-4xl">
            You should not have to figure out <em className="font-extrabold text-primary-700 not-italic">how</em> to ask
            before you can get help.
          </h2>
        </div>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-lg bg-lavender-50 text-lavender-700">
                  <s.icon className="size-5" aria-hidden strokeWidth={1.75} />
                </span>
                <span className="font-display text-sm font-bold text-ink-subtle">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Categories() {
  const { categories, loading, error } = useReferenceData();
  return (
    <section aria-labelledby="cat-title" className="container-page py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <p className="eyebrow">What we can help with</p>
          <h2 id="cat-title" className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Eight starting points, one for “not sure”
          </h2>
        </div>
        <Link
          to="/find-help"
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary-700 hover:text-primary-900 hover:underline"
        >
          Browse all categories <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      {error ? (
        <p className="mt-10 rounded-lg border border-line bg-surface p-5 text-ink-muted">
          Categories could not be loaded right now. You can still{' '}
          <Link className="font-semibold text-primary-700 underline" to="/find-help">
            open the help finder
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-[7.5rem]" />
                </li>
              ))
            : categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    to={c.slug === 'not-sure' ? '/find-help/not-sure' : `/find-help?category=${c.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
                  >
                    <span className="grid size-10 place-items-center rounded-lg bg-primary-50 text-primary-700 transition-colors group-hover:bg-primary-800 group-hover:text-white">
                      <CategoryIcon name={c.icon} className="size-5" />
                    </span>
                    <span className="mt-4 font-display font-bold text-ink">{c.name}</span>
                    <span className="mt-1 text-sm leading-relaxed text-ink-muted">{c.description}</span>
                  </Link>
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}

function Privacy() {
  const points = [
    { icon: Lock, title: 'It stays on your device', text: 'Your description and message never leave this browser tab. Close the tab and they are gone.' },
    { icon: EyeOff, title: 'No account, no CMS ID', text: 'You do not need to sign in or share any ID, phone number or email to prepare a request.' },
    { icon: Hand, title: 'You press send — never us', text: 'We only prepare the message. You decide whether, where and when to send it.' },
  ];
  return (
    <section aria-labelledby="privacy-title" className="container-page">
      <div className="overflow-hidden rounded-2xl bg-primary-900 text-white shadow-lg">
        <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <span className="grid size-12 place-items-center rounded-xl bg-white/10 text-lavender-200">
              <ShieldCheck className="size-6" aria-hidden />
            </span>
            <h2 id="privacy-title" className="mt-5 text-3xl font-extrabold text-white">
              Asking for help should not cost you your privacy.
            </h2>
            <Link
              to="/about#privacy"
              className="mt-6 inline-block min-h-11 py-2 font-semibold text-lavender-200 hover:text-white hover:underline"
            >
              Read exactly what we do with your information{' '}
              <ArrowRight className="inline size-4 align-[-2px]" aria-hidden />
            </Link>
          </div>
          <ul className="grid gap-8 sm:grid-cols-3">
            {points.map((p) => (
              <li key={p.title}>
                <p.icon className="size-5 text-lavender-300" aria-hidden />
                <h3 className="mt-3 font-display text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-primary-100/90">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 px-8 py-6 sm:flex-row sm:items-center sm:px-12">
          <p className="flex items-center gap-2 text-primary-100/90">
            <MessageSquareText className="size-5 text-lavender-300" aria-hidden />
            Ready when you are. It takes about three minutes.
          </p>
          <ButtonLink
            to="/find-help"
            variant="inverse"
            iconRight={<ArrowRight className="size-4" aria-hidden />}
          >
            Find help
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
