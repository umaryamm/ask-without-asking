import type {
  CategorySlug,
  Contact,
  ContactRole,
  Course,
  HelpCategory,
  SupportType,
} from '../domain/types.js';

export interface RecommendationInput {
  category: CategorySlug;
  courseCode?: string;
  issueType?: string;
  supportType?: SupportType;
}

export interface ScoredContact {
  contact: Contact;
  score: number;
  confidence: 'strong' | 'good' | 'possible';
  reasons: string[];
}

export interface RecommendationResult {
  matchType: 'specific' | 'fallback';
  explanation: string;
  primary: ScoredContact | null;
  alternatives: ScoredContact[];
}

/** Human-readable support phrases used in reasons. */
const SUPPORT_PHRASES: Record<SupportType, string> = {
  explanation: 'explanations and clarification',
  meeting: 'short meetings',
  extension: 'deadline or rescheduling requests',
  fix: 'fixing technical problems',
  information: 'information about procedures',
  review: 'reviewing marks or records',
  document: 'documents and forms',
};

/**
 * Who is usually the best FIRST contact for a given situation.
 * Keys are "category:supportType" or "category:issueType"; values are role boosts.
 * Kept as a small, readable table so the logic is easy to explain.
 */
const ROLE_PREFERENCES: Record<string, Partial<Record<ContactRole, number>>> = {
  'coursework:explanation': { ta: 14, instructor: 6 },
  'coursework:meeting': { instructor: 6, ta: 6 },
  'coursework:information': { ta: 10, instructor: 4 },
  'coursework:extension': { instructor: 18 },
  'coursework:review': { instructor: 10, ta: 6 },
  'coursework:submission': { ta: 8, 'it-support': 4 },
  'lab:fix': { 'lab-engineer': 18 },
  'lab:equipment': { 'lab-engineer': 14 },
  'lab:lab-software': { 'lab-engineer': 10, ta: 4 },
  'lab:experiment': { ta: 10, 'lab-engineer': 6 },
  'lab:lab-report': { ta: 12 },
  'lab:lab-makeup': { 'lab-engineer': 8, instructor: 8 },
  'lab:extension': { instructor: 10, 'lab-engineer': 6 },
  'attendance:attendance-record': { instructor: 14, 'department-office': 6 },
  'attendance:missed-class': { instructor: 12, advisor: 6 },
  'attendance:attendance-shortage': { advisor: 10, instructor: 10 },
  'attendance:academic-standing': { advisor: 14 },
  'attendance:section-change': { 'department-office': 14 },
  'exams:exam-content': { instructor: 14 },
  'exams:recheck': { instructor: 8, 'exam-office': 10 },
  'exams:exam-schedule': { 'exam-office': 16 },
  'exams:missed-exam': { instructor: 10, 'exam-office': 10 },
  'exams:accommodation': { 'exam-office': 12 },
  'technical:lms': { 'it-support': 8 },
  'general:wellbeing': { 'student-support': 16, advisor: 8 },
  'general:guidance': { advisor: 14 },
  'admin:fees': { 'finance-office': 16 },
};

/** Plain-language reasons: what the contact does, not how the directory is organised. */
const CATEGORY_REASONS: Partial<Record<CategorySlug, string>> = {
  coursework: 'Helps students with coursework and assignments',
  attendance: 'Helps with attendance and academic issues',
  lab: 'Helps students with lab problems',
  technical: 'Helps with technical and IT problems',
  admin: 'Helps with registration, documents and fees',
  exams: 'Helps with exams and assessments',
  general: 'Helps students with general support',
};

const CATEGORY_SCORE = 40;
const COURSE_SCORE = 30;
const ISSUE_SCORE = 20;
const SUPPORT_SCORE = 10;

function roleBoost(input: RecommendationInput, role: ContactRole): number {
  let boost = 0;
  if (input.supportType) boost += ROLE_PREFERENCES[`${input.category}:${input.supportType}`]?.[role] ?? 0;
  if (input.issueType) boost += ROLE_PREFERENCES[`${input.category}:${input.issueType}`]?.[role] ?? 0;
  return boost;
}

function confidenceFor(score: number): ScoredContact['confidence'] {
  if (score >= 85) return 'strong';
  if (score >= 60) return 'good';
  return 'possible';
}

const PERSON_ROLES: ContactRole[] = ['instructor', 'ta', 'lab-engineer', 'advisor'];

/** "the course instructor" / "an LMS Support team" → keeps the sentence natural. */
function describe(contact: Contact, forCourse = ''): string {
  if (contact.role === 'instructor' || contact.role === 'ta') return `your ${contact.roleLabel.toLowerCase()}${forCourse}`;
  if (PERSON_ROLES.includes(contact.role)) {
    const label = contact.roleLabel.toLowerCase();
    return `${/^[aeiou]/.test(label) ? 'an' : 'a'} ${label}${forCourse}`;
  }
  return `the ${contact.roleLabel}`;
}

export function scoreContact(
  contact: Contact,
  input: RecommendationInput,
  ctx: { category?: HelpCategory; course?: Course },
): ScoredContact | null {
  if (!contact.categories.includes(input.category)) return null;

  const isCourseSpecific = contact.courses.length > 0;
  // Course-specific contacts are only meaningful when we know the course.
  if (isCourseSpecific && (!input.courseCode || !contact.courses.includes(input.courseCode))) return null;

  const reasons: string[] = [];
  let score = CATEGORY_SCORE;
  reasons.push(CATEGORY_REASONS[input.category] ?? 'Handles this kind of request');

  if (isCourseSpecific && ctx.course) {
    score += COURSE_SCORE;
    reasons.push(`Covers your course, ${ctx.course.code} ${ctx.course.title}`);
  }

  const issue = ctx.category?.issueTypes.find((i) => i.value === input.issueType);
  if (input.issueType && contact.issueTypes.includes(input.issueType)) {
    score += ISSUE_SCORE;
    reasons.push(`Deals with ${issue?.phrase ?? 'this type of issue'}`);
  }

  if (input.supportType && contact.supportTypes.includes(input.supportType)) {
    score += SUPPORT_SCORE;
    reasons.push(`Can help with ${SUPPORT_PHRASES[input.supportType]}`);
  }

  const boost = roleBoost(input, contact.role);
  if (boost > 0) {
    score += boost;
    reasons.push(`Usually the right ${boost >= 10 ? 'first ' : ''}step for this kind of request`);
  }

  // Tiny tie-breaker so ordering is deterministic and sensible.
  score -= contact.priority * 0.5;

  return { contact, score: Math.round(score * 10) / 10, confidence: confidenceFor(score), reasons };
}

function buildExplanation(
  primary: ScoredContact,
  input: RecommendationInput,
  ctx: { category?: HelpCategory; course?: Course },
  alternatives: ScoredContact[],
): string {
  const issue = ctx.category?.issueTypes.find((i) => i.value === input.issueType);
  const topic = issue?.phrase ?? ctx.category?.shortName.toLowerCase() ?? 'your request';
  const forCourse = primary.contact.courses.length && ctx.course ? ` for ${ctx.course.title}` : '';
  const who = describe(primary.contact, forCourse);
  const first = `Your issue appears to be related to ${topic}. ${capitalise(who)} is likely the most appropriate first contact.`;
  const next = alternatives[0];
  if (!next) return first;
  return `${first} If they cannot resolve it, ${describe(next.contact)} is a good next step.`;
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function recommend(
  input: RecommendationInput,
  data: { contacts: Contact[]; categories: HelpCategory[]; courses: Course[] },
  limit = 3,
): RecommendationResult {
  const category = data.categories.find((c) => c.slug === input.category);
  const course = input.courseCode ? data.courses.find((c) => c.code === input.courseCode) : undefined;
  const ctx = { category, course };

  const scored = data.contacts
    .map((c) => scoreContact(c, input, ctx))
    .filter((s): s is ScoredContact => s !== null)
    .sort((a, b) => b.score - a.score || a.contact.name.localeCompare(b.contact.name));

  if (scored.length === 0) {
    // Nothing specific — fall back to people whose job is to point students in the right direction.
    const fallbackInput: RecommendationInput = { category: 'general', issueType: 'guidance' };
    const fallbackCategory = data.categories.find((c) => c.slug === 'general');
    const fallback = data.contacts
      .map((c) => scoreContact(c, fallbackInput, { category: fallbackCategory }))
      .filter((s): s is ScoredContact => s !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => ({ ...s, confidence: 'possible' as const }));
    return {
      matchType: 'fallback',
      explanation:
        'We could not find a contact listed for exactly this situation. These people can usually point you to the right office.',
      primary: fallback[0] ?? null,
      alternatives: fallback.slice(1),
    };
  }

  const [primary, ...rest] = scored;
  const alternatives = rest.slice(0, limit - 1);
  return {
    matchType: 'specific',
    explanation: buildExplanation(primary, input, ctx, alternatives),
    primary,
    alternatives,
  };
}
