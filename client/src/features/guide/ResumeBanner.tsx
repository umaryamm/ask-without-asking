import { ArrowRight, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { useReferenceData } from '../../lib/ReferenceData';
import { useGuide } from './GuideContext';

/** "Continue where you left off" — recognition rather than recall. */
export function ResumeBanner({ className }: { className?: string }) {
  const { session, hasProgress } = useGuide();
  const { categoryBySlug } = useReferenceData();
  if (!hasProgress || !session.category) return null;
  const name = categoryBySlug(session.category)?.name ?? 'your request';
  const to = session.contactId
    ? `/find-help/${session.category}/request`
    : `/find-help/${session.category}?step=${Math.min(session.furthestStep + 1, 5)}`;
  return (
    <Link
      to={to}
      className={cn(
        'group flex items-center gap-3 rounded-xl border border-lavender-200 bg-lavender-50/80 px-4 py-3 text-sm transition-colors hover:border-lavender-300 hover:bg-lavender-100',
        className,
      )}
    >
      <History className="size-5 shrink-0 text-lavender-700" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="font-semibold text-ink">Continue where you left off</span>
        <span className="text-ink-muted"> — {name}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-lavender-700 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
