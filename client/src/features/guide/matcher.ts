import type { CategorySlug, HelpCategory } from '../../lib/types';

export interface CategoryMatch {
  category: HelpCategory;
  score: number;
  matched: string[];
}

const normalise = (s: string) =>
  ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9/+-]+/g, ' ').replace(/\s+/g, ' ').trim()} `;

/** How many letters differ between two words (a swap of neighbours counts as one). */
export function letterDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** "attendence" counts as "attendance". Short words must be exact, because one letter often makes a different word. */
function isMisspelling(word: string, keyword: string): boolean {
  if (keyword.length < 6 || word.length < 5 || word[0] !== keyword[0] || !/^[a-z]+$/.test(keyword)) return false;
  return letterDistance(word, keyword) <= (keyword.length >= 9 ? 2 : 1);
}

/**
 * Transparent keyword matcher for "describe it in your own words".
 * Runs entirely in the browser. Each category keyword found in the text
 * scores 1 (multi-word phrases score 2). Small spelling mistakes in longer
 * words are allowed. The matched words are shown to
 * the student so they can see exactly why a category was suggested.
 */
export function matchCategories(text: string, categories: HelpCategory[], limit = 3): CategoryMatch[] {
  const hay = normalise(text);
  if (hay.trim().length < 3) return [];
  // Only words that match no keyword exactly are checked for spelling mistakes.
  const known = new Set(categories.flatMap((c) => c.keywords.flatMap((k) => normalise(k).trim().split(' '))));
  const unknown = hay.trim().split(' ').filter((w) => !known.has(w));
  return categories
    .filter((c) => c.slug !== 'not-sure')
    .map((category) => {
      const matched = category.keywords.filter((k) => hay.includes(normalise(k)) || unknown.some((w) => isMisspelling(w, k)));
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
