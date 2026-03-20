import nodemailer from "nodemailer";
import { env } from "../../core/config/env.js";
import { logger } from "../../core/logger/logger.js";

type SendMailInput = {
  to: string;
  subject: string;
  text: string;
};

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: false,
  auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined
});

export async function sendMail(input: SendMailInput): Promise<void> {
  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: input.to,
    subject: input.subject,
    text: input.text
  });

  logger.info({ to: input.to, subject: input.subject }, "Email sent");
}
