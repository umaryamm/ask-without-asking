import { categories } from '../data/categories.js';
import { contacts, courses, faqs } from '../data/directory.js';
import { ContactModel, CourseModel, FaqModel, HelpCategoryModel } from '../models/index.js';

/** Replaces reference collections with the sample data. Request logs are left untouched. */
export async function seedDatabase() {
  await Promise.all([
    HelpCategoryModel.deleteMany({}),
    CourseModel.deleteMany({}),
    ContactModel.deleteMany({}),
    FaqModel.deleteMany({}),
  ]);
  await HelpCategoryModel.insertMany(categories);
  await CourseModel.insertMany(courses);
  await ContactModel.insertMany(contacts);
  await FaqModel.insertMany(faqs);
  await Promise.all([ContactModel.syncIndexes(), CourseModel.syncIndexes(), HelpCategoryModel.syncIndexes()]);
  return { categories: categories.length, courses: courses.length, contacts: contacts.length, faqs: faqs.length };
}

export async function isDatabaseEmpty() {
  return (await HelpCategoryModel.estimatedDocumentCount()) === 0;
}
