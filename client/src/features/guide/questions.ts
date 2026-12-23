import type { CategorySlug, SupportType } from '../../lib/types';

/**
 * Category-specific questions for the guided flow.
 * ------------------------------------------------------------------
 * Every category asks only what its request actually needs. Questions are
 * grouped into four short steps followed by a review step. `showIf`
 * hides questions that do not apply (progressive disclosure).
 *
 * Answer ids that the rest of the app understands:
 *   courseCode, issueType, supportType      → used for contact recommendations
 *   details, tried, triedNote, deadline …   → used only by the on-device message builder
 */

export type StepId = 'context' | 'details' | 'tried' | 'help';
export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue | undefined>;

export interface Option {
  value: string;
  label: string;
  hint?: string;
}

export type QuestionType = 'course' | 'issue' | 'choice' | 'multi' | 'text' | 'textarea' | 'date' | 'yesno';

export interface Question {
  id: string;
  step: StepId;
  type: QuestionType;
  label: string;
  hint?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  options?: Option[];
  /** Only show labs when picking a course. */
  labCoursesOnly?: boolean;
  showIf?: (a: Answers) => boolean;
}

export interface StepMeta {
  id: StepId | 'review';
  title: string;
  short: string;
  intro: string;
}

export const STEPS: StepMeta[] = [
  { id: 'context', title: 'What do you need help with?', short: 'The basics', intro: 'A couple of quick choices so we know where this belongs.' },
  { id: 'details', title: 'Tell us a little more', short: 'Details', intro: 'A sentence or two is plenty. Write it the way you would say it to a friend.' },
  { id: 'tried', title: 'What have you already tried?', short: 'Tried so far', intro: 'Optional, but it helps the person you contact respond faster.' },
  { id: 'help', title: 'What kind of help would you prefer?', short: 'Help wanted', intro: 'This shapes who we suggest and how your request ends.' },
  { id: 'review', title: 'Review your answers', short: 'Review', intro: 'Check everything looks right. You can change any answer.' },
];

/** Step 1 names the topic, so it never repeats the category page's title. */
const FIRST_STEP_TITLES: Record<CategorySlug, string> = {
  coursework: 'Which course is it about?',
  attendance: 'What is the attendance issue?',
  lab: 'Which lab is it about?',
  technical: 'What is not working?',
  admin: 'What do you need to arrange?',
  exams: 'Which exam issue is it?',
  general: 'What kind of support do you need?',
  'not-sure': 'Tell us the basics',
};

export const stepTitle = (step: number, slug?: CategorySlug) =>
  step === 0 && slug ? FIRST_STEP_TITLES[slug] ?? STEPS[0].title : STEPS[step].title;

const is = (id: string, ...values: string[]) => (a: Answers) => values.includes(String(a[id] ?? ''));
const isNot = (id: string, ...values: string[]) => (a: Answers) => !values.includes(String(a[id] ?? ''));

export const SUPPORT_LABELS: Record<SupportType, string> = {
  explanation: 'An explanation or clarification',
  meeting: 'A short meeting or office-hours slot',
  extension: 'More time or a make-up / reschedule',
  fix: 'Get the problem fixed',
  information: 'Information on what to do next',
  review: 'A review or correction of a record or mark',
  document: 'Help with a document, form or letter',
};

const support = (value: SupportType, label = SUPPORT_LABELS[value], hint?: string): Option => ({ value, label, hint });

const YES_NO: Option[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

/** Things most students try first; each category adds its own. */
const triedCommon = {
  askedClassmates: { value: 'asked-classmates', label: 'Asked classmates or seniors' },
  checkedAnnouncements: { value: 'checked-announcements', label: 'Checked course or university announcements' },
};

const triedQuestion = (options: Option[]): Question => ({
  id: 'tried',
  step: 'tried',
  type: 'multi',
  label: 'Select anything you have already done',
  hint: 'Choose as many as apply — or none at all.',
  options,
});

const triedNote: Question = {
  id: 'triedNote',
  step: 'tried',
  type: 'textarea',
  label: 'Anything else you tried?',
  placeholder: 'e.g. I followed the steps in the lab manual twice',
  maxLength: 300,
};

const QUESTIONS: Record<CategorySlug, Question[]> = {
  coursework: [
    { id: 'courseCode', step: 'context', type: 'course', label: 'Which course is this regarding?', required: true },
    { id: 'issueType', step: 'context', type: 'issue', label: 'What is it mainly about?', required: true },
    {
      id: 'assignment', step: 'details', type: 'text', label: 'Which assignment, quiz or topic?',
      placeholder: 'e.g. Assignment 2 — Linked lists', maxLength: 80,
    },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'What part are you struggling with?',
      placeholder: 'e.g. I am not sure how the recursive insert in Question 3 should handle an empty list',
    },
    {
      id: 'concept', step: 'details', type: 'text', maxLength: 80,
      label: 'Is there a particular concept you do not understand?',
      placeholder: 'e.g. recursion, pointers, eigenvalues',
      showIf: is('issueType', 'understanding-concept', 'assignment-requirements'),
    },
    triedQuestion([
      { value: 'reviewed-notes', label: 'Reviewed the lecture slides or notes' },
      { value: 'reread-instructions', label: 'Re-read the instructions' },
      { value: 'attempted-alone', label: 'Attempted it on my own' },
      { value: 'searched-online', label: 'Looked it up in the textbook or online' },
      triedCommon.askedClassmates,
      { value: 'asked-ta', label: 'Already discussed it with the TA' },
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [
        support('explanation'),
        support('meeting'),
        support('extension', 'More time for the submission'),
        support('review', 'A review of my marks or feedback'),
        support('information', 'Information about the requirements or process'),
      ],
    },
    {
      id: 'deadline', step: 'help', type: 'date', label: 'Is there a deadline coming up?',
      hint: 'Optional. We will mention it politely so they can plan.',
    },
  ],

  attendance: [
    { id: 'issueType', step: 'context', type: 'issue', label: 'What is the situation?', required: true },
    {
      id: 'courseCode', step: 'context', type: 'course', label: 'Which course is affected?', required: true,
      showIf: isNot('issueType', 'academic-standing', 'section-change'),
    },
    {
      id: 'dates', step: 'details', type: 'text', maxLength: 80, label: 'Which date(s) or classes?',
      placeholder: 'e.g. 3 and 5 March, or the last two weeks',
      showIf: is('issueType', 'attendance-record', 'missed-class'),
    },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'Briefly, what happened?',
      hint: 'Share only what you are comfortable sharing.',
      placeholder: 'e.g. I attended the class but was marked absent — I sat in the back row',
    },
    {
      id: 'hasDocument', step: 'details', type: 'yesno', options: YES_NO,
      label: 'Do you have a supporting document (e.g. a medical certificate)?',
      showIf: is('issueType', 'missed-class', 'attendance-shortage'),
    },
    triedQuestion([
      { value: 'checked-portal', label: 'Checked my attendance on the student portal' },
      { value: 'spoke-instructor', label: 'Spoke to the instructor after class' },
      { value: 'asked-cr', label: 'Asked the class representative' },
      { value: 'read-policy', label: 'Read the attendance policy' },
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [
        support('review', 'Review or correct my attendance record'),
        support('information', 'Information about my options'),
        support('meeting', 'A short meeting to discuss it'),
        support('document', 'Submitting a document or application'),
      ],
    },
  ],

  lab: [
    { id: 'courseCode', step: 'context', type: 'course', labCoursesOnly: true, label: 'Which lab or course is involved?', required: true },
    {
      id: 'issueType', step: 'context', type: 'issue', required: true,
      label: 'Is it about equipment, software or the experiment itself?',
    },
    {
      id: 'labTask', step: 'details', type: 'text', maxLength: 80, label: 'Which lab or experiment?',
      placeholder: 'e.g. Lab 6 — Binary search trees',
    },
    {
      id: 'equipment', step: 'details', type: 'text', maxLength: 80, label: 'Which equipment, workstation or tool?',
      placeholder: 'e.g. Oscilloscope at bench 4, MATLAB on PC-12',
      showIf: is('issueType', 'equipment', 'lab-software'),
    },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'What is happening?',
      placeholder: 'e.g. The oscilloscope shows no signal on channel 2 even with a known-good probe',
    },
    {
      id: 'blocking', step: 'details', type: 'yesno', options: YES_NO, required: true,
      label: 'Does this stop you from completing the experiment?',
    },
    triedQuestion([
      { value: 'restarted-equipment', label: 'Restarted or re-connected the equipment' },
      { value: 'followed-manual', label: 'Followed the lab manual steps again' },
      { value: 'tried-other-station', label: 'Tried a different workstation or kit' },
      { value: 'asked-partner', label: 'Asked my lab partner' },
      { value: 'told-lab-staff', label: 'Mentioned it to lab staff during the session' },
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [
        support('fix', 'Get the equipment or software fixed'),
        support('explanation', 'Help understanding the procedure'),
        support('extension', 'A make-up session or more time'),
        support('information', 'Information on what to do next'),
      ],
    },
    { id: 'deadline', step: 'help', type: 'date', label: 'When is the lab task or report due?', hint: 'Optional.' },
  ],

  technical: [
    { id: 'issueType', step: 'context', type: 'issue', label: 'What kind of problem is it?', required: true },
    {
      id: 'system', step: 'context', type: 'text', required: true, maxLength: 80,
      label: 'What system or software is affected?',
      placeholder: 'e.g. Student portal login, campus Wi-Fi in the library',
    },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'What exactly happens when you try to use it?',
      placeholder: 'e.g. After entering my password the page reloads and asks me to log in again',
    },
    { id: 'hasError', step: 'details', type: 'yesno', options: YES_NO, required: true, label: 'Are you receiving an error message?' },
    {
      id: 'errorMessage', step: 'details', type: 'text', maxLength: 160, label: 'What does the error say?',
      hint: 'Copy it exactly if you can — it helps support a lot.', placeholder: 'e.g. Error 403: Access denied',
      showIf: is('hasError', 'yes'),
    },
    {
      id: 'device', step: 'details', type: 'choice', label: 'Which device are you using?',
      options: [
        { value: 'own-laptop', label: 'My own laptop' },
        { value: 'phone', label: 'My phone' },
        { value: 'lab-computer', label: 'A university / lab computer' },
      ],
    },
    {
      id: 'since', step: 'details', type: 'text', maxLength: 60, label: 'When did it start?',
      placeholder: 'e.g. yesterday evening, after I changed my password',
    },
    triedQuestion([
      { value: 'restarted-device', label: 'Restarted my device' },
      { value: 'reset-password', label: 'Reset my password' },
      { value: 'other-browser', label: 'Tried another browser or cleared the cache' },
      { value: 'other-network', label: 'Tried another network or device' },
      triedCommon.checkedAnnouncements,
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [support('fix', 'Fix the problem for me'), support('information', 'Instructions so I can fix it myself')],
    },
  ],

  admin: [
    {
      id: 'issueType', step: 'context', type: 'issue', required: true,
      label: 'Is it about registration, documents, scheduling or something else?',
    },
    {
      id: 'courseCode', step: 'context', type: 'course', label: 'Is a specific course involved?',
      hint: 'Optional — skip if not.', showIf: is('issueType', 'registration', 'scheduling'),
    },
    {
      id: 'officeGuess', step: 'context', type: 'text', maxLength: 80,
      label: 'Which department or office do you think might be involved?',
      hint: 'Optional — it is completely fine not to know.', placeholder: 'e.g. Academic office, accounts',
    },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'What do you need?',
      hint: 'Leave out ID numbers here — you can add them to the final message yourself if the office needs them.',
      placeholder: 'e.g. I need a bonafide letter for an internship application',
    },
    { id: 'deadline', step: 'details', type: 'date', label: 'Do you need it by a certain date?', hint: 'Optional.' },
    triedQuestion([
      { value: 'checked-website', label: 'Checked the website or notice board' },
      triedCommon.askedClassmates,
      { value: 'visited-office', label: 'Visited an office already' },
      { value: 'filled-form', label: 'Already filled in a form' },
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [
        support('information', 'Information about the procedure'),
        support('document', 'Getting a document, form or letter processed'),
        support('review', 'Checking or correcting a record'),
        support('meeting', 'A short meeting to discuss it'),
      ],
    },
  ],

  exams: [
    { id: 'issueType', step: 'context', type: 'issue', label: 'What is it about?', required: true },
    {
      id: 'courseCode', step: 'context', type: 'course', label: 'Which course?',
      required: true, showIf: isNot('issueType', 'exam-schedule', 'accommodation'),
    },
    {
      id: 'courseCodeOptional', step: 'context', type: 'course', label: 'Which course? (optional)',
      showIf: is('issueType', 'exam-schedule', 'accommodation'),
    },
    { id: 'assessment', step: 'details', type: 'text', maxLength: 60, label: 'Which assessment?', placeholder: 'e.g. Midterm, Quiz 3' },
    { id: 'examDate', step: 'details', type: 'date', label: 'When is or was it?', hint: 'Optional.' },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600, label: 'What is the situation?',
      placeholder: 'e.g. My Linear Algebra and DSA midterms are both scheduled for Monday at 9:00',
    },
    triedQuestion([
      { value: 'checked-datesheet', label: 'Checked the date sheet or announcements' },
      { value: 'spoke-instructor', label: 'Spoke to the instructor' },
      { value: 'asked-cr', label: 'Asked the class representative' },
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [
        support('information', 'Information about the procedure'),
        support('extension', 'Rescheduling or a make-up assessment'),
        support('review', 'Viewing or rechecking my paper'),
        support('explanation', 'Clarification of what will be covered'),
      ],
    },
  ],

  general: [
    { id: 'issueType', step: 'context', type: 'issue', label: 'What is it about?', required: true },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'In a few words, what is going on?',
      hint: 'Share only what you are comfortable with. You can keep it general.',
      placeholder: 'e.g. I have been finding it hard to keep up and would like to talk to someone',
    },
    triedQuestion([
      { value: 'talked-friends', label: 'Talked to friends or family' },
      { value: 'searched-info', label: 'Looked for information online' },
      { value: 'spoke-faculty', label: 'Spoke to a faculty member' },
    ]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [
        support('meeting', 'Talking to someone'),
        support('information', 'Information about my options'),
        support('explanation', 'Advice on what to do next'),
      ],
    },
  ],

  'not-sure': [
    {
      id: 'topic', step: 'context', type: 'text', required: true, maxLength: 80,
      label: 'In a few words, what is it about?', placeholder: 'e.g. a question about my internship letter',
    },
    {
      id: 'details', step: 'details', type: 'textarea', required: true, maxLength: 600,
      label: 'Tell us a little more', placeholder: 'A sentence or two is enough',
    },
    triedQuestion([triedCommon.askedClassmates, triedCommon.checkedAnnouncements, { value: 'searched-info', label: 'Looked for information online' }]),
    triedNote,
    {
      id: 'supportType', step: 'help', type: 'choice', required: true, label: 'What would help most?',
      options: [support('information'), support('meeting'), support('explanation', 'Advice on what to do next')],
    },
  ],
};

export function questionsFor(category: CategorySlug, step?: StepId): Question[] {
  const all = QUESTIONS[category] ?? [];
  return step ? all.filter((q) => q.step === step) : all;
}

export function visibleQuestions(category: CategorySlug, step: StepId, answers: Answers): Question[] {
  return questionsFor(category, step).filter((q) => !q.showIf || q.showIf(answers));
}

/** The course code regardless of which course question captured it. */
export function courseCodeOf(answers: Answers): string | undefined {
  const v = answers.courseCode || answers.courseCodeOptional;
  return typeof v === 'string' && v && v !== 'not-listed' ? v : undefined;
}

export function labelFor(question: Question, value: string): string {
  return question.options?.find((o) => o.value === value)?.label ?? value;
}
