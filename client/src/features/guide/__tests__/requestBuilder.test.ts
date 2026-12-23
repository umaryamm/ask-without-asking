import { describe, expect, it } from 'vitest';
import type { Course, HelpCategory } from '../../../lib/types';
import { asObject, buildRequest } from '../requestBuilder';

const courses: Course[] = [
  { code: 'CS-250', title: 'Data Structures & Algorithms', department: 'Computing', hasLab: true, isSample: true },
  { code: 'EE-221', title: 'Digital Logic Design', department: 'EE', hasLab: true, isSample: true },
];
const cat = (slug: HelpCategory['slug'], issueTypes: HelpCategory['issueTypes']): HelpCategory => ({
  slug, name: slug, shortName: slug, description: '', covers: [], icon: '', keywords: [], issueTypes, order: 1,
});
const coursework = cat('coursework', [{ value: 'understanding-concept', label: 'Understanding a concept or topic', phrase: '' }, { value: 'extension', label: 'Needing more time', phrase: '' }]);
const lab = cat('lab', [{ value: 'equipment', label: 'Equipment or hardware', phrase: '' }]);
const technical = cat('technical', [{ value: 'portal-access', label: 'Student portal or account access', phrase: '' }]);
const noSig = { name: '', classSection: '' };

describe('asObject', () => {
  it.each([
    ['Oscilloscope at bench 4', 'the oscilloscope at bench 4'],
    ['the oscilloscope at bench 4', 'the oscilloscope at bench 4'],
    ['My breadboard', 'my breadboard'],
    ['MATLAB on PC-12', 'MATLAB on PC-12'],
    ['Arduino kit', 'Arduino kit'],
    ['Workstation 5', 'workstation 5'],
    ['PC-12', 'PC-12'],
  ])('%s → %s', (typed, expected) => expect(asObject(typed)).toBe(expected));
});

describe('buildRequest', () => {
  it('reflects the student’s actual coursework answers', () => {
    const r = buildRequest({
      category: 'coursework',
      categoryInfo: coursework,
      answers: {
        courseCode: 'CS-250', issueType: 'understanding-concept', assignment: 'Assignment 2 — Linked lists',
        details: 'i am not sure how the recursive insert should handle an empty list', concept: 'recursion',
        tried: ['reviewed-notes', 'attempted-alone'], supportType: 'explanation',
      },
      contact: { role: 'ta', roleLabel: 'Teaching Assistant', name: 'DSA TA' },
      courses, signature: { name: 'Ayesha', classSection: 'BSCS-14 A' }, length: 'standard',
    });
    expect(r.subject).toBe('Request for clarification: Assignment 2 — Linked lists (CS-250)');
    expect(r.body).toContain("Dear Sir/Ma'am,");
    expect(r.body).toContain('I hope you are doing well.');
    expect(r.body).toContain('your Data Structures & Algorithms (CS-250) class (BSCS-14 A)');
    expect(r.body).toContain('difficult to understand recursion while working on Assignment 2');
    expect(r.body).toContain('I am not sure how the recursive insert should handle an empty list.');
    expect(r.body).toContain('So far, I have reviewed the lecture slides and notes and attempted it on my own');
    expect(r.body).toContain('clarify this for me');
    expect(r.body).toMatch(/Regards,\nAyesha\nBSCS-14 A, NUST SEECS$/);
  });

  it('never invents things the student did not say', () => {
    const r = buildRequest({
      category: 'coursework', categoryInfo: coursework,
      answers: { courseCode: 'CS-250', issueType: 'extension', details: 'I was ill this week', supportType: 'extension' },
      contact: { role: 'instructor', roleLabel: 'Course Instructor', name: 'x' },
      courses, signature: noSig, length: 'standard',
    });
    expect(r.body).not.toContain('So far, I have'); // nothing was selected under "tried"
    expect(r.body).toContain('request a short extension');
    expect(r.body).toContain('[Your name]');
    expect(r.body).toContain('[Class and section]');
  });

  it('mentions a deadline politely', () => {
    const r = buildRequest({
      category: 'coursework', categoryInfo: coursework,
      answers: { courseCode: 'CS-250', issueType: 'extension', details: 'I was ill this week', supportType: 'extension', deadline: '2026-12-04' },
      contact: { role: 'instructor', roleLabel: 'Course Instructor', name: 'x' }, courses, signature: noSig, length: 'standard',
    });
    expect(r.body).toMatch(/As the deadline is Friday(,)? 4 December, a response before then would be very helpful\./);
  });

  it('writes a lab request with equipment and blocking status', () => {
    const r = buildRequest({
      category: 'lab', categoryInfo: lab,
      answers: { courseCode: 'EE-221', issueType: 'equipment', labTask: 'Lab 6', equipment: 'the oscilloscope at bench 4', details: 'Channel 2 shows no signal', blocking: 'yes', supportType: 'fix', tried: ['tried-other-station'] },
      contact: { role: 'lab-engineer', roleLabel: 'Lab Engineer', name: 'x' }, courses, signature: noSig, length: 'standard',
    });
    expect(r.subject).toBe('Request for assistance: Lab 6 (EE-221)');
    expect(r.body).toContain('I am a student in the Digital Logic Design (EE-221) lab.');
    expect(r.body).toContain('During Lab 6 of the Digital Logic Design (EE-221) lab, I am facing a problem with the oscilloscope at bench 4.');
    expect(r.body).toContain('Specifically, channel 2 shows no signal.');
    expect(r.body).toContain('This is currently preventing me from completing the experiment.');
    expect(r.body).toContain('tried a different workstation');
  });

  it('addresses IT support as a team and quotes the error', () => {
    const r = buildRequest({
      category: 'technical', categoryInfo: technical,
      answers: { issueType: 'portal-access', system: 'Student portal login', details: 'The page reloads after I enter my password', hasError: 'yes', errorMessage: 'Error 403: Access denied', device: 'own-laptop', supportType: 'fix' },
      contact: { role: 'it-support', roleLabel: 'IT Support', name: 'IT Help Desk' }, courses, signature: noSig, length: 'standard',
    });
    expect(r.body.startsWith('Dear IT Support Team,')).toBe(true);
    expect(r.body).toContain('I am having trouble with student portal login.');
    expect(r.body).toContain('“Error 403: Access denied”');
    expect(r.body).toContain('This happens on my own laptop.');
  });

  it('produces a shorter version without the pleasantries', () => {
    const args = {
      category: 'technical' as const, categoryInfo: technical,
      answers: { issueType: 'portal-access', system: 'LMS', details: 'Login fails', hasError: 'no', supportType: 'fix' },
      contact: { role: 'it-support' as const, roleLabel: 'IT Support', name: 'IT' }, courses, signature: noSig,
    };
    const standard = buildRequest({ ...args, length: 'standard' });
    const short = buildRequest({ ...args, length: 'short' });
    expect(short.body.length).toBeLessThan(standard.body.length);
    expect(short.body).not.toContain('I hope you are doing well');
    expect(short.body).toContain('LMS'); // acronyms keep their case
  });

  it('uses a typed course name when the course is not listed', () => {
    const r = buildRequest({
      category: 'coursework', categoryInfo: coursework,
      answers: { courseCode: 'not-listed', courseCodeOther: 'Probability & Statistics', issueType: 'understanding-concept', details: 'Bayes theorem examples', supportType: 'meeting' },
      contact: { role: 'instructor', roleLabel: 'Course Instructor', name: 'x' }, courses, signature: noSig, length: 'standard',
    });
    expect(r.body).toContain('Probability & Statistics');
    expect(r.body).toContain('during your office hours');
  });
});
