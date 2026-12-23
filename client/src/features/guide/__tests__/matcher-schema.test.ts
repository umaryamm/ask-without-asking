import { describe, expect, it } from 'vitest';
import type { HelpCategory } from '../../../lib/types';
import { matchCategories } from '../matcher';
import { buildStepSchema, firstIncompleteStep, isComplete } from '../schema';
import { visibleQuestions } from '../questions';

const mk = (slug: HelpCategory['slug'], keywords: string[], order: number): HelpCategory => ({
  slug, name: slug, shortName: slug, description: '', covers: [], icon: '', keywords, issueTypes: [], order,
});
const cats = [
  mk('lab', ['lab', 'oscilloscope', 'lab report'], 3),
  mk('technical', ['wifi', 'wi-fi', 'login', 'log in'], 4),
  mk('attendance', ['attendance', 'absent'], 2),
  mk('exams', ['exam', 'midterm'], 6),
  mk('not-sure', [], 8),
];

describe('matchCategories', () => {
  it('suggests categories from plain words and shows what matched', () => {
    const [top] = matchCategories('The oscilloscope in our lab is broken and my lab report is due', cats);
    expect(top.category.slug).toBe('lab');
    expect(top.matched).toEqual(expect.arrayContaining(['oscilloscope', 'lab report']));
  });
  it('is case and punctuation insensitive', () => {
    expect(matchCategories("Can't LOG IN to Wi-Fi!!", cats)[0].category.slug).toBe('technical');
  });
  it('matches whole words only', () => {
    expect(matchCategories('my label printer', cats)).toEqual([]);
  });
  it('allows small spelling mistakes in longer words', () => {
    for (const text of ['meri attendence kam hai', 'my atendance is wrong', 'attandance']) {
      expect(matchCategories(text, cats)[0]).toMatchObject({ category: { slug: 'attendance' }, matched: ['attendance'] });
    }
    expect(matchCategories('osciloscope', cats)[0].category.slug).toBe('lab');
  });
  it('does not stretch short or different words', () => {
    expect(matchCategories('my cab was late', cats)).toEqual([]); // not "lab"
    expect(matchCategories('attending a wedding', cats)).toEqual([]);
  });
  it('returns nothing for empty or unrelated text', () => {
    expect(matchCategories('', cats)).toEqual([]);
    expect(matchCategories('hello there', cats)).toEqual([]);
  });
});

describe('step validation', () => {
  it('requires the visible required questions only', () => {
    const schema = buildStepSchema('technical', 'details', { hasError: 'no' });
    const r = schema.safeParse({ details: 'Page keeps reloading', hasError: 'no' });
    expect(r.success).toBe(true);
  });
  it('rejects too-short descriptions with a friendly message', () => {
    const r = buildStepSchema('lab', 'details', {}).safeParse({ details: 'broken', blocking: 'yes' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toMatch(/few more words/);
  });
  it('asks for the course name when it is not listed', () => {
    const r = buildStepSchema('coursework', 'context', { courseCode: 'not-listed' }).safeParse({ courseCode: 'not-listed', issueType: 'extension', courseCodeOther: '' });
    expect(r.success).toBe(false);
  });
  it('shows conditional questions only when relevant', () => {
    expect(visibleQuestions('technical', 'details', { hasError: 'no' }).map((q) => q.id)).not.toContain('errorMessage');
    expect(visibleQuestions('technical', 'details', { hasError: 'yes' }).map((q) => q.id)).toContain('errorMessage');
    expect(visibleQuestions('attendance', 'context', { issueType: 'academic-standing' }).map((q) => q.id)).not.toContain('courseCode');
  });
  it('detects complete and incomplete sessions', () => {
    const answers = { courseCode: 'CS-250', issueType: 'equipment', details: 'Oscilloscope shows nothing', blocking: 'yes', supportType: 'fix' };
    expect(isComplete('lab', answers)).toBe(true);
    expect(firstIncompleteStep('lab', { ...answers, supportType: undefined })).toBe(3);
  });
});
