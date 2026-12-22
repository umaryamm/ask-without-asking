import type { ReactNode } from 'react';
import { useEffect } from 'react';

/** Page title block. Also sets document.title so each page is identifiable (WCAG 2.4.2). */
export function PageHeader({ eyebrow, title, children, docTitle, align = 'left' }: { eyebrow?: string; title: string; children?: ReactNode; docTitle?: string; align?: 'left' | 'center' }) {
  usePageTitle(docTitle ?? title);
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="text-3xl font-extrabold sm:text-[2.6rem] sm:leading-[1.1]">{title}</h1>
      {children && <div className="mt-4 text-lg leading-relaxed text-ink-muted">{children}</div>}
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Ask Without Asking`;
  }, [title]);
}
