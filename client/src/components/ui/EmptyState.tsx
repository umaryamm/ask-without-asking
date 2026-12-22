import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function EmptyState({ icon, title, children, actions, className }: { icon: ReactNode; title: string; children?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-surface/60 px-6 py-12 text-center', className)}>
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-lavender-50 text-lavender-700" aria-hidden>
        {icon}
      </div>
      <h2 className="text-lg font-bold">{title}</h2>
      {children && <div className="mt-2 max-w-md text-ink-muted">{children}</div>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
