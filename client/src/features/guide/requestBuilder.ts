import type { CategorySlug, Contact, ContactRole, Course, HelpCategory, SupportType } from '../../lib/types';
import { asSentence, collapse, formatDate, joinList, lowerFirst, stripEnd } from '../../lib/text';
import { courseCodeOf, type Answers } from './questions';
import type { MessageLength, Signature } from './GuideContext';

/**
 * Guided Request Builder
 * ------------------------------------------------------------------
 * A deterministic, rule-based generator — no AI service and nothing leaves
 * the browser. It assembles a message from sentence templates that are
 * filled with the student's actual answers. Anything the student did not
 * tell us is left out rather than invented.
 */

export interface BuildInput {
  category: CategorySlug;
  answers: Answers;
  contact: Pick<Contact, 'role' | 'roleLabel' | 'name'> | null;
  courses: Course[];
  categoryInfo?: HelpCategory;
  signature: Signature;
  length: MessageLength;
}

export interface BuiltRequest {
  subject: string;
  body: string;
}

type Audience = 'teacher' | 'ta' | 'lab' | 'it' | 'office';

function audienceFor(role: ContactRole | undefined): Audience {
  switch (role) {
    case 'instructor':
    case 'advisor':
      return 'teacher';
    case 'ta':
      return 'ta';
    case 'lab-engineer':
      return 'lab';
    case 'it-support':
      return 'it';
    default:
      return 'office';
  }
}

const str = (v: unknown) => (typeof v === 'string' ? collapse(v) : '');
const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

/** Past-tense phrases for "what I have tried", keyed by option value. */
const TRIED_PHRASES: Record<string, string> = {
  'reviewed-notes': 'reviewed the lecture slides and notes',
  'reread-instructions': 're-read the instructions',
  'attempted-alone': 'attempted it on my own',
  'searched-online': 'looked it up in the textbook and online',
  'asked-classmates': 'asked my classmates',
  'asked-ta': 'discussed it with the TA',
  'checked-announcements': 'checked the relevant announcements',
  'checked-portal': 'checked my attendance on the student portal',
  'spoke-instructor': 'spoken to the instructor',
  'asked-cr': 'asked the class representative',
  'read-policy': 'read the attendance policy',
  'restarted-equipment': 'restarted and re-connected the equipment',
  'followed-manual': 'followed the lab manual steps again',
  'tried-other-station': 'tried a different workstation',
  'asked-partner': 'checked with my lab partner',
  'told-lab-staff': 'mentioned it to the lab staff during the session',
  'restarted-device': 'restarted my device',
  'reset-password': 'reset my password',
  'other-browser': 'tried another browser and cleared the cache',
  'other-network': 'tried another network or device',
  'checked-website': 'checked the website and notice board',
  'visited-office': 'visited the office',
  'filled-form': 'filled in the relevant form',
  'checked-datesheet': 'checked the date sheet and announcements',
  'talked-friends': 'talked to friends and family',
  'searched-info': 'looked for information online',
  'spoke-faculty': 'spoken to a faculty member',
};

const SUBJECT_NOUN: Record<SupportType, string> = {
  explanation: 'Request for clarification',
  meeting: 'Request for a short meeting',
  extension: 'Request for more time',
  fix: 'Request for assistance',
  information: 'Query',
  review: 'Request for review',
  document: 'Document request',
};

const DEVICE_PHRASE: Record<string, string> = {
  'own-laptop': 'my own laptop',
  phone: 'my phone',
  'lab-computer': 'a university lab computer',
};

interface Ctx {
  a: Answers;
  audience: Audience;
  courseName: string; // "Data Structures & Algorithms (CS-250)" or typed name
  courseCode?: string;
  issueType: string;
  issueLabel: string;
  supportType?: SupportType;
  short: boolean;
}

function courseText(answers: Answers, courses: Course[]): { name: string; code?: string } {
  const code = courseCodeOf(answers);
  const course = code ? courses.find((c) => c.code === code) : undefined;
  if (course) return { name: `${course.title} (${course.code})`, code: course.code };
  const typed = str(answers.courseCodeOther) || str(answers.courseCodeOptionalOther);
  return { name: typed, code: undefined };
}

/** "the assignment" → "Assignment 2 — Linked lists" when the student named it. */
const named = (value: string, fallback: string) => (value ? stripEnd(value) : fallback);

/** Software names keep their capital; other words are lower-cased mid-sentence. */
const PRODUCT = /^(arduino|proteus|multisim|matlab|quartus|modelsim|keil|vivado|windows|python|excel)\b/i;

/** "Oscilloscope at bench 4" → "the oscilloscope at bench 4", so it reads naturally after "a problem with". */
export function asObject(value: string): string {
  const v = stripEnd(value);
  if (!v || PRODUCT.test(v)) return v;
  const lower = lowerFirst(v);
  const hasArticle = /^(the|a|an|my|our|this|that|these|those|one|some|two|both|all|your)\b/i.test(v);
  const isNameOrNumbered = lower === v && /^[A-Z0-9]/.test(v); // "PC-12"
  const numbered = /^[a-z]+ \d+\b/i.test(v); // "workstation 5"
  return hasArticle || isNameOrNumbered || numbered ? lower : `the ${lower}`;
}

// ---------------------------------------------------------------- problem statements

function problemStatement(category: CategorySlug, c: Ctx): string {
  const a = c.a;
  const inCourse = c.courseName ? ` in ${c.courseName}` : '';
  const forCourse = c.courseName ? ` for ${c.courseName}` : '';
  switch (category) {
    case 'coursework': {
      const work = named(str(a.assignment), 'the current assignment');
      const concept = str(a.concept);
      switch (c.issueType) {
        case 'understanding-concept':
          return `I am finding it difficult to understand ${concept ? stripEnd(concept) : 'part of the course material'}${str(a.assignment) ? ` while working on ${work}` : ''}${inCourse}.`;
        case 'assignment-requirements':
          return `I would like to clarify some of the requirements for ${work}${inCourse}${concept ? `, particularly regarding ${stripEnd(concept)}` : ''}.`;
        case 'submission':
          return `I am facing a problem with submitting ${named(str(a.assignment), 'my assignment')}${forCourse}.`;
        case 'grading-feedback':
          return `I have a question about the marks and feedback I received for ${named(str(a.assignment), 'a recent assessment')}${inCourse}.`;
        case 'extension':
          return `I am writing regarding the deadline for ${work}${inCourse}.`;
      }
      break;
    }
    case 'attendance': {
      const dates = str(a.dates);
      switch (c.issueType) {
        case 'attendance-record':
          return `I noticed that my attendance record${forCourse} may not be correct${dates ? ` for ${stripEnd(dates)}` : ''}.`;
        case 'missed-class':
          return `I was unable to attend ${dates ? `classes on ${stripEnd(dates)}` : 'some recent classes'}${c.courseName ? ` of ${c.courseName}` : ''}.`;
        case 'attendance-shortage':
          return `I am concerned that my attendance${inCourse} is close to the required minimum.`;
        case 'academic-standing':
          return 'I would appreciate some guidance regarding my academic standing.';
        case 'section-change':
          return 'I am writing regarding a section change or timetable clash.';
      }
      break;
    }
    case 'lab': {
      const task = named(str(a.labTask), 'the lab session');
      const equipment = str(a.equipment);
      const where = c.courseName ? ` of the ${c.courseName} lab` : '';
      switch (c.issueType) {
        case 'equipment':
          return `During ${task}${where}, I am facing a problem with ${equipment ? asObject(equipment) : 'the lab equipment'}.`;
        case 'lab-software':
          return `During ${task}${where}, I am facing a problem with ${equipment ? stripEnd(equipment) : 'the lab software'}.`;
        case 'experiment':
          return `I am having difficulty understanding the procedure for ${named(str(a.labTask), 'the current experiment')}${where}.`;
        case 'lab-report':
          return `I have a question about the lab report for ${named(str(a.labTask), 'the current experiment')}${where}.`;
        case 'lab-makeup':
          return `I was unable to attend ${named(str(a.labTask), 'a recent lab session')}${where} and would like to ask about making it up.`;
      }
      break;
    }
    case 'technical':
      return `I am having trouble with ${stripEnd(lowerFirst(str(a.system))) || 'a university system'}.`;
    case 'admin': {
      switch (c.issueType) {
        case 'registration':
          return `I am writing regarding course registration${c.courseName ? ` for ${c.courseName}` : ''}.`;
        case 'documents':
          return 'I am writing to request help with an official document.';
        case 'scheduling':
          return `I am writing regarding a timetable or scheduling matter${c.courseName ? ` for ${c.courseName}` : ''}.`;
        case 'fees':
          return 'I have a query regarding my fees.';
        case 'id-card':
          return 'I am writing regarding my student ID card.';
      }
      break;
    }
    case 'exams': {
      const assessment = str(a.assessment);
      const which = named(assessment, 'the upcoming assessment');
      switch (c.issueType) {
        case 'exam-schedule':
          return `I am writing regarding the schedule for ${named(assessment, 'an upcoming exam')}${inCourse}.`;
        case 'missed-exam':
          return `I was unable to attend ${named(assessment, 'a recent assessment')}${inCourse}.`;
        case 'recheck':
          return `I would like to request to view my paper for ${named(assessment, 'a recent assessment')}${inCourse}.`;
        case 'exam-content':
          return `I would like to ask what ${which}${inCourse} will cover.`;
        case 'accommodation':
          return `I would like to ask about exam accommodations for ${named(assessment, 'upcoming exams')}.`;
      }
      break;
    }
    case 'general': {
      switch (c.issueType) {
        case 'wellbeing':
          return 'I have been going through a difficult time recently and would like some support.';
        case 'hostel':
          return 'I have a query regarding hostel accommodation.';
        case 'guidance':
          return 'I would appreciate some guidance on an academic matter.';
        case 'campus-facilities':
          return 'I have a query regarding campus facilities.';
      }
      return 'I would appreciate some help with a matter.';
    }
    case 'not-sure':
      return `I am writing regarding ${stripEnd(lowerFirst(str(a.topic))) || 'a matter I need some help with'}.`;
  }
  return `I am writing regarding ${c.issueLabel.toLowerCase() || 'a matter I need some help with'}.`;
}

/** Integrates the student's own description without rewriting their meaning. */
function detailSentence(details: string): string {
  const d = collapse(details);
  if (!d) return '';
  const singleShortSentence = d.length <= 140 && !/[.!?]\s+\S/.test(d);
  if (singleShortSentence && !/^(i|my|we|our|the|this|it|there)\b/i.test(d)) {
    return `Specifically, ${lowerFirst(asSentence(d))}`;
  }
  return asSentence(d);
}

function extraFacts(category: CategorySlug, c: Ctx): string[] {
  const a = c.a;
  const out: string[] = [];
  if (category === 'lab') {
    if (a.blocking === 'yes') out.push('This is currently preventing me from completing the experiment.');
    if (a.blocking === 'no') out.push('I can continue for now, but I would like to resolve it.');
  }
  if (category === 'technical') {
    const err = str(a.errorMessage);
    if (a.hasError === 'yes') out.push(err ? `The error message says: “${stripEnd(err)}”.` : 'I am receiving an error message.');
    if (a.hasError === 'no') out.push('No error message is shown.');
    const device = DEVICE_PHRASE[str(a.device)];
    if (device && !c.short) out.push(`This happens on ${device}.`);
    const since = stripEnd(str(a.since));
    if (since && !c.short) out.push(`It started ${lowerFirst(since)}.`);
  }
  if ((category === 'attendance') && a.hasDocument === 'yes') {
    out.push('I have a supporting document that I can share.');
  }
  if (category === 'exams') {
    const date = formatDate(str(a.examDate));
    if (date) out.push(c.issueType === 'missed-exam' ? `It took place on ${date}.` : `It is scheduled for ${date}.`);
  }
  return out;
}

function triedParagraph(c: Ctx): string {
  const tried = list(c.a.tried)
    .map((v) => {
      // Talking to the instructor about "the TA" reads better as "your TA".
      if (v === 'asked-ta' && c.audience === 'ta') return 'already asked about it in a TA session';
      return TRIED_PHRASES[v];
    })
    .filter(Boolean);
  const note = asSentence(str(c.a.triedNote));
  if (!tried.length && !note) return '';
  const first = tried.length ? `So far, I have ${joinList(tried)}${c.short ? '' : ', but I am still unsure how to proceed'}.` : '';
  return [first, note].filter(Boolean).join(' ');
}

function askSentence(category: CategorySlug, c: Ctx): string {
  const officeHours = c.audience === 'teacher' ? 'during your office hours' : c.audience === 'ta' ? 'during TA hours' : 'at a convenient time';
  switch (c.supportType) {
    case 'explanation':
      if (category === 'exams') return 'Could you please clarify which topics the assessment will cover?';
      if (category === 'general' || category === 'not-sure') return 'I would be grateful for your advice on what I should do next.';
      return 'I would be grateful if you could clarify this for me, or point me to material that might help.';
    case 'meeting':
      if (category === 'general') return 'Would it be possible to speak with someone about this? Please let me know how I can arrange a time.';
      return `Would it be possible to meet briefly ${officeHours} to discuss this? Please let me know a time that suits you.`;
    case 'extension':
      if (category === 'lab') return 'Could you please let me know whether a make-up session or some extra time would be possible?';
      if (category === 'exams') return 'Could you please let me know whether rescheduling or a make-up assessment is possible, and what the procedure is?';
      return 'If possible, I would like to request a short extension. I would be grateful for your consideration.';
    case 'review':
      if (category === 'exams') return 'Could you please let me know how I can view or recheck my paper?';
      if (category === 'attendance') return 'Could you please review my attendance record and correct it if needed?';
      return 'Could you please review this when convenient and let me know whether anything needs to be corrected?';
    case 'fix':
      return 'Could you please look into this and help me resolve it?';
    case 'document':
      return 'Could you please guide me on how to submit or obtain the required document?';
    case 'information':
    default:
      if (category === 'technical') return 'Could you please let me know the steps I should follow to fix this myself?';
      return 'Could you please let me know what steps I should take?';
  }
}

function deadlineSentence(category: CategorySlug, c: Ctx): string {
  const date = formatDate(str(c.a.deadline));
  if (!date) return '';
  if (category === 'admin') return `I would need this by ${date}, if possible.`;
  if (category === 'lab') return `The lab task is due on ${date}, so a response before then would be very helpful.`;
  return `As the deadline is ${date}, a response before then would be very helpful.`;
}

function greeting(audience: Audience, contact: BuildInput['contact']): string {
  if (audience === 'it') return `Dear ${contact?.roleLabel ?? 'IT Support'} Team,`;
  return "Dear Sir/Ma'am,";
}

function introduction(category: CategorySlug, c: Ctx, sig: Signature): string {
  const cls = stripEnd(sig.classSection);
  if ((c.audience === 'teacher' || c.audience === 'ta') && c.courseName && category !== 'general') {
    return `I am a student in your ${c.courseName} class${cls ? ` (${cls})` : ''}.`;
  }
  if (c.audience === 'lab' && c.courseName) return `I am a student in the ${c.courseName} lab${cls ? ` (${cls})` : ''}.`;
  return `I am an undergraduate student at NUST SEECS${cls ? ` (${cls})` : ''}.`;
}

function subjectLine(category: CategorySlug, c: Ctx): string {
  const noun = c.supportType ? SUBJECT_NOUN[c.supportType] : 'Query';
  const a = c.a;
  const code = c.courseCode ? ` (${c.courseCode})` : '';
  let topic: string;
  switch (category) {
    case 'coursework':
      topic = stripEnd(str(a.assignment)) || c.issueLabel;
      break;
    case 'lab':
      topic = stripEnd(str(a.labTask)) || `Lab ${c.issueLabel.toLowerCase()}`;
      break;
    case 'technical':
      topic = stripEnd(str(a.system)) || c.issueLabel;
      break;
    case 'exams':
      topic = stripEnd(str(a.assessment)) ? `${stripEnd(str(a.assessment))} — ${c.issueLabel.toLowerCase()}` : c.issueLabel;
      break;
    case 'not-sure':
      topic = stripEnd(str(a.topic)) || 'General query';
      break;
    default:
      topic = c.issueLabel;
  }
  const subject = `${noun}: ${topic.charAt(0).toUpperCase()}${topic.slice(1)}${code}`;
  return subject.length > 110 ? `${subject.slice(0, 107).trimEnd()}…` : subject;
}

function signOff(sig: Signature): string {
  const name = collapse(sig.name) || '[Your name]';
  const cls = collapse(sig.classSection) || '[Class and section]';
  return `Regards,\n${name}\n${cls}, NUST SEECS`;
}

/** Turns "My attendance record looks wrong" into a neutral noun phrase for subjects. */
function neutralIssueLabel(label: string): string {
  return label
    .replace(/^I (missed|am close to)/i, (m) => (m.toLowerCase().includes('missed') ? 'Missed' : 'Close to'))
    .replace(/^My /i, '')
    .replace(/ looks wrong$/i, ' correction')
    .replace(/^I /, '');
}

export function buildRequest(input: BuildInput): BuiltRequest {
  const { category, answers, contact, courses, categoryInfo, signature, length } = input;
  const course = courseText(answers, courses);
  const issueType = str(answers.issueType);
  const issueLabel = neutralIssueLabel(categoryInfo?.issueTypes.find((i) => i.value === issueType)?.label ?? '');
  const c: Ctx = {
    a: answers,
    audience: audienceFor(contact?.role),
    courseName: course.name,
    courseCode: course.code,
    issueType,
    issueLabel,
    supportType: (str(answers.supportType) || undefined) as SupportType | undefined,
    short: length === 'short',
  };

  const problem = [problemStatement(category, c), detailSentence(str(answers.details)), ...extraFacts(category, c)]
    .filter(Boolean)
    .join(' ');
  const tried = triedParagraph(c);
  const ask = [askSentence(category, c), deadlineSentence(category, c)].filter(Boolean).join(' ');

  const paragraphs =
    length === 'short'
      ? [greeting(c.audience, contact), problem, ask, `Thank you.\n\n${signOff(signature)}`]
      : [
          greeting(c.audience, contact),
          `I hope you are doing well. ${introduction(category, c, signature)}`,
          problem,
          tried,
          ask,
          'Thank you for your time and assistance.',
          signOff(signature),
        ];

  return { subject: subjectLine(category, c), body: paragraphs.filter(Boolean).join('\n\n') };
}
