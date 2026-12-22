import { describe, expect, it } from 'vitest';
import { categories } from '../src/data/categories.js';
import { contacts, courses } from '../src/data/directory.js';
import { recommend } from '../src/services/recommendation.js';

const data = { contacts, categories, courses };

describe('recommend()', () => {
  it('suggests the course TA first for a coursework clarification', () => {
    const r = recommend({ category: 'coursework', courseCode: 'CS-250', issueType: 'understanding-concept', supportType: 'explanation' }, data);
    expect(r.matchType).toBe('specific');
    expect(r.primary?.contact.id).toBe('cs-250-ta');
    expect(r.alternatives.map((a) => a.contact.id)).toContain('cs-250-instructor');
    expect(r.explanation).toMatch(/understanding course material/);
    expect(r.explanation).toMatch(/teaching assistant for Data Structures/);
  });

  it('suggests the instructor for an extension request', () => {
    const r = recommend({ category: 'coursework', courseCode: 'CS-110', issueType: 'extension', supportType: 'extension' }, data);
    expect(r.primary?.contact.id).toBe('cs-110-instructor');
  });

  it('suggests the right lab engineer for a lab equipment issue', () => {
    const r = recommend({ category: 'lab', courseCode: 'EE-221', issueType: 'equipment', supportType: 'fix' }, data);
    expect(r.primary?.contact.id).toBe('electronics-lab-engineer');
    expect(r.explanation).toMatch(/laboratory equipment/);
    expect(r.primary?.reasons.length).toBeGreaterThan(2);
  });

  it('never suggests contacts for a different course', () => {
    const r = recommend({ category: 'coursework', courseCode: 'MATH-121', issueType: 'assignment-requirements' }, data);
    const all = [r.primary, ...r.alternatives].filter(Boolean).map((s) => s!.contact);
    for (const c of all) if (c.courses.length) expect(c.courses).toContain('MATH-121');
  });

  it('routes technical portal problems to IT support', () => {
    const r = recommend({ category: 'technical', issueType: 'portal-access', supportType: 'fix' }, data);
    expect(r.primary?.contact.id).toBe('it-help-desk');
  });

  it('routes exam clashes to the examinations office', () => {
    const r = recommend({ category: 'exams', issueType: 'exam-schedule', supportType: 'information' }, data);
    expect(r.primary?.contact.id).toBe('exams-office');
  });

  it('routes wellbeing concerns to student support', () => {
    const r = recommend({ category: 'general', issueType: 'wellbeing', supportType: 'meeting' }, data);
    expect(r.primary?.contact.id).toBe('student-counselling');
    expect(r.primary?.contact.verificationStatus).toBe('pending');
  });

  it('falls back to guidance contacts when nothing matches', () => {
    const r = recommend({ category: 'coursework' }, { ...data, contacts: contacts.filter((c) => !c.categories.includes('coursework')) });
    expect(r.matchType).toBe('fallback');
    expect(r.primary).not.toBeNull();
  });

  it('returns at most three suggestions, strongest first', () => {
    const r = recommend({ category: 'lab', courseCode: 'CS-250', issueType: 'experiment' }, data);
    const list = [r.primary!, ...r.alternatives];
    expect(list.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < list.length; i++) expect(list[i - 1].score).toBeGreaterThanOrEqual(list[i].score);
  });
});

describe('sample data integrity', () => {
  it('marks every shipped contact as demo or pending — none claim to be verified', () => {
    for (const c of contacts) expect(['demo', 'pending']).toContain(c.verificationStatus);
  });
  it('uses the reserved .invalid domain for every demo email', () => {
    for (const c of contacts) if (c.email) expect(c.email.endsWith('.invalid')).toBe(true);
  });
  it('has unique contact ids and valid category references', () => {
    expect(new Set(contacts.map((c) => c.id)).size).toBe(contacts.length);
    const slugs = categories.map((c) => c.slug);
    for (const c of contacts) for (const cat of c.categories) expect(slugs).toContain(cat);
  });
  it('only references issue types that exist in some category', () => {
    const known = new Set(categories.flatMap((c) => c.issueTypes.map((i) => i.value)));
    for (const c of contacts) for (const t of c.issueTypes) expect(known.has(t), `${c.id}: ${t}`).toBe(true);
  });
});
