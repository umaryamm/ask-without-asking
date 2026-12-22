import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** Accessible disclosure (WAI-ARIA accordion pattern): button + aria-expanded + region. */
export function AccordionItem({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="border-b border-line last:border-b-0">
      <h3 className="font-sans text-base">
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((o) => !o)}
          data-focus-ring="inset"
          className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-ink transition-colors hover:bg-paper/70"
        >
          <span>{title}</span>
          <ChevronDown
            aria-hidden
            className={cn('size-5 shrink-0 text-ink-subtle transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        hidden={!open}
        className="px-5 pb-5 leading-relaxed text-ink-muted"
      >
        {children}
      </div>
    </div>
  );
}

export function Accordion({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('overflow-hidden rounded-xl border border-line bg-surface shadow-xs', className)}>{children}</div>;
}
