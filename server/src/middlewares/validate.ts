import type { RequestHandler } from "express";
import type { ZodType } from "zod";

// Validates and replaces req.body with the parsed (trimmed, normalized) data.
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    req.body = schema.parse(req.body);
    next();
  };
