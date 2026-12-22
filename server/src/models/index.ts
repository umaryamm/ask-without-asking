import mongoose, { Schema } from 'mongoose';
import {
  CATEGORY_SLUGS,
  CONTACT_ROLES,
  SUPPORT_TYPES,
  VERIFICATION_STATUSES,
  type Contact,
  type Course,
  type Faq,
  type HelpCategory,
  type RequestLogInput,
} from '../domain/types.js';

/** Strip Mongo internals so API responses look the same in both data modes. */
const toJSON = {
  versionKey: false,
  transform: (_doc: unknown, ret: Record<string, unknown>) => {
    delete ret._id;
    return ret;
  },
};

const IssueTypeSchema = new Schema(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    phrase: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const HelpCategorySchema = new Schema<HelpCategory>(
  {
    slug: { type: String, enum: CATEGORY_SLUGS, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    shortName: { type: String, required: true, trim: true, maxlength: 40 },
    description: { type: String, required: true, maxlength: 300 },
    covers: { type: [String], default: [] },
    icon: { type: String, required: true },
    keywords: { type: [String], default: [] },
    issueTypes: { type: [IssueTypeSchema], default: [] },
    order: { type: Number, required: true, min: 0 },
  },
  { timestamps: true, toJSON },
);

const CourseSchema = new Schema<Course>(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true, match: /^[A-Z]{2,5}-\d{3}$/ },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    department: { type: String, required: true, trim: true },
    hasLab: { type: Boolean, default: false },
    isSample: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON },
);

const ContactSchema = new Schema<Contact>(
  {
    id: { type: String, required: true, unique: true, trim: true, match: /^[a-z0-9-]+$/ },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, enum: CONTACT_ROLES, required: true },
    roleLabel: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true, index: true },
    categories: { type: [String], enum: CATEGORY_SLUGS, required: true, index: true },
    courses: { type: [String], default: [], index: true },
    issueTypes: { type: [String], default: [] },
    supportTypes: { type: [String], enum: SUPPORT_TYPES, default: [] },
    email: { type: String, trim: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    office: { type: String, trim: true },
    availability: { type: String, trim: true },
    preferredChannel: { type: String, trim: true },
    description: { type: String, required: true, maxlength: 400 },
    tags: { type: [String], default: [] },
    verificationStatus: { type: String, enum: VERIFICATION_STATUSES, required: true, default: 'demo' },
    priority: { type: Number, default: 2, min: 0, max: 10 },
  },
  { timestamps: true, toJSON },
);
ContactSchema.index({ name: 'text', roleLabel: 'text', description: 'text', department: 'text' });

const FaqSchema = new Schema<Faq>(
  {
    id: { type: String, required: true, unique: true },
    question: { type: String, required: true, maxlength: 200 },
    answer: { type: String, required: true, maxlength: 1200 },
    topic: { type: String, enum: ['contacts', 'privacy', 'using-the-app'], required: true },
    order: { type: Number, required: true },
  },
  { timestamps: true, toJSON },
);

/**
 * Optional, opt-in usage log. Stores ONLY structured, anonymous metadata.
 * No message text, no names, no IDs, no IP addresses.
 */
const RequestLogSchema = new Schema<RequestLogInput>(
  {
    category: { type: String, enum: CATEGORY_SLUGS, required: true },
    issueType: { type: String, maxlength: 60 },
    supportType: { type: String, enum: SUPPORT_TYPES },
    contactId: { type: String, maxlength: 80 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON },
);

export const HelpCategoryModel = mongoose.models.HelpCategory ?? mongoose.model('HelpCategory', HelpCategorySchema);
export const CourseModel = mongoose.models.Course ?? mongoose.model('Course', CourseSchema);
export const ContactModel = mongoose.models.Contact ?? mongoose.model('Contact', ContactSchema);
export const FaqModel = mongoose.models.Faq ?? mongoose.model('Faq', FaqSchema);
export const RequestLogModel = mongoose.models.RequestLog ?? mongoose.model('RequestLog', RequestLogSchema);
