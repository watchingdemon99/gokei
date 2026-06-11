import type { RequestHandler } from "express";
import type { z } from "zod";

export const validate =
  (schema: z.AnyZodObject): RequestHandler =>
  (req, _res, next) => {
    const parsed = schema.parse({ body: req.body, params: req.params, query: req.query });
    req.body = parsed.body ?? req.body;
    req.params = parsed.params ?? req.params;
    req.query = parsed.query ?? req.query;
    next();
  };
