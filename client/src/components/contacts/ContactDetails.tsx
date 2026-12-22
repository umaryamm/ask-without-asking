import { Clock, Mail, MapPin, MessageSquareText } from 'lucide-react';
import type { Contact } from '../../lib/types';

/** Definition list of whatever details exist. Missing information is simply not shown. */
export function ContactDetails({ contact, compact }: { contact: Contact; compact?: boolean }) {
  const rows = [
    contact.email && {
      icon: <Mail className="size-4" aria-hidden />,
      label: 'Email',
      value: (
        <span>
          <span className="break-words">{contact.email.replace('@', '\u200B@')}</span>
          {contact.verificationStatus !== 'verified' && <span className="block text-xs text-ink-subtle">Demo address — cannot receive email</span>}
        </span>
      ),
    },
    contact.office && { icon: <MapPin className="size-4" aria-hidden />, label: 'Where', value: contact.office },
    !compact && contact.availability && { icon: <Clock className="size-4" aria-hidden />, label: 'When', value: contact.availability },
    contact.preferredChannel && { icon: <MessageSquareText className="size-4" aria-hidden />, label: 'Best way', value: contact.preferredChannel },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: React.ReactNode }[];

  return (
    <dl className="grid gap-3 text-sm">
      {rows.map((r) => (
        <div key={r.label}>
          <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-subtle uppercase">
            {r.icon}
            {r.label}
          </dt>
          <dd className="mt-0.5 pl-6 text-ink-muted">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
