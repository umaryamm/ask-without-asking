import type { CategorySlug, HelpCategory } from '../../lib/types';

export interface CategoryMatch {
  category: HelpCategory;
  score: number;
  matched: string[];
}

const normalise = (s: string) =>
  ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9/+-]+/g, ' ').replace(/\s+/g, ' ').trim()} `;

/**
 * Transparent keyword matcher for "describe it in your own words".
 * Runs entirely in the browser. Each category keyword found in the text
 * scores 1 (multi-word phrases score 2). The matched words are shown to
 * the student so they can see exactly why a category was suggested.
 */
export function matchCategories(text: string, categories: HelpCategory[], limit = 3): CategoryMatch[] {
  const hay = normalise(text);
  if (hay.trim().length < 3) return [];
  return categories
    .filter((c) => c.slug !== 'not-sure')
    .map((category) => {
      const matched = category.keywords.filter((k) => hay.includes(normalise(k)));
      // Prefer longer phrases: drop single words already covered by a matched phrase.
      const distinct = matched.filter((k) => !matched.some((o) => o !== k && o.includes(k)));
      const score = distinct.reduce((acc, k) => acc + (k.includes(' ') ? 2 : 1), 0);
      return { category, score, matched: distinct };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.category.order - b.category.order)
    .slice(0, limit);
}

/** Two quick questions for students who prefer not to write anything. */
export interface TreeOption {
  label: string;
  hint: string;
  category: CategorySlug;
}

export const COURSE_RELATED: TreeOption[] = [
  { label: 'Understanding the material or an assignment', hint: 'Lectures, homework, projects, deadlines', category: 'coursework' },
  { label: 'Something during a lab session', hint: 'Equipment, lab software, experiments, lab reports', category: 'lab' },
  { label: 'An exam, quiz or assessment', hint: 'Schedules, missed exams, rechecking', category: 'exams' },
  { label: 'Attendance or missed classes', hint: 'Attendance records, absences, sections', category: 'attendance' },
];

export const NOT_COURSE_RELATED: TreeOption[] = [
  { label: 'Something is not working', hint: 'Logins, the LMS, Wi-Fi, university email', category: 'technical' },
  { label: 'Paperwork, registration or fees', hint: 'Add/drop, letters, transcripts, ID cards', category: 'admin' },
  { label: 'Wellbeing, hostel or campus life', hint: 'Feeling overwhelmed, accommodation, facilities', category: 'general' },
  { label: 'None of these', hint: 'We will ask a few general questions instead', category: 'not-sure' },
];
