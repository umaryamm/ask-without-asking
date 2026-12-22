import type { CategorySlug, Contact, ContactFilter, RequestLogInput } from '../domain/types.js';
import { ContactModel, CourseModel, FaqModel, HelpCategoryModel, RequestLogModel } from '../models/index.js';
import { matchesQuery, sortContacts, type DataStore } from './DataStore.js';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** MongoDB-backed store. Assumes `mongoose.connect` has already succeeded. */
export class MongoStore implements DataStore {
  readonly mode = 'mongodb' as const;

  async listCategories() {
    const docs = await HelpCategoryModel.find().sort({ order: 1 });
    return docs.map((d) => d.toJSON());
  }

  async getCategory(slug: CategorySlug) {
    const doc = await HelpCategoryModel.findOne({ slug });
    return doc ? doc.toJSON() : null;
  }

  async listCourses(q?: string) {
    const needle = q?.trim();
    const query = needle
      ? { $or: [{ code: new RegExp(escapeRegex(needle), 'i') }, { title: new RegExp(escapeRegex(needle), 'i') }] }
      : {};
    const docs = await CourseModel.find(query).sort({ code: 1 });
    return docs.map((d) => d.toJSON());
  }

  async listContacts(filter: ContactFilter = {}) {
    const query: Record<string, unknown> = {};
    if (filter.category) query.categories = filter.category;
    if (filter.department) query.department = filter.department;
    if (filter.role) query.role = filter.role;
    if (filter.course) query.courses = filter.course;
    const docs = await ContactModel.find(query);
    const contacts: Contact[] = docs.map((d) => d.toJSON());
    // Free-text matching is done the same way in both modes so results are consistent.
    return contacts.filter((c) => !filter.q || matchesQuery(c, filter.q)).sort(sortContacts);
  }

  async getContact(id: string) {
    const doc = await ContactModel.findOne({ id });
    return doc ? doc.toJSON() : null;
  }

  async listDepartments() {
    const values: string[] = await ContactModel.distinct('department');
    return values.sort();
  }

  async listFaqs() {
    const docs = await FaqModel.find().sort({ order: 1 });
    return docs.map((d) => d.toJSON());
  }

  async logRequest(entry: RequestLogInput) {
    await RequestLogModel.create(entry);
  }

  async countRequestLogs() {
    return RequestLogModel.countDocuments();
  }
}
