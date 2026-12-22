import { CircleCheck } from 'lucide-react';
import { useEffect } from 'react';

/** Small visual confirmation (paired with a screen-reader announcement by the caller). */
export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4" aria-hidden>
      <div className="flex animate-fade-up items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-lg">
        <CircleCheck className="size-4 text-lavender-300" />
        {message}
      </div>
    </div>
  );
}
