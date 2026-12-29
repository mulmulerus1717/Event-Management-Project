import { AppError } from '../utils/AppError.js';

/**
 * Checks the given parts of the request, e.g. validate({ body, params, query }).
 * Parsed values go to req.valid, because req.query is read-only in Express 5.
 */
export function validate(schemas) {
  return (req, res, next) => {
    const errors = {};
    req.valid = {};

    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        req.valid[part] = result.data;
        continue;
      }
      for (const issue of result.error.issues) {
        // Keep the first message per field; a form shows only one.
        errors[issue.path.join('.') || part] ??= issue.message;
      }
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors);
    }
    next();
  };
}
