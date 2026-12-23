import type { HelpCategory } from '../domain/types.js';

/**
 * Help categories. Keywords power the transparent "describe it in your own words"
 * matcher on the client. They are plain words — no hidden model.
 */
export const categories: HelpCategory[] = [
  {
    slug: 'coursework',
    name: 'Coursework & Assignments',
    shortName: 'Coursework',
    description: 'Understanding a topic, assignment instructions, submissions or feedback.',
    covers: ['A concept from lectures you are stuck on', 'Unclear assignment requirements', 'Submission or deadline questions'],
    icon: 'book-open',
    keywords: [
      'assignment', 'homework', 'project', 'concept', 'understand', 'lecture', 'lectures', 'topic',
      'deadline', 'extension', 'submit', 'submission', 'instructions', 'rubric', 'problem set',
      'code', 'coding', 'slides', 'course', 'tutorial', 'feedback', 'plagiarism', 'group project',
      // Roman Urdu
      'parhai', 'padhai', 'kaam jama', 'mohlat',
    ],
    issueTypes: [
      { value: 'understanding-concept', label: 'Understanding a concept or topic', phrase: 'understanding course material' },
      { value: 'assignment-requirements', label: 'Assignment instructions or requirements', phrase: 'assignment requirements' },
      { value: 'submission', label: 'Submitting work (portal, format, deadline)', phrase: 'an assignment submission' },
      { value: 'grading-feedback', label: 'Marks or feedback on coursework', phrase: 'coursework marks or feedback' },
      { value: 'extension', label: 'Needing more time', phrase: 'an assignment deadline' },
    ],
    order: 1,
  },
  {
    slug: 'attendance',
    name: 'Attendance & Academic Issues',
    shortName: 'Attendance',
    description: 'Attendance records, missed classes, sections and academic standing.',
    covers: ['Attendance marked incorrectly', 'Classes missed due to illness or emergency', 'Section or timetable clashes'],
    icon: 'calendar-check',
    keywords: [
      'attendance', 'absent', 'absence', 'present', 'marked absent', 'shortage', 'medical', 'leave',
      'sick', 'missed class', 'missed classes', 'section', 'warning', 'probation', 'gpa', 'cgpa',
      'academic standing', 'clash', 'emergency',
      // Roman Urdu
      'hazri', 'haazri', 'haziri', 'ghair hazir', 'gair hazir', 'chutti', 'chhutti', 'bimar', 'beemar', 'class miss', 'classes miss',
    ],
    issueTypes: [
      { value: 'attendance-record', label: 'My attendance record looks wrong', phrase: 'an attendance record' },
      { value: 'missed-class', label: 'I missed classes (illness, emergency)', phrase: 'missed classes' },
      { value: 'attendance-shortage', label: 'I am close to an attendance shortage', phrase: 'an attendance shortage' },
      { value: 'academic-standing', label: 'Academic standing or progress', phrase: 'academic standing' },
      { value: 'section-change', label: 'Section change or timetable clash', phrase: 'a section or timetable clash' },
    ],
    order: 2,
  },
  {
    slug: 'lab',
    name: 'Laboratory Assistance',
    shortName: 'Labs',
    description: 'Lab equipment, software tools, experiments, manuals and make-up labs.',
    covers: ['Equipment not working during a lab', 'Simulation or lab software problems', 'Unclear experiment procedure'],
    icon: 'flask-conical',
    keywords: [
      'lab', 'labs', 'laboratory', 'experiment', 'equipment', 'oscilloscope', 'breadboard', 'multimeter',
      'simulation', 'proteus', 'matlab', 'multisim', 'lab manual', 'lab report', 'instrument', 'kit',
      'circuit', 'sensor', 'arduino', 'fpga', 'workstation', 'lab engineer', 'lab task',
      // Roman Urdu
      'tajurba', 'tajruba', 'machine kharab',
    ],
    issueTypes: [
      { value: 'equipment', label: 'Equipment or hardware', phrase: 'laboratory equipment' },
      { value: 'lab-software', label: 'Software or simulation tools', phrase: 'lab software' },
      { value: 'experiment', label: 'Understanding the experiment or procedure', phrase: 'a lab experiment' },
      { value: 'lab-report', label: 'Lab report or manual', phrase: 'a lab report' },
      { value: 'lab-makeup', label: 'Missed lab or make-up session', phrase: 'a missed lab session' },
    ],
    order: 3,
  },
  {
    slug: 'technical',
    name: 'Technical & IT Issues',
    shortName: 'Technical',
    description: 'Portal access, the LMS, campus Wi-Fi, university email and software licences.',
    covers: ['Cannot log in to a university system', 'Campus Wi-Fi not connecting', 'An error message you do not understand'],
    icon: 'laptop',
    keywords: [
      'wifi', 'wi-fi', 'internet', 'password', 'login', 'log in', 'portal', 'account', 'lms', 'email',
      'outlook', 'software', 'license', 'licence', 'install', 'error', 'crash', 'network', 'vpn', 'cms',
      'reset', 'locked out', 'not loading', 'website',
      // Roman Urdu
      'net nahi', 'khul nahi', 'nahi khul', 'laptop',
    ],
    issueTypes: [
      { value: 'portal-access', label: 'Student portal or account access', phrase: 'student portal access' },
      { value: 'lms', label: 'LMS or course website', phrase: 'the LMS' },
      { value: 'wifi', label: 'Campus Wi-Fi or network', phrase: 'campus network access' },
      { value: 'email-account', label: 'University email account', phrase: 'a university email account' },
      { value: 'software-license', label: 'Software licences or installation', phrase: 'a software licence' },
    ],
    order: 4,
  },
  {
    slug: 'admin',
    name: 'Registration & Administrative Matters',
    shortName: 'Administrative',
    description: 'Course registration, documents and letters, scheduling, fees and ID cards.',
    covers: ['Adding or dropping a course', 'Requesting a letter or transcript', 'Fee or ID card questions'],
    icon: 'clipboard-list',
    keywords: [
      'registration', 'register', 'add drop', 'add/drop', 'drop course', 'transcript', 'certificate',
      'letter', 'document', 'documents', 'fee', 'fees', 'challan', 'scholarship', 'timetable', 'id card',
      'card', 'verification', 'degree', 'admission', 'bonafide', 'form', 'office',
      // Roman Urdu
      'dakhla', 'daakhla', 'darkhwast', 'darkhast', 'raseed', 'wazifa', 'dastavez',
    ],
    issueTypes: [
      { value: 'registration', label: 'Course registration or add/drop', phrase: 'course registration' },
      { value: 'documents', label: 'Documents or letters (transcripts, certificates)', phrase: 'an official document request' },
      { value: 'scheduling', label: 'Timetable or scheduling', phrase: 'scheduling' },
      { value: 'fees', label: 'Fees or finance', phrase: 'a fee query' },
      { value: 'id-card', label: 'ID card or campus access', phrase: 'an ID card' },
    ],
    order: 5,
  },
  {
    slug: 'exams',
    name: 'Exams & Assessments',
    shortName: 'Exams',
    description: 'Exam schedules and clashes, missed assessments, rechecking and accommodations.',
    covers: ['Two exams scheduled at the same time', 'Missed a quiz or exam', 'Viewing or rechecking a paper'],
    icon: 'file-check',
    keywords: [
      'exam', 'exams', 'midterm', 'mid term', 'final', 'finals', 'quiz', 'paper', 'recheck', 'rechecking',
      'result', 'sessional', 'datesheet', 'date sheet', 'invigilator', 'retake', 'missed exam', 'marks',
      'grade', 'accommodation', 'extra time',
      // Roman Urdu
      'imtihan', 'imtehan', 'parcha', 'natija', 'nateeja', 'number kam', 'numbers kam',
    ],
    issueTypes: [
      { value: 'exam-schedule', label: 'Exam dates or a schedule clash', phrase: 'an exam schedule' },
      { value: 'missed-exam', label: 'I missed an exam or quiz', phrase: 'a missed assessment' },
      { value: 'recheck', label: 'Viewing or rechecking a paper', phrase: 'rechecking an assessment' },
      { value: 'exam-content', label: 'What an assessment will cover', phrase: 'assessment content' },
      { value: 'accommodation', label: 'Exam accommodations', phrase: 'exam accommodations' },
    ],
    order: 6,
  },
  {
    slug: 'general',
    name: 'General University Support',
    shortName: 'General support',
    description: 'Wellbeing, hostel matters, campus facilities and general guidance.',
    covers: ['Feeling overwhelmed or stressed', 'Hostel or accommodation questions', 'Not knowing what to do next'],
    icon: 'life-buoy',
    keywords: [
      'stress', 'stressed', 'anxious', 'anxiety', 'overwhelmed', 'counselling', 'counseling', 'hostel',
      'mess', 'transport', 'wellbeing', 'well-being', 'mental', 'personal', 'family', 'homesick', 'advice',
      'guidance', 'club', 'society', 'accommodation', 'lonely', 'struggling', 'facility', 'facilities',
      // Roman Urdu
      'pareshan', 'pareshani', 'udaas', 'akela', 'akeli', 'tanhai', 'zehni', 'mashwara', 'depression', 'depressed', 'counsellor', 'counselor',
    ],
    issueTypes: [
      { value: 'wellbeing', label: 'Stress, wellbeing or a personal difficulty', phrase: 'wellbeing' },
      { value: 'hostel', label: 'Hostel or accommodation', phrase: 'hostel accommodation' },
      { value: 'guidance', label: 'General academic guidance', phrase: 'general academic guidance' },
      { value: 'campus-facilities', label: 'Campus facilities', phrase: 'campus facilities' },
      { value: 'other-support', label: 'Something else', phrase: 'a general matter' },
    ],
    order: 7,
  },
  {
    slug: 'not-sure',
    name: 'Other / Not Sure',
    shortName: 'Not sure',
    description: 'Describe it in your own words or answer two quick questions — we will suggest where it fits.',
    covers: ['You do not know which office handles it', 'It does not fit the other categories', 'You just want a starting point'],
    icon: 'compass',
    keywords: [],
    issueTypes: [
      { value: 'other-support', label: 'Something else', phrase: 'a general matter' },
    ],
    order: 8,
  },
];
