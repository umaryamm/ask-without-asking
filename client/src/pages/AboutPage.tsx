import { Accessibility, Database, GraduationCap, Route, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { useReferenceData } from '../lib/ReferenceData';

const DATA_ROWS: { what: string; why: string; stored: string; access: string; sent: string }[] = [
  {
    what: 'Category, course, type of issue and kind of help you pick',
    why: 'To suggest the right contact',
    stored: 'Kept in this browser tab until you close it or press “Start over”',
    access: 'Only you',
    sent: 'Sent to our directory server to look up contacts, then discarded — not saved',
  },
  {
    what: 'Your description, what you tried, dates and other typed answers',
    why: 'To write your request in your own words',
    stored: 'In this browser tab only',
    access: 'Only you',
    sent: 'Never',
  },
  {
    what: 'Words you search for in the directory',
    why: 'To find matching contacts',
    stored: 'In the page address, so a refresh keeps your search',
    access: 'Only you, unless you share the link',
    sent: 'Sent to our directory server to find matches — not saved by the app',
  },
  {
    what: 'Your name and class (optional sign-off)',
    why: 'To finish the message',
    stored: 'In this browser tab only',
    access: 'Only you',
    sent: 'Never — unless you send the message yourself',
  },
  {
    what: 'The prepared message',
    why: 'So you can review, edit and copy it',
    stored: 'In this browser tab only',
    access: 'Only you',
    sent: 'Never automatically. Only where you choose to paste or send it',
  },
  {
    what: 'Text-size preference',
    why: 'To remember “Larger text”',
    stored: 'On this device (local storage)',
    access: 'Only you',
    sent: 'Never',
  },
];

function Section({ id, icon, title, children }: { id: string; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-lavender-50 text-lavender-700" aria-hidden>
          {icon}
        </span>
        <h2 id={`${id}-title`} className="text-2xl font-extrabold">{title}</h2>
      </div>
      <div className="mt-5 space-y-4 leading-relaxed text-ink-muted">{children}</div>
    </section>
  );
}

export function AboutPage() {
  const { config } = useReferenceData();
  return (
    <div className="container-narrow pt-12 sm:pt-16">
      <PageHeader eyebrow="About & privacy" title="A calmer way to ask for help">
        Ask Without Asking helps NUST SEECS students work out who to contact and put their request into words — without
        needing to already know how the university works.
      </PageHeader>

      <div className="mt-14 space-y-16">
        <Section id="about" icon={<GraduationCap className="size-5" />} title="About this project">
          <p>
            Students often do not know whether a problem belongs to an instructor, a TA or an office, and many hesitate to ask
            at all. This tool reduces that uncertainty: you answer a few short questions, see a suggested contact with a plain
            explanation, and get a clear, respectful draft you can edit and send yourself.
          </p>
          <p>
            It is a <strong className="text-ink">student project for a Human-Computer Interaction course</strong>. It is not an
            official NUST service and is not affiliated with, endorsed by or operated in partnership with NUST, SEECS or any
            university office.
          </p>
          <Card className="p-5">
            <p className="font-semibold text-ink">About the directory</p>
            <p className="mt-2 text-sm">
              Every contact is a clearly labelled sample entry. <Badge tone="lavender">Demo contact</Badge> entries are
              fictional and use addresses that cannot receive email. <Badge tone="warning">Information pending verification</Badge>{' '}
              entries describe a real kind of service whose details we have not confirmed. Please confirm contact details
              through official university channels.
            </p>
          </Card>
        </Section>

        <Section id="privacy" icon={<ShieldCheck className="size-5" />} title="Privacy, in plain words">
          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              ['No account needed', 'No sign-in, CMS ID, phone number or email is required.'],
              ['Your words stay here', 'Your description, name and message are used only in your browser.'],
              ['Nothing is sent for you', 'You copy the message or open your own email app and press send.'],
            ].map(([t, d]) => (
              <li key={t} className="rounded-xl border border-line bg-surface p-4">
                <p className="font-semibold text-ink">{t}</p>
                <p className="mt-1 text-sm">{d}</p>
              </li>
            ))}
          </ul>

          {/* Small screens: one card per row, so “Sent anywhere?” is never hidden off-screen. */}
          <ul className="space-y-3 md:hidden">
            {DATA_ROWS.map((r) => (
              <li key={r.what} className="rounded-xl border border-line bg-surface p-4 text-sm">
                <p className="font-semibold text-ink">{r.what}</p>
                <dl className="mt-3 space-y-2">
                  {[
                    ['Sent anywhere?', r.sent],
                    ['Who can see it', r.access],
                    ['Where it is kept', r.stored],
                    ['Why', r.why],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-medium text-ink">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="sr-only">What information the app uses, why, where it is kept, who can see it, and whether it is sent anywhere</caption>
              <thead className="bg-paper-deep/70 text-ink">
                <tr>
                  {['What you enter', 'Why', 'Where it is kept', 'Who can see it', 'Sent anywhere?'].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {DATA_ROWS.map((r) => (
                  <tr key={r.what} className="align-top">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">{r.what}</th>
                    <td className="px-4 py-3">{r.why}</td>
                    <td className="px-4 py-3">{r.stored}</td>
                    <td className="px-4 py-3">{r.access}</td>
                    <td className="px-4 py-3">{r.sent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Fonts are bundled with the app, so no third-party font or analytics services are contacted. The app’s own logs
            record only the path of each request (for example <code className="rounded bg-paper-deep px-1">/api/categories</code>),
            never your answers or message.
          </p>
          <p>
            <strong className="text-ink">Optional anonymous usage logging.</strong>{' '}
            {config?.requestLoggingEnabled
              ? 'This server has anonymous usage logging turned on. You will see a checkbox before copying your message; it is unticked by default. If you tick it, only the category, issue type and chosen contact are stored — never your words, name or any ID.'
              : 'This server has usage logging turned off, so nothing about your visit is stored at all.'}
          </p>
          <p>
            We do not offer anonymous submissions to university offices. The app never contacts anyone on your behalf.
          </p>
        </Section>

        <Section id="how-recommendations-work" icon={<Route className="size-5" />} title="How suggestions are made">
          <p>
            There is no hidden AI. Suggestions come from a small, readable set of rules: each contact is listed with the
            categories, courses, issue types and kinds of help they handle. Your structured answers are matched against those
            lists, with a few rules of thumb — for example, TAs are usually the best first step for clarification, and
            instructors for deadlines and marks. The reasons are always shown next to each suggestion.
          </p>
          <p>
            The “describe it in your own words” option matches the words you type against keyword lists for each category,
            inside your browser, and shows you exactly which words it matched.
          </p>
          <p>Suggestions are a starting point, not an official decision about who must handle your issue.</p>
        </Section>

        <Section id="accessibility" icon={<Accessibility className="size-5" />} title="Accessibility">
          <p>We aim to meet WCAG 2.2 level AA. In practice that means:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Everything works with a keyboard, with a clearly visible focus outline.</li>
            <li>Form fields have labels, hints and specific error messages that are announced to screen readers.</li>
            <li>Text and controls meet AA contrast, and buttons are at least 40 pixels tall.</li>
            <li>A “Larger text” switch in the header enlarges the whole interface.</li>
            <li>Animations are minimal and switch off when your device asks for reduced motion.</li>
            <li>Layouts adapt to phones, tablets and desktops without sideways scrolling.</li>
          </ul>
          <p>If something does not work for you, that is a bug we want to hear about from the project team.</p>
        </Section>

        <Section id="data-mode" icon={<Database className="size-5" />} title="Technical note">
          <p>
            Directory data mode:{' '}
            <Badge tone={config?.dataMode === 'mongodb' ? 'success' : 'lavender'}>
              {config ? (config.dataMode === 'mongodb' ? 'MongoDB database' : 'Local demo data (in memory)') : 'Unknown — server not reachable'}
            </Badge>
          </p>
        </Section>
      </div>
    </div>
  );
}
