import { RefreshCw, WifiOff } from 'lucide-react';
import type { ApiError } from '../../lib/api';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

/** Friendly network / server failure state with a retry. Never shows raw technical errors. */
export function ErrorState({ error, onRetry, title }: { error: ApiError; onRetry: () => void; title?: string }) {
  return (
    <EmptyState
      icon={<WifiOff className="size-6" />}
      title={title ?? 'We could not load this right now'}
      actions={
        <Button variant="secondary" icon={<RefreshCw className="size-4" aria-hidden />} onClick={onRetry}>
          Try again
        </Button>
      }
    >
      <p role="alert">{error.message}</p>
      <p className="mt-2 text-sm text-ink-subtle">Your answers are saved in this tab, so nothing is lost.</p>
    </EmptyState>
  );
}
