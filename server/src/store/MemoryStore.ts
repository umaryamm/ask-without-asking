import { categories as seedCategories } from '../data/categories.js';
import { contacts as seedContacts, courses as seedCourses, faqs as seedFaqs } from '../data/directory.js';
import type { CategorySlug, ContactFilter, RequestLogInput } from '../domain/types.js';
import { matchesQuery, sortContacts, type DataStore } from './DataStore.js';

/** Demo mode: the sample data held in memory. Request logs are lost on restart. */
export class MemoryStore implements DataStore {
  readonly mode = 'demo' as const;
  private readonly logs: (RequestLogInput & { createdAt: Date })[] = [];

  async listCategories() {
    return [...seedCategories].sort((a, b) => a.order - b.order);
  }

  async getCategory(slug: CategorySlug) {
    return seedCategories.find((c) => c.slug === slug) ?? null;
  }

  async listCourses(q?: string) {
    const needle = q?.trim().toLowerCase();
    return seedCourses
      .filter((c) => !needle || `${c.code} ${c.title}`.toLowerCase().includes(needle))
      .sort((a, b) => a.code.localeCompare(b.code));
  }

  async listContacts(filter: ContactFilter = {}) {
    return seedContacts
      .filter((c) => !filter.category || c.categories.includes(filter.category))
      .filter((c) => !filter.department || c.department === filter.department)
      .filter((c) => !filter.role || c.role === filter.role)
      .filter((c) => !filter.course || c.courses.includes(filter.course))
      .filter((c) => !filter.q || matchesQuery(c, filter.q))
      .sort(sortContacts);
  }

  async getContact(id: string) {
    return seedContacts.find((c) => c.id === id) ?? null;
  }

  async listDepartments() {
    return [...new Set(seedContacts.map((c) => c.department))].sort();
  }

  async listFaqs() {
    return [...seedFaqs].sort((a, b) => a.order - b.order);
  }

  async logRequest(entry: RequestLogInput) {
    this.logs.push({ ...entry, createdAt: new Date() });
  }

  async countRequestLogs() {
    return this.logs.length;
  }
}
