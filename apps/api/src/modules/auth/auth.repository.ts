import type { PrismaClient } from "@prisma/client";

export class AuthRepository {
  constructor(private readonly db: PrismaClient) {}

  findUserByEmail(email: string) {
    return this.db.user.findUnique({ where: { email }, include: { household: true } });
  }

  findUserById(id: string) {
    return this.db.user.findUnique({ where: { id }, include: { household: true } });
  }

  createUser(input: {
    name: string;
    email: string;
    password: string;
    householdSize: number;
    dietPreference: "VEGETARIAN" | "NON_VEGETARIAN";
  }) {
    return this.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        password: input.password,
        household: { create: { householdSize: input.householdSize, dietPreference: input.dietPreference } }
      },
      include: { household: true }
    });
  }

  createRefreshToken(userId: string, tokenHash: string, expiresAt: Date) {
    return this.db.refreshToken.create({ data: { userId, tokenHash, expiresAt } });
  }

  findActiveRefreshToken(tokenHash: string) {
    return this.db.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: { include: { household: true } } }
    });
  }

  revokeRefreshToken(id: string) {
    return this.db.refreshToken.update({ where: { id }, data: { revokedAt: new Date() } });
  }
}
