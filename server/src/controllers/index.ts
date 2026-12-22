import type { Request, Response } from 'express';
import type { AppConfig } from '../config.js';
import type { CategorySlug, ContactFilter, RequestLogInput } from '../domain/types.js';
import { HttpError } from '../middleware/errors.js';
import { recommend, type RecommendationInput } from '../services/recommendation.js';
import type { DataStore } from '../store/index.js';

/**
 * Controllers are plain functions created around a DataStore, so the same
 * code runs against MongoDB or demo data.
 */
export function createControllers(store: DataStore, config: AppConfig) {
  return {
    health: async (_req: Request, res: Response) => {
      res.json({ status: 'ok', dataMode: store.mode });
    },

    config: async (_req: Request, res: Response) => {
      res.json({ dataMode: store.mode, requestLoggingEnabled: config.requestLoggingEnabled });
    },

    listCategories: async (_req: Request, res: Response) => {
      res.json({ data: await store.listCategories() });
    },

    getCategory: async (_req: Request, res: Response) => {
      const { slug } = res.locals.params as { slug: CategorySlug };
      const category = await store.getCategory(slug);
      if (!category) throw new HttpError(404, 'That help category does not exist.', 'CATEGORY_NOT_FOUND');
      res.json({ data: category });
    },

    listCourses: async (_req: Request, res: Response) => {
      const { q } = res.locals.query as { q?: string };
      res.json({ data: await store.listCourses(q) });
    },

    listContacts: async (_req: Request, res: Response) => {
      const filter = res.locals.query as ContactFilter;
      const data = await store.listContacts(filter);
      res.json({ data, meta: { count: data.length } });
    },

    getContact: async (_req: Request, res: Response) => {
      const { id } = res.locals.params as { id: string };
      const contact = await store.getContact(id);
      if (!contact) throw new HttpError(404, 'We could not find that contact.', 'CONTACT_NOT_FOUND');
      res.json({ data: contact });
    },

    listDepartments: async (_req: Request, res: Response) => {
      res.json({ data: await store.listDepartments() });
    },

    listFaqs: async (_req: Request, res: Response) => {
      res.json({ data: await store.listFaqs() });
    },

    recommend: async (_req: Request, res: Response) => {
      const input = res.locals.body as RecommendationInput;
      const [contacts, categories, courses] = await Promise.all([
        store.listContacts(),
        store.listCategories(),
        store.listCourses(),
      ]);
      if (input.courseCode && !courses.some((c) => c.code === input.courseCode)) {
        // Unknown course: recommend without it rather than failing.
        input.courseCode = undefined;
      }
      res.json({ data: recommend(input, { contacts, categories, courses }) });
    },

    logRequest: async (_req: Request, res: Response) => {
      if (!config.requestLoggingEnabled) {
        throw new HttpError(403, 'Anonymous usage logging is turned off on this server.', 'LOGGING_DISABLED');
      }
      await store.logRequest(res.locals.body as RequestLogInput);
      res.status(201).json({ data: { stored: true } });
    },
  };
}
