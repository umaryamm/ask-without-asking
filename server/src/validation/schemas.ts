import { z } from 'zod';
import { CATEGORY_SLUGS, CONTACT_ROLES, SUPPORT_TYPES } from '../domain/types.js';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const courseCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2,5}-\d{3}$/, 'Course code should look like CS-110')
  .optional();

export const ContactQuerySchema = z.object({
  q: optionalText(80),
  category: z.enum(CATEGORY_SLUGS).optional(),
  department: optionalText(120),
  role: z.enum(CONTACT_ROLES).optional(),
  course: courseCode,
});

export const CourseQuerySchema = z.object({ q: optionalText(60) });

export const SlugParamSchema = z.object({ slug: z.enum(CATEGORY_SLUGS) });
export const IdParamSchema = z.object({ id: z.string().trim().regex(/^[a-z0-9-]{1,80}$/, 'Invalid contact id') });

/**
 * Recommendation input is deliberately structured. The student's free-text
 * description is never sent to the server.
 */
export const RecommendationSchema = z
  .object({
    category: z.enum(CATEGORY_SLUGS),
    courseCode,
    issueType: z.string().trim().regex(/^[a-z-]{2,40}$/).optional(),
    supportType: z.enum(SUPPORT_TYPES).optional(),
  })
  .strict();

export const RequestLogSchema = z
  .object({
    category: z.enum(CATEGORY_SLUGS),
    issueType: z.string().trim().regex(/^[a-z-]{2,40}$/).optional(),
    supportType: z.enum(SUPPORT_TYPES).optional(),
    contactId: z.string().trim().regex(/^[a-z0-9-]{1,80}$/).optional(),
  })
  .strict();
