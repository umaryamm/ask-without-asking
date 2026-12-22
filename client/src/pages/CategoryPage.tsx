import { ArrowRight, Check, CircleAlert } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Spinner';
import { useGuide } from '../features/guide/GuideContext';
import { ResumeBanner } from '../features/guide/ResumeBanner';
import { cn } from '../lib/cn';
import { useReferenceData } from '../lib/ReferenceData';
import type { CategorySlug } from '../lib/types';

/**
 * Category selection. Cards are a native radio group (arrow keys move between
 * them), so selecting is reversible and nothing happens until "Continue".
 */
export function CategoryPage() {
  const { categories, loading, error, retry, categoryBySlug } = useReferenceData();
  const { session, start } = useGuide();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const preselect = (params.get('category') as CategorySlug | null) ?? session.category;
  const [picked, setSelected] = useState<CategorySlug | null>(null);
  // A pick on this page wins; otherwise pre-select from the link or the saved session.
  const selected = picked ?? preselect;
  const [showError, setShowError] = useState(false);
  const groupRef = useRef<HTMLFieldSetElement>(null);

  const choose = (slug: CategorySlug) => {
    setSelected(slug);
    setShowError(false);
  };

  const proceed = () => {
    if (!selected) {
      setShowError(true);
      groupRef.current?.querySelector<HTMLInputElement>('input')?.focus();
      return;
    }
    if (selected === 'not-sure') return navigate('/find-help/not-sure');
    start(selected);
    navigate(`/find-help/${selected}?step=1`);
  };

  const selectedCat = categoryBySlug(selected ?? undefined);

  return (
    <div className="container-page pt-12 pb-8 sm:pt-16">
      <ResumeBanner className="mb-8 max-w-2xl" />
      <PageHeader eyebrow="Find help" title="What do you need help with?">
        Choose the closest match. It does not have to be perfect — you can change it later, and “Not sure” is always
        a fine answer.
      </PageHeader>

      <div className="mt-10">
        {error ? (
          <ErrorState error={error} onRetry={retry} title="We could not load the help categories" />
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : (
          <fieldset ref={groupRef} aria-describedby={showError ? 'category-error' : undefined}>
            <legend className="sr-only">Help category</legend>
            {showError && (
              <p id="category-error" role="alert" className="mb-4 flex items-center gap-2 font-medium text-danger-700">
                <CircleAlert className="size-4" aria-hidden /> Please choose a category to continue — or pick “Other / Not sure”.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => {
                const isSel = selected === c.slug;
                return (
                  <label
                    key={c.slug}
                    className={cn(
                      'group relative flex min-h-48 cursor-pointer flex-col rounded-xl border bg-surface p-5 shadow-xs transition-all duration-200',
                      'hover:-translate-y-0.5 hover:shadow-md has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500',
                      isSel ? 'border-primary-600 ring-4 ring-primary-100' : 'border-line hover:border-primary-200',
                      c.slug === 'not-sure' && !isSel && 'border-dashed bg-paper',
                    )}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={c.slug}
                      checked={isSel}
                      onChange={() => choose(c.slug)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), proceed())}
                      className="sr-only"
                    />
                    <span className="flex items-start justify-between">
                      <span
                        className={cn(
                          'grid size-11 place-items-center rounded-lg transition-colors',
                          isSel ? 'bg-primary-800 text-white' : 'bg-primary-50 text-primary-700',
                        )}
                      >
                        <CategoryIcon name={c.icon} className="size-5" />
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          'grid size-6 place-items-center rounded-full border transition-all',
                          isSel ? 'border-primary-700 bg-primary-700 text-white' : 'border-line-strong bg-surface text-transparent',
                        )}
                      >
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                    </span>
                    <span className="mt-4 font-display text-[1.05rem] leading-snug font-bold text-ink">{c.name}</span>
                    <span className="mt-1.5 text-sm leading-relaxed text-ink-muted">{c.description}</span>
                    <span className="mt-3 text-xs leading-relaxed text-ink-subtle">
                      <span className="font-semibold">For example:</span> {c.covers[0].toLowerCase()}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </div>

      {/* Sticky action bar keeps the primary action within reach on small screens (Fitts's law). */}
      {!loading && !error && (
        <div className="sticky bottom-0 z-20 -mx-5 mt-8 border-t border-line bg-paper/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
          <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-ink-muted">
              {selectedCat ? (
                <>
                  Selected: <span className="font-semibold text-ink">{selectedCat.name}</span>
                </>
              ) : (
                'Nothing selected yet'
              )}
            </p>
            <Button size="lg" onClick={proceed} iconRight={<ArrowRight className="size-5" aria-hidden />}>
              {selected === 'not-sure' ? 'Help me figure it out' : 'Continue'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
