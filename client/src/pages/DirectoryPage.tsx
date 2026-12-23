import { Funnel, PenLine, Search, SearchX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ContactCard } from '../components/contacts/ContactCard';
import { PageHeader } from '../components/layout/PageHeader';
import { Alert } from '../components/ui/Alert';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { inputClasses } from '../components/ui/Field';
import { Skeleton } from '../components/ui/Spinner';
import { useGuide } from '../features/guide/GuideContext';
import { api } from '../lib/api';
import { cn } from '../lib/cn';
import { useReferenceData } from '../lib/ReferenceData';
import { ROLE_OPTIONS, type CategorySlug, type Contact, type ContactRole } from '../lib/types';
import { useAsync } from '../lib/useAsync';

/** Filters live in the URL, so results survive refresh and can be shared. */
export function DirectoryPage() {
  const [params, setParams] = useSearchParams();
  const { categories } = useReferenceData();
  const { startForContact } = useGuide();
  const navigate = useNavigate();
  const q = params.get('q') ?? '';
  const category = (params.get('category') as CategorySlug | null) ?? undefined;
  const department = params.get('department') ?? undefined;
  const role = (params.get('role') as ContactRole | null) ?? undefined;
  const [text, setText] = useState(q);

  // Read the live URL (not a render-time copy) so a debounced search never
  // overwrites a filter the student chose in the meantime.
  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  // Debounce typing so we do not search on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() !== q) update({ q: text.trim() || undefined });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const departments = useAsync((signal) => api.departments(signal), []);
  const results = useAsync((signal) => api.contacts({ q: q || undefined, category, department, role }, signal), [q, category, department, role]);
  const activeFilters = [q, category, department, role].filter(Boolean).length;

  /** Uses the category being browsed when the contact covers it, otherwise their main one. */
  const prepareFor = (c: Contact) => {
    const slug = category && c.categories.includes(category) ? category : c.categories[0];
    startForContact(slug, { id: c.id, name: c.name, courses: c.courses, categories: c.categories });
    navigate(`/find-help/${slug}?step=1`);
  };

  const clearAll = () => {
    setText('');
    setParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="container-page pt-8">
      <PageHeader eyebrow="Help directory" title="Find the right person or office">
        Search by course, office or problem — for example “wifi”, “CS-250” or “transcript”.
      </PageHeader>

      <div className="mt-6 rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-4 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <label htmlFor="dir-q" className="text-sm font-semibold">Search</label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-subtle" aria-hidden />
              <input
                id="dir-q"
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Course, office, or what you need"
                className={cn(inputClasses(), 'pl-11')}
                maxLength={80}
              />
            </div>
          </div>
          <div>
            <label htmlFor="dir-dept" className="text-sm font-semibold">Department</label>
            <select id="dir-dept" value={department ?? ''} onChange={(e) => update({ department: e.target.value || undefined })} className={cn(inputClasses(), 'mt-1.5')}>
              <option value="">All departments</option>
              {(departments.data ?? []).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dir-role" className="text-sm font-semibold">Type of contact</label>
            <select id="dir-role" value={role ?? ''} onChange={(e) => update({ role: e.target.value || undefined })} className={cn(inputClasses(), 'mt-1.5')}>
              <option value="">All types</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
        </form>

        <fieldset className="mt-4">
          <legend className="flex items-center gap-1.5 text-sm font-semibold">
            <Funnel className="size-4 text-ink-subtle" aria-hidden /> Help category
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[{ slug: undefined, shortName: 'All' }, ...categories.filter((c) => c.slug !== 'not-sure')].map((c) => {
              const active = category === c.slug;
              return (
                <button
                  key={c.shortName}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ category: c.slug })}
                  className={cn(
                    'min-h-10 rounded-full border px-4 text-sm font-medium transition-colors',
                    active ? 'border-primary-700 bg-primary-800 text-white' : 'border-line-strong bg-surface text-ink-muted hover:border-primary-200 hover:text-ink',
                  )}
                >
                  {c.shortName}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted" aria-live="polite" aria-atomic="true">
          {results.loading ? 'Searching…' : results.data ? `${results.data.length} ${results.data.length === 1 ? 'contact' : 'contacts'} found` : ''}
        </p>
        {activeFilters > 0 && (
          <Button variant="quiet" size="sm" onClick={clearAll} icon={<X className="size-4" aria-hidden />}>
            Clear search and filters
          </Button>
        )}
      </div>

      {/* Below the filters, and only with results, so a "no match" message is visible without scrolling. */}
      {!!results.data?.length && (
        <Alert tone="info" className="mt-4 max-w-3xl" title="This directory contains sample entries">
          Contacts are labelled <strong>Demo contact</strong> or <strong>Information pending verification</strong>. They show how
          the app works and are not real staff. Always confirm details through official university channels.
        </Alert>
      )}

      <div className="mt-4">
        {results.error ? (
          <ErrorState error={results.error} onRetry={results.retry} title="We could not search the directory" />
        ) : results.loading && !results.data ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-72" />)}
          </div>
        ) : results.data && results.data.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="No contacts match that search"
            actions={
              <>
                <Button variant="secondary" onClick={clearAll}>Clear search and filters</Button>
                <ButtonLink to="/find-help/not-sure">Help me find the right person</ButtonLink>
              </>
            }
          >
            Try a shorter or different word — like “lab” instead of “oscilloscope bench 4” — or let the guided finder work it out.
          </EmptyState>
        ) : (
          <ul className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-3', results.loading && 'opacity-60 transition-opacity')}>
            {results.data?.map((c) => (
              <li key={c.id}>
                <ContactCard
                  contact={c}
                  footer={
                    <Button
                      variant="secondary"
                      className="w-full"
                      icon={<PenLine className="size-4" aria-hidden />}
                      aria-label={`Prepare a request for ${c.name}`}
                      onClick={() => prepareFor(c)}
                    >
                      Prepare a request
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
