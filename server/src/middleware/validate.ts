import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import { HttpError } from './errors.js';

type Source = 'body' | 'query' | 'params';

/**
 * Validates and parses a request part with a Zod schema.
 * The parsed value is stored on res.locals[source] (Express 5's req.query is read-only).
 */
export function validate(schema: z.ZodType, source: Source = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.') || source, message: i.message }));
      return next(new HttpError(400, 'Some of the information sent was not valid.', 'VALIDATION_ERROR', details));
    }
    res.locals[source] = result.data;
    next();
  };
}
