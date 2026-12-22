import { Router } from 'express';
import type { AppConfig } from '../config.js';
import { createControllers } from '../controllers/index.js';
import { validate } from '../middleware/validate.js';
import type { DataStore } from '../store/index.js';
import {
  ContactQuerySchema,
  CourseQuerySchema,
  IdParamSchema,
  RecommendationSchema,
  RequestLogSchema,
  SlugParamSchema,
} from '../validation/schemas.js';

export function createApiRouter(store: DataStore, config: AppConfig) {
  const c = createControllers(store, config);
  const router = Router();

  router.get('/health', c.health);
  router.get('/config', c.config);

  router.get('/categories', c.listCategories);
  router.get('/categories/:slug', validate(SlugParamSchema, 'params'), c.getCategory);

  router.get('/courses', validate(CourseQuerySchema, 'query'), c.listCourses);

  router.get('/contacts', validate(ContactQuerySchema, 'query'), c.listContacts);
  router.get('/contacts/:id', validate(IdParamSchema, 'params'), c.getContact);
  router.get('/departments', c.listDepartments);

  router.get('/faqs', c.listFaqs);

  router.post('/recommendations', validate(RecommendationSchema), c.recommend);
  router.post('/requests', validate(RequestLogSchema), c.logRequest);

  return router;
}
