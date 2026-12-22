import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'neutral' | 'primary' | 'lavender' | 'success' | 'warning' | 'danger';

const TONES: Record<Tone, string> = {
  neutral: 'bg-paper-deep text-ink-muted border-line',
  primary: 'bg-primary-50 text-primary-700 border-primary-100',
  lavender: 'bg-lavender-50 text-lavender-700 border-lavender-200',
  success: 'bg-success-50 text-success-700 border-success-700/15',
  warning: 'bg-warning-50 text-warning-700 border-warning-700/15',
  danger: 'bg-danger-50 text-danger-700 border-danger-700/15',
};

export function Badge({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold', TONES[tone], className)}>
      {icon}
      {children}
    </span>
  );
}
