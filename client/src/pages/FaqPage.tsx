import { ArrowRight, MessageCircleQuestion } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Accordion, AccordionItem } from '../components/ui/Accordion';
import { ButtonLink } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Spinner';
import { api } from '../lib/api';
import type { Faq } from '../lib/types';
import { useAsync } from '../lib/useAsync';

const TOPICS: { key: Faq['topic']; title: string }[] = [
  { key: 'contacts', title: 'Who to contact' },
  { key: 'privacy', title: 'Privacy and your information' },
  { key: 'using-the-app', title: 'Using Ask Without Asking' },
];

export function FaqPage() {
  const faqs = useAsync((signal) => api.faqs(signal), []);
  return (
    <div className="container-narrow pt-12 sm:pt-16">
      <PageHeader eyebrow="FAQ" title="Questions students often have">
        Short, honest answers. If yours is not here, the guided finder is a good place to start.
      </PageHeader>

      <div className="mt-10 space-y-10">
        {faqs.error ? (
          <ErrorState error={faqs.error} onRetry={faqs.retry} title="We could not load the FAQ" />
        ) : faqs.loading ? (
          <Skeleton className="h-96" />
        ) : (
          TOPICS.map((t) => {
            const items = (faqs.data ?? []).filter((f) => f.topic === t.key);
            if (!items.length) return null;
            return (
              <section key={t.key} aria-labelledby={`faq-${t.key}`}>
                <h2 id={`faq-${t.key}`} className="mb-4 text-xl font-bold">{t.title}</h2>
                <Accordion>
                  {items.map((f) => (
                    <AccordionItem key={f.id} title={f.question}>
                      <p>{f.answer}</p>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            );
          })
        )}
      </div>

      <div className="mt-12 flex flex-col items-start gap-4 rounded-xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
        <MessageCircleQuestion className="size-8 shrink-0 text-lavender-700" aria-hidden strokeWidth={1.5} />
        <p className="flex-1 text-ink-muted">
          <span className="font-semibold text-ink">Still unsure who to ask?</span> Describe it in your own words and we will
          suggest where to start.
        </p>
        <ButtonLink to="/find-help/not-sure" iconRight={<ArrowRight className="size-4" aria-hidden />}>
          Help me start
        </ButtonLink>
      </div>
    </div>
  );
}
