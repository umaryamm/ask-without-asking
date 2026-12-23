import {
  ArrowLeft, Check, CircleCheck, ClipboardList, Copy, Hand, Mail, PenLine, RefreshCw, RotateCcw, ShieldCheck, TriangleAlert, Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { VerificationBadge } from '../components/contacts/VerificationBadge';
import { PageHeader } from '../components/layout/PageHeader';
import { Alert } from '../components/ui/Alert';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { inputClasses } from '../components/ui/Field';
import { useAnnounce } from '../components/ui/LiveRegion';
import { Skeleton } from '../components/ui/Spinner';
import { useGuide, type MessageLength } from '../features/guide/GuideContext';
import { buildRequest } from '../features/guide/requestBuilder';
import { isComplete } from '../features/guide/schema';
import { api } from '../lib/api';
import { copyText } from '../lib/clipboard';
import { cn } from '../lib/cn';
import { buildMailto, MAILTO_SAFE_LENGTH } from '../lib/mailto';
import { useReferenceData } from '../lib/ReferenceData';
import { findPlaceholders } from '../lib/text';
import type { CategorySlug, SupportType } from '../lib/types';
import { useAsync } from '../lib/useAsync';

type Status = 'prepared' | 'copied' | 'opened';

export function RequestPage() {
  const { category: slug } = useParams<{ category: CategorySlug }>();
  const { session, setDraft, setSignature, setLength, reset } = useGuide();
  const { courses, categoryBySlug, config } = useReferenceData();
  const navigate = useNavigate();
  const announce = useAnnounce();
  const [status, setStatus] = useState<Status>('prepared');
  const [justCopied, setJustCopied] = useState<'message' | 'subject' | null>(null);
  const [confirm, setConfirm] = useState<null | { kind: 'regenerate' | 'length' | 'reset'; length?: MessageLength }>(null);
  const [shareUsage, setShareUsage] = useState(false);
  const [confirmGaps, setConfirmGaps] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const logged = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const ready = !!slug && session.category === slug && isComplete(slug, session.answers) && !!session.contactId;
  const contactState = useAsync(
    (signal) => (ready && session.contactId ? api.contact(session.contactId, signal) : Promise.resolve(null)),
    [ready, session.contactId],
  );
  const contact = contactState.data ?? null;

  const generated = useMemo(
    () =>
      slug && contact
        ? buildRequest({
            category: slug,
            answers: session.answers,
            contact,
            courses,
            categoryInfo: categoryBySlug(slug),
            signature: session.signature,
            length: session.length,
          })
        : null,
    [slug, contact, session.answers, courses, categoryBySlug, session.signature, session.length],
  );

  // The editor shows the student's edited draft if there is one, otherwise the generated message.
  const subject = session.draft?.subject ?? generated?.subject ?? '';
  const body = session.draft?.body ?? generated?.body ?? '';
  const edited = !!session.draft?.edited;
  const placeholders = findPlaceholders(`${subject}\n${body}`);
  const canEmailDirectly = contact?.verificationStatus === 'verified' && !!contact.email;
  const mailto = buildMailto(subject, body, canEmailDirectly ? contact?.email : undefined);

  // The box grows to fit, so the sign-off at the end is never hidden.
  useLayoutEffect(() => {
    const fit = () => {
      const box = bodyRef.current;
      if (!box) return;
      const y = window.scrollY;
      box.style.height = 'auto';
      box.style.height = `${box.scrollHeight + 2}px`;
      window.scrollTo(0, y);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [body, contact]);

  // The buttons themselves confirm the copy, so nothing covers the message.
  useEffect(() => {
    if (!justCopied) return;
    const t = setTimeout(() => setJustCopied(null), 2600);
    return () => clearTimeout(t);
  }, [justCopied]);

  const onEdit = (patch: { subject?: string; body?: string }) => {
    setDraft({ subject, body, ...patch, edited: true });
    setStatus('prepared');
  };

  const logUsageOnce = useCallback(() => {
    if (!shareUsage || logged.current || !config?.requestLoggingEnabled || !slug) return;
    logged.current = true;
    api
      .logRequest({
        category: slug,
        issueType: (session.answers.issueType as string) || undefined,
        supportType: (session.answers.supportType as SupportType) || undefined,
        contactId: session.contactId ?? undefined,
      })
      .catch(() => undefined); // never block the student on analytics
  }, [shareUsage, config, slug, session.answers, session.contactId]);

  const copy = async (what: 'message' | 'subject') => {
    const ok = await copyText(what === 'message' ? body : subject);
    setCopyFailed(!ok);
    if (ok) {
      const msg = what === 'message' ? 'Message copied. Paste it wherever you want to send it.' : 'Subject copied.';
      setJustCopied(what);
      announce(msg);
      if (what === 'message') setStatus('copied');
      logUsageOnce();
    } else {
      announce('Copying did not work. Select the text and copy it manually.');
    }
  };

  const applyConfirm = () => {
    if (!confirm) return;
    if (confirm.kind === 'regenerate') {
      setDraft(null);
      announce('Message regenerated from your answers.');
    }
    if (confirm.kind === 'length' && confirm.length) {
      setLength(confirm.length);
      setDraft(null);
      announce(`Switched to the ${confirm.length} version.`);
    }
    if (confirm.kind === 'reset') {
      reset();
      navigate('/find-help');
    }
    setConfirm(null);
  };

  const switchLength = (l: MessageLength) => {
    if (l === session.length) return;
    if (edited) setConfirm({ kind: 'length', length: l });
    else {
      setLength(l);
      announce(`Switched to the ${l} version.`);
    }
  };

  if (!ready) {
    return (
      <div className="container-narrow py-16">
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="Your request is not ready yet"
          actions={
            slug && session.category === slug ? (
              <ButtonLink to={`/find-help/${slug}/contacts`}>Choose a contact</ButtonLink>
            ) : (
              <ButtonLink to="/find-help">Start the help finder</ButtonLink>
            )
          }
        >
          We write the request from your answers and the contact you choose. Finish those steps first — nothing you entered is lost.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container-page pt-10 sm:pt-14">
      <Link to={`/find-help/${slug}/contacts`} className="mb-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Back to contacts
      </Link>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <PageHeader eyebrow="Your request" title="Review it, make it yours">
          We have put your answers into a clear, respectful message. Change anything you like.
        </PageHeader>
        <StatusPill status={status} />
      </div>

      {contactState.error ? (
        <div className="mt-10">
          <ErrorState error={contactState.error} onRetry={contactState.retry} title="We could not load the contact" />
        </div>
      ) : !contact || !generated ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Skeleton className="h-[32rem]" />
          <Skeleton className="h-80" />
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* Editor */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/60 px-5 py-3">
              <div role="radiogroup" aria-label="Message length" className="inline-flex rounded-lg border border-line bg-surface p-1">
                {(['standard', 'short'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={session.length === l}
                    onClick={() => switchLength(l)}
                    className={cn(
                      'min-h-9 rounded-md px-3 text-sm font-semibold capitalize transition-colors',
                      session.length === l ? 'bg-primary-800 text-white' : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    {l === 'standard' ? 'Standard' : 'Short'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {edited && (
                  <Button variant="quiet" size="sm" icon={<Undo2 className="size-4" aria-hidden />} onClick={() => setConfirm({ kind: 'regenerate' })}>
                    Restore generated version
                  </Button>
                )}
                <Button
                  variant="quiet"
                  size="sm"
                  icon={<RefreshCw className="size-4" aria-hidden />}
                  onClick={() => (edited ? setConfirm({ kind: 'regenerate' }) : (setDraft(null), announce('Message regenerated from your answers.')))}
                >
                  Regenerate
                </Button>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-7">
              <div>
                <label htmlFor="subject" className="block text-sm font-semibold text-ink">
                  Subject
                </label>
                <input
                  id="subject"
                  value={subject}
                  maxLength={160}
                  onChange={(e) => onEdit({ subject: e.target.value })}
                  className={cn(inputClasses(), 'mt-2 font-semibold')}
                />
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor="body" className="block text-sm font-semibold text-ink">
                    Message
                  </label>
                  {edited && (
                    <span className="flex items-center gap-1 text-xs font-medium text-lavender-700">
                      <PenLine className="size-3.5" aria-hidden /> Edited by you
                    </span>
                  )}
                </div>
                <textarea
                  ref={bodyRef}
                  id="body"
                  value={body}
                  onChange={(e) => onEdit({ body: e.target.value })}
                  rows={18}
                  aria-describedby="control-note"
                  className={cn(inputClasses(), 'mt-2 min-h-[26rem] resize-none overflow-hidden font-sans text-[0.98rem] leading-[1.7]')}
                />
              </div>
              <p id="control-note" className="flex items-start gap-2 text-sm text-ink-muted">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-700" aria-hidden />
                You are in control of the final message. It has only been prepared — it has not been sent to anyone.
              </p>
            </div>
          </Card>

          {/* Sidebar: recipient, sign-off, actions */}
          <div className="space-y-5 lg:sticky lg:top-24">
            <Card className="p-5">
              <h2 className="font-sans text-sm font-semibold tracking-wide text-ink-subtle uppercase">Sending to</h2>
              <p className="mt-2 font-display text-lg font-bold">{contact.name}</p>
              <p className="text-sm text-ink-subtle">{contact.roleLabel}</p>
              <div className="mt-3">
                <VerificationBadge status={contact.verificationStatus} />
              </div>
              {!canEmailDirectly && (
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {contact.verificationStatus === 'demo'
                    ? 'This is a demo directory entry, so we will not fill in an address for you. Add the real recipient in your email app.'
                    : 'Details for this contact are pending verification. Confirm the right address through official university channels.'}
                </p>
              )}
              <Link to={`/find-help/${slug}/contacts`} className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-primary-700 hover:underline">
                Choose a different contact
              </Link>
            </Card>

            <Card className="p-5">
              <h2 className="font-sans text-sm font-semibold tracking-wide text-ink-subtle uppercase">Sign-off</h2>
              <p className="mt-1 text-sm text-ink-muted">Optional. Stays on this device and only appears in your message.</p>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="sig-name" className="block text-sm font-semibold">Your name</label>
                  <input
                    id="sig-name"
                    ref={nameRef}
                    autoComplete="name"
                    value={session.signature.name}
                    maxLength={60}
                    onChange={(e) => setSignature({ ...session.signature, name: e.target.value })}
                    className={cn(inputClasses(), 'mt-1.5 py-2.5')}
                  />
                </div>
                <div>
                  <label htmlFor="sig-class" className="block text-sm font-semibold">Class and section</label>
                  <input
                    id="sig-class"
                    value={session.signature.classSection}
                    maxLength={40}
                    placeholder="e.g. BSCS-14 A"
                    onChange={(e) => setSignature({ ...session.signature, classSection: e.target.value })}
                    className={cn(inputClasses(), 'mt-1.5 py-2.5')}
                  />
                </div>
              </div>
              {edited && (
                <p className="mt-3 text-xs text-ink-subtle">You have edited the message, so update your sign-off in the message directly — or restore the generated version.</p>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="font-sans text-sm font-semibold tracking-wide text-ink-subtle uppercase">Before you send</h2>
              {placeholders.length > 0 ? (
                <Alert tone="warning" className="mt-3" title={`${placeholders.length} ${placeholders.length === 1 ? 'gap' : 'gaps'} to fill in`}>
                  <p>
                    Replace {placeholders.map((p, i) => (<span key={p}><code className="rounded bg-white/70 px-1">{p}</code>{i < placeholders.length - 1 ? ', ' : ''}</span>))}.
                  </p>
                  {!edited && (
                    <button type="button" className="mt-1 font-semibold underline" onClick={() => nameRef.current?.focus()}>
                      Add your sign-off details
                    </button>
                  )}
                </Alert>
              ) : (
                <p className="mt-3 flex items-center gap-2 text-sm text-success-700">
                  <CircleCheck className="size-4" aria-hidden /> No gaps left to fill in.
                </p>
              )}

              <div className="mt-5 space-y-2.5">
                <Button size="lg" className="w-full" icon={justCopied === 'message' ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />} onClick={() => (placeholders.length > 0 ? setConfirmGaps(true) : copy('message'))}>
                  {justCopied === 'message' ? 'Message copied' : 'Copy message'}
                </Button>
                <a
                  href={mailto}
                  onClick={() => {
                    setStatus('opened');
                    announce('Opening your email app. Review the message there and press send yourself.');
                    logUsageOnce();
                  }}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-5 text-[0.95rem] font-semibold text-primary-800 shadow-xs transition-colors hover:border-primary-200 hover:bg-primary-50"
                >
                  <Mail className="size-5" aria-hidden />
                  {canEmailDirectly ? `Open email to ${contact.roleLabel}` : 'Open in my email app'}
                </a>
                <Button variant="ghost" className="w-full" icon={<Copy className="size-4" aria-hidden />} onClick={() => copy('subject')}>
                  {justCopied === 'subject' ? 'Subject copied' : 'Copy subject only'}
                </Button>
              </div>
              {copyFailed && (
                <Alert tone="danger" live className="mt-3" title="Copying is blocked in this browser">
                  Click inside the message, press Ctrl + A to select it, then Ctrl + C to copy.
                </Alert>
              )}
              {mailto.length > MAILTO_SAFE_LENGTH && (
                <p className="mt-3 flex items-start gap-2 text-xs text-warning-700">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  Some email apps shorten long messages opened this way. If anything is cut off, use “Copy message”.
                </p>
              )}
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-subtle">
                <Hand className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                We never send anything automatically. Opening your email app only creates a draft there.
              </p>

              {config?.requestLoggingEnabled && (
                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-line p-3 text-sm text-ink-muted">
                  <input type="checkbox" checked={shareUsage} onChange={(e) => setShareUsage(e.target.checked)} className="mt-0.5 size-4 accent-primary-700" />
                  <span>
                    Share anonymous usage info to help improve this tool — only the category, issue type and contact chosen.
                    Never your message or name.
                  </span>
                </label>
              )}
            </Card>

            <div className="flex flex-wrap gap-2">
              <ButtonLink to={`/find-help/${slug}?step=5`} variant="ghost" size="sm" icon={<PenLine className="size-4" aria-hidden />}>
                Edit my answers
              </ButtonLink>
              <Button variant="quiet" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => setConfirm({ kind: 'reset' })}>
                Start over
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmGaps}
        title={`Copy with ${placeholders.length} ${placeholders.length === 1 ? 'gap' : 'gaps'} left?`}
        cancelLabel="Fill in the gaps"
        confirmLabel="Copy anyway"
        onCancel={() => {
          setConfirmGaps(false);
          // After the dialog closes, go to where the gap can be filled.
          requestAnimationFrame(() => (edited ? bodyRef : nameRef).current?.focus());
        }}
        onConfirm={() => {
          setConfirmGaps(false);
          void copy('message');
        }}
      >
        Your message still contains {placeholders.join(' and ')}.
      </ConfirmDialog>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === 'reset' ? 'Start over?' : 'Replace your edits?'}
        confirmLabel={confirm?.kind === 'reset' ? 'Clear everything' : 'Replace my edits'}
        tone={confirm?.kind === 'reset' ? 'danger' : 'primary'}
        onCancel={() => setConfirm(null)}
        onConfirm={applyConfirm}
      >
        {confirm?.kind === 'reset'
          ? 'This clears your answers and this message. It cannot be undone.'
          : 'You have changed the message yourself. Regenerating will replace your changes with a fresh version from your answers.'}
      </ConfirmDialog>
    </div>
  );
}

function StatusPill({ status }: { status: Status }) {
  const text: Record<Status, string> = {
    prepared: 'Prepared — not sent',
    copied: 'Copied — not sent yet',
    opened: 'Opened in your email app — you press send',
  };
  return (
    <p
      className={cn(
        'inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-4 py-2 text-sm font-semibold lg:self-auto',
        status === 'prepared' ? 'border-line bg-surface text-ink-muted' : 'border-success-700/20 bg-success-50 text-success-700',
      )}
    >
      {status === 'prepared' ? <PenLine className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}
      {text[status]}
    </p>
  );
}
