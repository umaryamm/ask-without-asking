import { z } from 'zod';
import { visibleQuestions, type Answers, type Question, type StepId } from './questions';
import type { CategorySlug } from '../../lib/types';

const MIN_DETAIL = 10;

function fieldSchema(q: Question): z.ZodType {
  switch (q.type) {
    case 'multi':
      return q.required ? z.array(z.string()).min(1, 'Please choose at least one option.') : z.array(z.string()).optional();
    case 'date': {
      const date = z
        .string()
        .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)), 'Please enter a valid date.');
      return q.required ? date.min(1, 'Please pick a date.') : date.optional();
    }
    case 'textarea': {
      const max = q.maxLength ?? 600;
      const base = z.string().trim().max(max, `Please keep this under ${max} characters.`);
      return q.required
        ? base.min(MIN_DETAIL, `A few more words would help — at least ${MIN_DETAIL} characters.`)
        : base.optional();
    }
    case 'text': {
      const max = q.maxLength ?? 120;
      const base = z.string().trim().max(max, `Please keep this under ${max} characters.`);
      return q.required ? base.min(2, 'Please fill this in.') : base.optional();
    }
    default: {
      // course, issue, choice, yesno — a single selected value
      const msg = q.type === 'course' ? 'Please choose a course, or “My course is not listed”.' : 'Please choose one option.';
      return q.required ? z.string({ error: msg }).min(1, msg) : z.string().optional();
    }
  }
}

/**
 * Builds the validation schema for one step from the questions currently visible.
 * Hidden (not applicable) questions are never validated.
 */
export function buildStepSchema(category: CategorySlug, step: StepId, answers: Answers) {
  const shape: Record<string, z.ZodType> = {};
  for (const q of visibleQuestions(category, step, answers)) {
    shape[q.id] = fieldSchema(q);
    if (q.type === 'course') {
      // When the course is not in the list, ask for its name instead.
      shape[`${q.id}Other`] =
        answers[q.id] === 'not-listed'
          ? z.string().trim().min(2, 'Please type the course name.').max(80)
          : z.string().optional();
    }
  }
  return z.object(shape).passthrough();
}

/** True when every required, visible question across all steps has a valid answer. */
export function isComplete(category: CategorySlug, answers: Answers): boolean {
  return (['context', 'details', 'tried', 'help'] as StepId[]).every(
    (step) => buildStepSchema(category, step, answers).safeParse(answers).success,
  );
}

/** The first step with a missing or invalid answer, if any. */
export function firstIncompleteStep(category: CategorySlug, answers: Answers): number | null {
  const steps: StepId[] = ['context', 'details', 'tried', 'help'];
  const i = steps.findIndex((s) => !buildStepSchema(category, s, answers).safeParse(answers).success);
  return i === -1 ? null : i;
}
