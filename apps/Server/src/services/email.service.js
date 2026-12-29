import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let transporter = null;

export function getEmailTransporter() {
  if (!env.smtp.user || !env.smtp.appPassword) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.appPassword,
      },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const transport = getEmailTransporter();
  if (!transport) {
    logger.warn('Email skipped: SMTP credentials not configured in .env', { to, subject });
    return { skipped: true };
  }

  try {
    const info = await transport.sendMail({
      from: `"${env.smtp.fromName}" <${env.smtp.fromAddress}>`,
      to,
      subject,
      text,
      html,
    });
    logger.info('Email sent', { messageId: info.messageId, to, subject });
    return { skipped: false, messageId: info.messageId };
  } catch (err) {
    logger.error('Failed to send email', { to, subject, message: err.message });
    throw err;
  }
}
