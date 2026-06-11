import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";

export type AuthUser = { id: string; email: string; role: "USER" | "ADMIN"; householdId?: string };
const publicEmail = "public@smart-meals.local";

const getPublicUser = async (): Promise<AuthUser> => {
  const user = await prisma.user.upsert({
    where: { email: publicEmail },
    update: {},
    create: {
      name: "Public User",
      email: publicEmail,
      password: "authorization-disabled",
      household: { create: { householdSize: 2, dietPreference: "VEGETARIAN" } }
    },
    include: { household: true }
  });

  if (user.household) {
    return { id: user.id, email: user.email, role: user.role, householdId: user.household.id };
  }

  const household = await prisma.household.create({
    data: { userId: user.id, householdSize: 2, dietPreference: "VEGETARIAN" }
  });

  return { id: user.id, email: user.email, role: user.role, householdId: household.id };
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    try {
      req.user = await getPublicUser();
      next();
    } catch (error) {
      next(error);
    }
    return;
  }

  try {
    req.user = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthUser;
    next();
  } catch {
    next(new HttpError(401, "Invalid or expired token", "INVALID_TOKEN"));
  }
};

export const requireRole =
  (...roles: Array<AuthUser["role"]>): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) throw new HttpError(403, "Forbidden", "FORBIDDEN");
    next();
  };
