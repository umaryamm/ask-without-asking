import { Building2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Contact } from '../../lib/types';
import { Card } from '../ui/Card';
import { ContactDetails } from './ContactDetails';
import { VerificationBadge } from './VerificationBadge';

/** Directory card. Headings use h3 so they slot under a page's h2 sections. */
export function ContactCard({ contact, footer, headingLevel = 3 }: { contact: Contact; footer?: ReactNode; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <Card className="flex h-full flex-col p-5 transition-shadow duration-200 hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold tracking-wide text-primary-600 uppercase">{contact.roleLabel}</span>
        <VerificationBadge status={contact.verificationStatus} />
      </div>
      <H className="mt-2 text-lg font-bold leading-snug">{contact.name}</H>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-subtle">
        <Building2 className="size-3.5 shrink-0" aria-hidden />
        {contact.department}
      </p>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-muted">{contact.description}</p>
      <div className="mt-4 border-t border-line pt-4">
        <ContactDetails contact={contact} compact />
      </div>
      {footer && <div className="mt-auto pt-5">{footer}</div>}
    </Card>
  );
}
