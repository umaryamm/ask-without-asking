import { Suspense, useEffect, useRef } from 'react';
import { Spinner } from '../ui/Spinner';
import { Outlet, useLocation } from 'react-router-dom';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/**
 * App shell. On every page change we scroll to the top and move focus to the
 * main region so keyboard and screen-reader users start at the new content.
 */
export function Layout() {
  const { pathname, hash } = useLocation();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    if (hash) {
      // The page may still be loading, so wait (up to 5 seconds) for the section to appear.
      const id = hash.slice(1);
      const deadline = Date.now() + 5000;
      const timer = setInterval(() => {
        const target = document.getElementById(id);
        target?.scrollIntoView();
        if (target || Date.now() > deadline) clearInterval(timer);
      }, 50);
      return () => clearInterval(timer);
    }
    if (isFirst) return;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary-800 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main" ref={main} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<div className="container-page py-20"><Spinner label="Loading page" /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
