import type {
  CategorySlug,
  Contact,
  ContactFilter,
  Course,
  Faq,
  HelpCategory,
  RequestLogInput,
} from '../domain/types.js';

/**
 * Everything the API needs from persistence. Two implementations:
 *  - MongoStore  (MongoDB via Mongoose)
 *  - MemoryStore (local demo mode, seeded from the same sample data)
 */
export interface DataStore {
  readonly mode: 'mongodb' | 'demo';
  listCategories(): Promise<HelpCategory[]>;
  getCategory(slug: CategorySlug): Promise<HelpCategory | null>;
  listCourses(q?: string): Promise<Course[]>;
  listContacts(filter?: ContactFilter): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | null>;
  listDepartments(): Promise<string[]>;
  listFaqs(): Promise<Faq[]>;
  logRequest(entry: RequestLogInput): Promise<void>;
  countRequestLogs(): Promise<number>;
}

const searchText = (contact: Contact) =>
  [
    contact.name,
    contact.roleLabel,
    contact.department,
    contact.description,
    contact.office ?? '',
    ...contact.courses,
    ...(contact.tags ?? []),
    ...contact.issueTypes.map((t) => t.replace(/-/g, ' ')),
  ]
    .join(' ')
    .toLowerCase();

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Shared, readable text search used by both stores. Whole words win, so "fee"
 * finds "fee" and "fees" but not "feedback". If no contact has the whole word,
 * word beginnings count, so results still appear while the student is typing.
 */
export function searchContacts(contacts: Contact[], q?: string): Contact[] {
  const terms = (q ?? '').toLowerCase().split(/\s+/).filter(Boolean).map(escapeRegex);
  if (!terms.length) return contacts;
  const find = (end: string) => {
    const patterns = terms.map((t) => new RegExp(`(?<![a-z0-9])${t}${end}`));
    return contacts.filter((c) => patterns.every((p) => p.test(searchText(c))));
  };
  const whole = find('s?(?![a-z0-9])');
  return whole.length ? whole : find('');
}

export function sortContacts(a: Contact, b: Contact): number {
  // Offices and services first (they are general), then courses alphabetically.
  const aGeneral = a.courses.length === 0 ? 0 : 1;
  const bGeneral = b.courses.length === 0 ? 0 : 1;
  return aGeneral - bGeneral || a.name.localeCompare(b.name);
}
