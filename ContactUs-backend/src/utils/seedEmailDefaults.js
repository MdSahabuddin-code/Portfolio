const EmailSenderSettings = require('../models/EmailSenderSettings');
const EmailReceiver = require('../models/EmailReceiver');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * One-time bootstrap: if the database has no sender settings / receivers
 * yet (fresh install), seed them from the legacy .env values so existing
 * email notifications keep working immediately. Once an admin saves either
 * page from the dashboard, these documents exist and this seeding becomes a
 * harmless no-op on every subsequent restart.
 */
async function seedEmailDefaults() {
  const senderCount = await EmailSenderSettings.estimatedDocumentCount();
  if (senderCount === 0 && process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    await EmailSenderSettings.create({
      provider: 'gmail',
      email: process.env.GMAIL_USER.trim(),
      appPassword: process.env.GMAIL_APP_PASSWORD.trim(),
    });
    console.log('Seeded sender email settings from .env (GMAIL_USER).');
  }

  const receiverCount = await EmailReceiver.estimatedDocumentCount();
  if (receiverCount === 0) {
    let addresses = [];

    if (process.env.CONTACT_RECEIVER_EMAILS) {
      try {
        const parsed = JSON.parse(process.env.CONTACT_RECEIVER_EMAILS);
        if (Array.isArray(parsed)) addresses = parsed.map(String);
      } catch (error) {
        // ignore malformed JSON — fall through to the comma-separated variant
      }
    }

    if (addresses.length === 0 && process.env.CONTACT_RECEIVER_EMAIL) {
      addresses = process.env.CONTACT_RECEIVER_EMAIL.split(',');
    }

    const cleanAddresses = [...new Set(
      addresses.map((a) => a.trim().toLowerCase()).filter((a) => EMAIL_PATTERN.test(a))
    )];

    if (cleanAddresses.length > 0) {
      await EmailReceiver.insertMany(
        cleanAddresses.map((email) => ({ email, active: true })),
        { ordered: false }
      );
      console.log(`Seeded ${cleanAddresses.length} receiver email(s) from .env.`);
    }
  }
}

module.exports = seedEmailDefaults;
