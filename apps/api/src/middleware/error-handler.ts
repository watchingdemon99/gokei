import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger.js";
import { HttpError } from "../utils/http-error.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    const fieldErrors = error.issues.reduce<Record<string, string[]>>((acc, issue) => {
      const path = issue.path.filter((part) => part !== "body" && part !== "params" && part !== "query").join(".");
      const key = path || "form";
      acc[key] = [...(acc[key] ?? []), issue.message];
      return acc;
    }, {});

    return res.status(400).json({
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      details: { fieldErrors }
    });
  }

  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ message: error.message, code: error.code, details: error.details });
  }

  if (error instanceof Error && error.name === "PrismaClientInitializationError") {
    logger.error(error);
    return res.status(503).json({
      message: "Database is unavailable. Start PostgreSQL and run migrations before using this endpoint.",
      code: "DATABASE_UNAVAILABLE"
    });
  }

  logger.error(error);
  return res.status(500).json({ message: "Internal server error", code: "INTERNAL_ERROR" });
};
