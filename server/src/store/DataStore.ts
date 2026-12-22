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

/** Shared, readable text search used by both stores. */
export function matchesQuery(contact: Contact, q: string): boolean {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = [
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
  return terms.every((t) => haystack.includes(t));
}

export function sortContacts(a: Contact, b: Contact): number {
  // Offices and services first (they are general), then courses alphabetically.
  const aGeneral = a.courses.length === 0 ? 0 : 1;
  const bGeneral = b.courses.length === 0 ? 0 : 1;
  return aGeneral - bGeneral || a.name.localeCompare(b.name);
}
