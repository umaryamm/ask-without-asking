import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'info' | 'success' | 'warning' | 'danger';

const STYLES: Record<Tone, { box: string; icon: ReactNode }> = {
  info: { box: 'bg-primary-50 border-primary-100 text-primary-900', icon: <Info className="size-5 text-primary-600" aria-hidden /> },
  success: { box: 'bg-success-50 border-success-700/15 text-success-700', icon: <CircleCheck className="size-5" aria-hidden /> },
  warning: { box: 'bg-warning-50 border-warning-700/15 text-warning-700', icon: <TriangleAlert className="size-5" aria-hidden /> },
  danger: { box: 'bg-danger-50 border-danger-700/15 text-danger-700', icon: <CircleAlert className="size-5" aria-hidden /> },
};

interface AlertProps {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
  /** Announce to screen readers when it appears. */
  live?: boolean;
  icon?: ReactNode;
}

export function Alert({ tone = 'info', title, children, action, className, live, icon }: AlertProps) {
  const s = STYLES[tone];
  return (
    <div
      role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}
      className={cn('flex gap-3 rounded-lg border px-4 py-3.5 text-sm', s.box, className)}
    >
      <span className="mt-0.5 shrink-0">{icon ?? s.icon}</span>
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="leading-relaxed [&_a]:underline">{children}</div>}
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
