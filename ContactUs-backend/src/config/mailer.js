const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const EmailSenderSettings = require('../models/EmailSenderSettings');
const EmailReceiver = require('../models/EmailReceiver');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOGO_CID = 'sdevworks-logo';
const LOGO_PATH = path.join(__dirname, '..', 'assets', 'sdevworks-logo.png');

function getLogoAttachment() {
  // Corporate SMTP inspection firewalls often reject raw binary PNG attachments with 541.
  // Enable inline CID attachment only when explicitly opted-in via SMTP_ATTACH_INLINE_LOGO=true.
  if (process.env.SMTP_ATTACH_INLINE_LOGO !== 'true' || !fs.existsSync(LOGO_PATH)) {
    return { logoCid: null, attachments: [] };
  }
  return {
    logoCid: LOGO_CID,
    attachments: [
      {
        filename: 'sdevworks-logo.png',
        path: LOGO_PATH,
        cid: LOGO_CID,
      },
    ],
  };
}

/**
 * Builds a Nodemailer transporter from whatever the admin currently has
 * saved in the database (Admin > Email > Sender Email page), falling back
 * to the .env GMAIL_USER / GMAIL_APP_PASSWORD only when no settings have
 * ever been saved yet.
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

  const commonTimeouts = {
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  };

  if (sender.provider === 'custom') {
    return nodemailer.createTransport({
      host: sender.smtpHost,
      port: sender.smtpPort,
      secure: sender.smtpSecure !== false,
      auth: { user: sender.email, pass: sender.appPassword },
      ...commonTimeouts,
      ...tlsOptions,
    });
  }

  return nodemailer.createTransport({
    service: sender.provider,
    auth: { user: sender.email, pass: sender.appPassword },
    ...commonTimeouts,
    ...tlsOptions,
  });
}

/**
 * Resolves the list of admin inboxes that should be notified of a new
 * contact submission, read fresh from the database.
 */
async function getContactReceivers() {
  const receivers = await EmailReceiver.find({ active: true }).sort({ createdAt: 1 });
  if (receivers.length > 0) {
    return [...new Set(receivers.map((r) => r.email))];
  }

  const hasAnyReceiverDoc = await EmailReceiver.estimatedDocumentCount();
  if (hasAnyReceiverDoc > 0) return [];

  const configuredRecipients = process.env.CONTACT_RECEIVER_EMAILS;
  if (configuredRecipients) {
    try {
      const parsed = JSON.parse(configuredRecipients);
      if (!Array.isArray(parsed)) return [];
      return [...new Set(
        parsed.map((r) => String(r).trim()).filter((r) => EMAIL_PATTERN.test(r))
      )];
    } catch {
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
 * Dispatches both:
 *  1) Internal team notification email to configured active receivers
 *  2) Client acknowledgement email to the visitor's email address
 * Never throws so database save still succeeds cleanly even if SMTP fails.
 */
async function sendContactNotification(payload) {
  const [sender, attempted] = await Promise.all([getSenderSettings(), getContactReceivers()]);

  if (!sender || !sender.email || !sender.appPassword) {
    const reason = 'No sender email account has been configured yet (Admin > Email > Sender Email).';
    return {
      attempted,
      delivered: [],
      success: false,
      failureReason: reason,
      userConfirmationSent: false,
      userConfirmationError: reason,
    };
  }

  const {
    buildContactEmailHtml,
    buildContactEmailText,
    buildUserConfirmationEmailHtml,
    buildUserConfirmationEmailText,
  } = require('../utils/emailTemplate');

  const transporter = buildTransporter(sender);
  const { logoCid, attachments } = getLogoAttachment();

  const teamPromise = (async () => {
    if (attempted.length === 0) {
      return {
        attempted,
        delivered: [],
        success: false,
        failureReason: 'No receiver email addresses are configured on the server (Admin > Email > Receiver Email).',
      };
    }

    try {
      const info = await transporter.sendMail({
        from: `"S-DevWorks Enquiries" <${sender.email}>`,
        to: attempted,
        replyTo: payload.email,
        subject: `New Enquiry from ${payload.name} - S-DevWorks`,
        text: buildContactEmailText({ ...payload, senderEmail: sender.email }),
        html: buildContactEmailHtml({ ...payload, senderEmail: sender.email, logoCid }),
        attachments,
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
        failureReason: error.message || 'Unknown SMTP error while sending team notification.',
      };
    }
  })();

  const userPromise = (async () => {
    try {
      const info = await transporter.sendMail({
        from: `"S-DevWorks Digital Studio" <${sender.email}>`,
        to: payload.email,
        replyTo: sender.email,
        subject: `Enquiry Received - S-DevWorks Will Connect Within 1-3 Business Days`,
        text: buildUserConfirmationEmailText({ ...payload, senderEmail: sender.email }),
        html: buildUserConfirmationEmailHtml({ ...payload, senderEmail: sender.email, logoCid }),
        attachments,
      });

      const accepted = info.accepted ? info.accepted.map(String) : [];
      const sent = accepted.length > 0;
      return {
        userConfirmationSent: sent,
        userConfirmationError: sent ? null : 'SMTP did not confirm visitor confirmation delivery.',
      };
    } catch (error) {
      console.error('Failed to send user confirmation email:', error.message);
      return {
        userConfirmationSent: false,
        userConfirmationError: error.message || 'Unknown SMTP error while sending confirmation email.',
      };
    }
  })();

  const [teamResult, userResult] = await Promise.all([teamPromise, userPromise]);

  return {
    ...teamResult,
    ...userResult,
  };
}

module.exports = { sendContactNotification, getContactReceivers };
