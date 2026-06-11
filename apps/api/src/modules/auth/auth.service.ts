import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { env } from "../../config/env.js";
import { HttpError } from "../../utils/http-error.js";
import type { AuthRepository } from "./auth.repository.js";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  async register(input: {
    name: string;
    email: string;
    password: string;
    householdSize: number;
    dietPreference: "VEGETARIAN" | "NON_VEGETARIAN";
  }) {
    const existing = await this.repo.findUserByEmail(input.email);
    if (existing) throw new HttpError(409, "Email is already registered", "EMAIL_EXISTS");

    const password = await bcrypt.hash(input.password, 12);
    const user = await this.repo.createUser({ ...input, password });
    return this.issueTokens(user);
  }

  async login(email: string, password: string) {
    const user = await this.repo.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new HttpError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string) {
    const token = await this.repo.findActiveRefreshToken(hashToken(refreshToken));
    if (!token) throw new HttpError(401, "Invalid refresh token", "INVALID_REFRESH");
    await this.repo.revokeRefreshToken(token.id);
    return this.issueTokens(token.user);
  }

  private async issueTokens(user: {
    id: string;
    email: string;
    name: string;
    role: "USER" | "ADMIN";
    household?: { id: string } | null;
  }) {
    const payload = { id: user.id, email: user.email, role: user.role, householdId: user.household?.id };
    const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.ACCESS_TOKEN_TTL as SignOptions["expiresIn"]
    });
    const refreshToken = randomBytes(48).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.repo.createRefreshToken(user.id, hashToken(refreshToken), expiresAt);

    return {
      user: { id: user.id, email: user.email, name: user.name, role: user.role, householdId: user.household?.id },
      accessToken,
      refreshToken
    };
  }
}
