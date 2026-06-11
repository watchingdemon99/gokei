import type { NotificationType, PrismaClient } from "@prisma/client";

export class NotificationRepository {
  constructor(private readonly db: PrismaClient) {}

  list(householdId: string) {
    return this.db.notification.findMany({ where: { householdId }, orderBy: { createdAt: "desc" } });
  }

  createMany(householdId: string, notifications: Array<{ type: NotificationType; message: string }>) {
    if (notifications.length === 0) return Promise.resolve({ count: 0 });
    return this.db.notification.createMany({ data: notifications.map((notification) => ({ ...notification, householdId })) });
  }
}
