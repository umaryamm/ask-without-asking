import { BadgeCheck, FlaskConical, Hourglass } from 'lucide-react';
import type { VerificationStatus } from '../../lib/types';
import { Badge } from '../ui/Badge';

export const VERIFICATION_TEXT: Record<VerificationStatus, { label: string; help: string }> = {
  verified: { label: 'Verified', help: 'Checked against an official source by the project team.' },
  demo: { label: 'Demo contact', help: 'Sample directory entry for demonstration — not a real person or address.' },
  pending: { label: 'Information pending verification', help: 'A real type of service, but the details have not been confirmed yet.' },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { label, help } = VERIFICATION_TEXT[status];
  const icon =
    status === 'verified' ? <BadgeCheck className="size-3.5" aria-hidden /> :
    status === 'demo' ? <FlaskConical className="size-3.5" aria-hidden /> :
    <Hourglass className="size-3.5" aria-hidden />;
  return (
    <span title={help}>
      <Badge tone={status === 'verified' ? 'success' : status === 'demo' ? 'lavender' : 'warning'} icon={icon}>
        {label}
        <span className="sr-only">: {help}</span>
      </Badge>
    </span>
  );
}
