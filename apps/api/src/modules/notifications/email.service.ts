import nodemailer from "nodemailer";
import { env } from "../../config/env.js";

export class EmailService {
  private transporter =
    env.SMTP_HOST && env.SMTP_USER
      ? nodemailer.createTransport({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
        })
      : null;

  async send(to: string, subject: string, text: string) {
    if (!this.transporter) return;
    await this.transporter.sendMail({ from: env.EMAIL_FROM, to, subject, text });
  }
}
