/**
 * Shared domain vocabulary for the API.
 * The same string values are used by the client questionnaire, so keep them stable.
 */

export const CATEGORY_SLUGS = [
  'coursework',
  'attendance',
  'lab',
  'technical',
  'admin',
  'exams',
  'general',
  'not-sure',
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const SUPPORT_TYPES = [
  'explanation', // understand something / clarification
  'meeting', // a short meeting or office-hours slot
  'extension', // more time / rescheduling
  'fix', // something broken needs fixing
  'information', // information about a procedure or decision
  'review', // review of marks, attendance or a record
  'document', // a document, letter or form processed
] as const;
export type SupportType = (typeof SUPPORT_TYPES)[number];

export const CONTACT_ROLES = [
  'instructor',
  'ta',
  'lab-engineer',
  'department-office',
  'exam-office',
  'it-support',
  'student-support',
  'advisor',
  'finance-office',
  'library',
] as const;
export type ContactRole = (typeof CONTACT_ROLES)[number];

/**
 * verified — checked against an official source by the team (none ship by default)
 * demo     — fictional sample entry for demonstration only
 * pending  — a real type of service, but details have not been verified yet
 */
export const VERIFICATION_STATUSES = ['verified', 'demo', 'pending'] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface IssueType {
  value: string;
  label: string;
  /** Short phrase used in explanations, e.g. "laboratory equipment". */
  phrase: string;
}

export interface HelpCategory {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  covers: string[];
  icon: string;
  keywords: string[];
  issueTypes: IssueType[];
  order: number;
}

export interface Course {
  code: string;
  title: string;
  department: string;
  hasLab: boolean;
  isSample: boolean;
}

export interface Contact {
  id: string;
  name: string;
  role: ContactRole;
  roleLabel: string;
  department: string;
  categories: CategorySlug[];
  /** Course codes this contact is responsible for. Empty = not course-specific. */
  courses: string[];
  issueTypes: string[];
  supportTypes: SupportType[];
  email?: string;
  office?: string;
  availability?: string;
  preferredChannel?: string;
  description: string;
  /** Extra search words students might use (e.g. "transcript", "password"). */
  tags?: string[];
  verificationStatus: VerificationStatus;
  /** Lower number = suggested earlier when scores tie. */
  priority: number;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  topic: 'contacts' | 'privacy' | 'using-the-app';
  order: number;
}

export interface ContactFilter {
  q?: string;
  category?: CategorySlug;
  department?: string;
  role?: ContactRole;
  course?: string;
}

/** Only anonymous, structured metadata — never message text or identity. */
export interface RequestLogInput {
  category: CategorySlug;
  issueType?: string;
  supportType?: SupportType;
  contactId?: string;
}
