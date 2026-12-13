
import nodemailer from "nodemailer";

import {
  buildContactEmailHtml,
  buildContactEmailText,
} from "../utils/contactEmailTemplate";

import {
  buildRecoveryOTPEmail,
} from "../utils/recoveryOTPTemplate";

// ========================================
// TYPES
// ========================================

interface ContactNotificationData {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  ipAddress?: string | null;
  submittedAt: Date;
}

interface RecoveryOTPEmailData {
  email: string;
  otp: string;
  purpose:
    | "recovery_email_verification"
    | "password_reset";
}

// ========================================
// EMAIL TRANSPORTER
// ========================================

function createTransporter() {
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
    ...(process.env.NODE_ENV !== "production" &&
    process.env.SMTP_ALLOW_SELF_SIGNED_CERT === "true"
      ? { tls: { rejectUnauthorized: false } }
      : {}),
  });
}

// ========================================
// CONTACT EMAIL RECEIVERS
// ========================================

function getContactReceivers(): string[] {
  const configuredRecipients =
    process.env.CONTACT_RECEIVER_EMAILS;

  if (configuredRecipients) {
    try {
      const parsed: unknown = JSON.parse(
        configuredRecipients
      );

      if (!Array.isArray(parsed)) {
        console.warn(
          "CONTACT_RECEIVER_EMAILS must be a JSON array."
        );
        return [];
      }

      const recipients = parsed
        .map((recipient) => String(recipient).trim())
        .filter((recipient) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
        );

      if (recipients.length !== parsed.length) {
        console.warn(
          "Some contact recipient email addresses are invalid."
        );
      }

      return [...new Set(recipients)];
    } catch {
      console.warn(
        "CONTACT_RECEIVER_EMAILS contains invalid JSON."
      );
      return [];
    }
  }

  const fallback = process.env.CONTACT_RECEIVER_EMAIL;

  return fallback ? [fallback.trim()] : [];
}

// ========================================
// CONTACT FORM EMAIL
// ========================================

export async function sendContactNotification(
  data: ContactNotificationData
): Promise<boolean> {
  const { GMAIL_USER } = process.env;

  const transporter = createTransporter();
  const receivers = getContactReceivers();

  if (
    !transporter ||
    !GMAIL_USER ||
    receivers.length === 0
  ) {
    console.warn(
      "Contact email notification skipped: SMTP configuration missing."
    );
    return false;
  }

  try {
    await transporter.sendMail({
      from: `"S-DevWorks Contact Form" <${GMAIL_USER}>`,
      to: receivers,
      replyTo: data.email,
      subject: `New Contact Form Submission from ${data.name}`,
      text: buildContactEmailText(data),
      html: buildContactEmailHtml({
        ...data,
        logoCid: null,
      }),
    });

    return true;
  } catch (error) {
    console.error(
      "Failed to send contact notification:",
      error
    );

    return false;
  }
}

// ========================================
// RECOVERY OTP EMAIL
// ========================================

export async function sendRecoveryOTPEmail(
  data: RecoveryOTPEmailData
): Promise<boolean> {
  const { GMAIL_USER } = process.env;

  const transporter = createTransporter();

  if (!transporter || !GMAIL_USER) {
    console.error(
      "Recovery OTP email failed: SMTP configuration missing."
    );

    return false;
  }

  try {
    const template = buildRecoveryOTPEmail({
      otp: data.otp,
      purpose: data.purpose,
    });

    await transporter.sendMail({
      from: `"S-DevWorks Security" <${GMAIL_USER}>`,
      to: data.email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });

    return true;
  } catch (error) {
    // Never log OTP values or email contents.
    console.error(
      "Failed to send recovery OTP email:",
      error
    );

    return false;
  }
}
