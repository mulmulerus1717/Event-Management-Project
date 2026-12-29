import { z } from 'zod';

export const loginSchemas = {
  body: z.object({
    username: z
      .string({ error: 'Username is required' })
      .trim()
      .min(1, 'Username is required')
      .max(50, 'Username is too long')
      // MySQL treats "ádmin" and "admin" as equal. Plain characters only, so accents
      // cannot be used to get extra attempts from the login limiter.
      .regex(/^[\w.-]*$/, 'Use only letters, numbers, dots, dashes and underscores'),
    password: z
      .string({ error: 'Password is required' })
      .min(1, 'Password is required')
      .max(72, 'Password is too long'),
  }),
};
