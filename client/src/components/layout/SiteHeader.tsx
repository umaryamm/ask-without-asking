import { Menu, Type, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { useTextSize } from '../../lib/preferences';
import { ButtonLink } from '../ui/Button';
import { Logo } from './Logo';

const NAV = [
  { to: '/find-help', label: 'Find help' },
  { to: '/directory', label: 'Help directory' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about', label: 'About & privacy' },
];

function TextSizeToggle({ className }: { className?: string }) {
  const { size, toggle } = useTextSize();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={size === 'large'}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors',
        size === 'large'
          ? 'border-primary-200 bg-primary-50 text-primary-800'
          : 'border-transparent text-ink-muted hover:bg-paper-deep hover:text-ink',
        className,
      )}
    >
      <Type className="size-4" aria-hidden />
      Larger text
    </button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative inline-flex min-h-11 items-center rounded-lg px-3 text-[0.95rem] font-medium transition-colors',
      isActive ? 'text-primary-800' : 'text-ink-muted hover:text-ink hover:bg-paper-deep',
      isActive && 'after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary-700',
    );

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkClass} end={n.to === '/'}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <TextSizeToggle />
          <ButtonLink to="/find-help" size="sm" className="min-h-11 px-4">
            Start here
          </ButtonLink>
        </div>

        <button
          ref={menuButton}
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg text-ink hover:bg-paper-deep lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="animate-fade-in border-t border-line bg-paper lg:hidden">
          <nav aria-label="Main" className="container-page flex flex-col gap-1 py-4">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-12 items-center rounded-lg px-4 text-base font-medium',
                    isActive ? 'bg-primary-50 text-primary-800' : 'text-ink hover:bg-paper-deep',
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-4">
              <TextSizeToggle />
              <ButtonLink to="/find-help" size="sm" className="min-h-11" onClick={() => setOpen(false)}>
                Start here
              </ButtonLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
