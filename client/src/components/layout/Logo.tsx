import { Link } from 'react-router-dom';

export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--color-primary-800)" />
      <path
        d="M9 12.5a5 5 0 0 1 5-5h4a5 5 0 0 1 0 10h-2.5L11 21v-4.1A5 5 0 0 1 9 12.5Z"
        fill="none"
        stroke="var(--color-lavender-200)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="21.5" cy="22.5" r="2.5" fill="var(--color-lavender-400)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5 rounded-lg py-1" aria-label="Ask Without Asking — home">
      <LogoMark />
      <span className="font-display text-[1.05rem] leading-none font-extrabold tracking-tight text-ink">
        Ask Without Asking
      </span>
    </Link>
  );
}
