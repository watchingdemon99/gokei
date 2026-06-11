import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";

const service = new AuthService(new AuthRepository(prisma));

export const register: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await service.register(req.body));
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.login(req.body.email, req.body.password));
  } catch (error) {
    next(error);
  }
};

export const refresh: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.refresh(req.body.refreshToken));
  } catch (error) {
    next(error);
  }
};
