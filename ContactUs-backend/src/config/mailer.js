const nodemailer = require('nodemailer');
const EmailSenderSettings = require('../models/EmailSenderSettings');
const EmailReceiver = require('../models/EmailReceiver');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Builds a Nodemailer transporter from whatever the admin currently has
 * saved in the database (Admin > Email > Sender Email page), falling back
 * to the .env GMAIL_USER / GMAIL_APP_PASSWORD only when no settings have
 * ever been saved yet (first run, before the admin has opened that page).
 *
 * Deliberately queried fresh on every send — never cached — so a change the
 * admin makes takes effect on the very next contact form submission with no
 * server restart required.
 */
async function getSenderSettings() {
  const settings = await EmailSenderSettings.findOne();
  if (settings) {
    return {
      provider: settings.provider || 'gmail',
      email: settings.email,
      appPassword: settings.appPassword,
      smtpHost: settings.smtpHost,
      smtpPort: settings.smtpPort,
      smtpSecure: settings.smtpSecure,
    };
  }

  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return null;

  return { provider: 'gmail', email: GMAIL_USER, appPassword: GMAIL_APP_PASSWORD };
}

function buildTransporter(sender) {
  const allowSelfSignedCertificate =
    process.env.NODE_ENV !== 'production' &&
    process.env.SMTP_ALLOW_SELF_SIGNED_CERT === 'true';

  const tlsOptions = allowSelfSignedCertificate ? { tls: { rejectUnauthorized: false } } : {};

  if (sender.provider === 'custom') {
    return nodemailer.createTransport({
      host: sender.smtpHost,
      port: sender.smtpPort,
      secure: sender.smtpSecure !== false,
      auth: { user: sender.email, pass: sender.appPassword },
      ...tlsOptions,
    });
  }

  // gmail / outlook / yahoo are all recognised "well-known services" by
  // Nodemailer, so it already knows the correct host/port/secure settings.
  return nodemailer.createTransport({
    service: sender.provider,
    auth: { user: sender.email, pass: sender.appPassword },
    ...tlsOptions,
  });
}

/**
 * Resolves the list of admin inboxes that should be notified of a new
 * contact submission, read fresh from the database (Admin > Email >
 * Receiver Email page). Falls back to the legacy .env variables only if no
 * receivers have ever been saved to the database yet.
 */
async function getContactReceivers() {
  const receivers = await EmailReceiver.find({ active: true }).sort({ createdAt: 1 });
  if (receivers.length > 0) {
    return [...new Set(receivers.map((r) => r.email))];
  }

  const hasAnyReceiverDoc = await EmailReceiver.estimatedDocumentCount();
  if (hasAnyReceiverDoc > 0) return []; // admin deliberately deactivated/deleted all receivers

  const configuredRecipients = process.env.CONTACT_RECEIVER_EMAILS;
  if (configuredRecipients) {
    try {
      const parsed = JSON.parse(configuredRecipients);
      if (!Array.isArray(parsed)) return [];
      return [...new Set(
        parsed.map((r) => String(r).trim()).filter((r) => EMAIL_PATTERN.test(r))
      )];
    } catch (error) {
      return [];
    }
  }

  const fallback = process.env.CONTACT_RECEIVER_EMAIL;
  if (!fallback) return [];
  return [...new Set(
    fallback.split(',').map((r) => r.trim()).filter((r) => EMAIL_PATTERN.test(r))
  )];
}

/**
 * Sends the "new contact form submission" notification email to every
 * currently configured receiver, using the currently configured sender
 * account — both re-read from the database on every call. Never throws —
 * always resolves to a result object so a mail failure never blocks the
 * API response:
 *   {
 *     attempted: string[],   // every receiver we tried to notify
 *     delivered: string[],  // receivers the SMTP server accepted
 *     success: boolean,     // true as soon as AT LEAST ONE receiver got it
 *     failureReason: string | null, // why delivery was incomplete/failed
 *   }
 */
async function sendContactNotification({ name, email, phone, message, ipAddress, submittedAt }) {
  const [sender, attempted] = await Promise.all([getSenderSettings(), getContactReceivers()]);

  if (!sender || !sender.email || !sender.appPassword) {
    return {
      attempted,
      delivered: [],
      success: false,
      failureReason: 'No sender email account has been configured yet (Admin > Email > Sender Email).',
    };
  }

  if (attempted.length === 0) {
    return {
      attempted,
      delivered: [],
      success: false,
      failureReason: 'No receiver email addresses are configured on the server (Admin > Email > Receiver Email).',
    };
  }

  const { buildContactEmailHtml, buildContactEmailText } = require('../utils/emailTemplate');
  try {
    const transporter = buildTransporter(sender);
    const info = await transporter.sendMail({
      from: `"Portfolio Contact Form" <${sender.email}>`,
      to: attempted,
      replyTo: email,
      subject: `New Contact Form Submission from ${name}`,
      text: buildContactEmailText({ name, email, phone, message, ipAddress, submittedAt }),
      html: buildContactEmailHtml({
        name,
        email,
        phone,
        message,
        ipAddress,
        submittedAt,
        logoCid: null,
      }),
    });

    const delivered = info.accepted ? info.accepted.map(String) : attempted;
    const rejected = info.rejected ? info.rejected.map(String) : [];

    return {
      attempted,
      delivered,
      success: delivered.length > 0,
      failureReason:
        rejected.length > 0
          ? `SMTP server rejected: ${rejected.join(', ')}`
          : delivered.length === 0
          ? 'SMTP server did not confirm delivery to any receiver.'
          : null,
    };
  } catch (error) {
    console.error('Failed to send contact notification email:', error.message);
    return {
      attempted,
      delivered: [],
      success: false,
      failureReason: error.message || 'Unknown SMTP error while sending the notification email.',
    };
  }
}

module.exports = { sendContactNotification, getContactReceivers };
