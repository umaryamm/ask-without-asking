/** Mirrors the API's domain types (server/src/domain/types.ts). */
export type CategorySlug =
  | 'coursework' | 'attendance' | 'lab' | 'technical' | 'admin' | 'exams' | 'general' | 'not-sure';

export type SupportType = 'explanation' | 'meeting' | 'extension' | 'fix' | 'information' | 'review' | 'document';

export type ContactRole =
  | 'instructor' | 'ta' | 'lab-engineer' | 'department-office' | 'exam-office'
  | 'it-support' | 'student-support' | 'advisor' | 'finance-office' | 'library';

export type VerificationStatus = 'verified' | 'demo' | 'pending';

export interface IssueType { value: string; label: string; phrase: string }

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

export interface Course { code: string; title: string; department: string; hasLab: boolean; isSample: boolean }

export interface Contact {
  id: string;
  name: string;
  role: ContactRole;
  roleLabel: string;
  department: string;
  categories: CategorySlug[];
  courses: string[];
  issueTypes: string[];
  supportTypes: SupportType[];
  email?: string;
  office?: string;
  availability?: string;
  preferredChannel?: string;
  description: string;
  tags?: string[];
  verificationStatus: VerificationStatus;
  priority: number;
}

export interface Faq { id: string; question: string; answer: string; topic: 'contacts' | 'privacy' | 'using-the-app'; order: number }

export interface ScoredContact { contact: Contact; score: number; confidence: 'strong' | 'good' | 'possible'; reasons: string[] }

export interface RecommendationResult {
  matchType: 'specific' | 'fallback';
  explanation: string;
  primary: ScoredContact | null;
  alternatives: ScoredContact[];
}

export interface ServerConfig { dataMode: 'mongodb' | 'demo'; requestLoggingEnabled: boolean }

export const ROLE_OPTIONS: { value: ContactRole; label: string }[] = [
  { value: 'instructor', label: 'Course instructors' },
  { value: 'ta', label: 'Teaching assistants' },
  { value: 'lab-engineer', label: 'Lab engineers' },
  { value: 'department-office', label: 'Department & student offices' },
  { value: 'exam-office', label: 'Examinations office' },
  { value: 'it-support', label: 'IT support' },
  { value: 'advisor', label: 'Advisors & coordinators' },
  { value: 'student-support', label: 'Student support services' },
  { value: 'finance-office', label: 'Finance office' },
  { value: 'library', label: 'Library' },
];
