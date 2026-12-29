import { z } from 'zod';

const INVALID_PARENT = 'Parent category must be a valid id';

export const createCategorySchemas = {
  body: z.object({
    name: z
      .string({ error: 'Name is required' })
      .trim()
      .min(1, 'Name is required')
      .max(100, 'Name must be at most 100 characters'),
    // Missing and null both mean "a root category".
    parentId: z
      .int({ error: INVALID_PARENT })
      .positive(INVALID_PARENT)
      .nullable()
      .default(null),
  }),
};
