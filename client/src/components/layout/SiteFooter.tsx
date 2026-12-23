import { Link } from 'react-router-dom';
import { LogoMark } from './Logo';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-paper-deep/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="font-display font-extrabold">Ask Without Asking</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            A student HCI project for NUST SEECS. Not an official university service and not affiliated with or endorsed
            by NUST. Directory entries are labelled demo samples.
          </p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <h2 className="font-sans text-sm font-semibold text-ink">Use the app</h2>
          <ul className="mt-3 space-y-1">
            <li><Link className="inline-flex min-h-10 items-center text-ink-muted hover:text-ink hover:underline" to="/find-help">Find help</Link></li>
            <li><Link className="inline-flex min-h-10 items-center text-ink-muted hover:text-ink hover:underline" to="/find-help/not-sure">Not sure where to start</Link></li>
            <li><Link className="inline-flex min-h-10 items-center text-ink-muted hover:text-ink hover:underline" to="/directory">Help directory</Link></li>
          </ul>
        </nav>
        <div className="text-sm">
          <h2 className="font-sans text-sm font-semibold text-ink">Good to know</h2>
          <ul className="mt-3 space-y-1">
            <li><Link className="inline-flex min-h-10 items-center text-ink-muted hover:text-ink hover:underline" to="/faq">Frequently asked questions</Link></li>
            <li><Link className="inline-flex min-h-10 items-center text-ink-muted hover:text-ink hover:underline" to="/about#privacy">Privacy</Link></li>
            <li><Link className="inline-flex min-h-10 items-center text-ink-muted hover:text-ink hover:underline" to="/about#accessibility">Accessibility</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-page py-5 text-xs text-ink-subtle">
          Your description, name and message are never sent by this app. Messages are only prepared here — you always send them yourself.
        </p>
      </div>
    </footer>
  );
}
