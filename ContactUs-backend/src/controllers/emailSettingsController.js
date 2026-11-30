const { validationResult } = require('express-validator');
const EmailSenderSettings = require('../models/EmailSenderSettings');
const EmailReceiver = require('../models/EmailReceiver');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trimOrEmpty(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * GET /api/email-settings/sender
 * Returns the current outgoing-mail account, creating an empty placeholder
 * the first time it's requested so the admin form always has a document to
 * edit (rather than needing to special-case "no settings yet" in the UI).
 */
async function getSenderSettings(req, res, next) {
  try {
    let settings = await EmailSenderSettings.findOne();
    if (!settings) {
      settings = await EmailSenderSettings.create({
        provider: 'gmail',
        email: process.env.GMAIL_USER || '',
        appPassword: process.env.GMAIL_APP_PASSWORD || '',
      });
    }
    return res.json({ success: true, data: settings });
  } catch (error) { return next(error); }
}

/**
 * PATCH /api/email-settings/sender
 * Trims every text field (guards against accidental leading/trailing
 * spaces pasted from elsewhere) and validates the email + custom-SMTP
 * fields before saving.
 */
async function updateSenderSettings(req, res, next) {
  try {
    const provider = trimOrEmpty(req.body.provider).toLowerCase() || 'gmail';
    const email = trimOrEmpty(req.body.email).toLowerCase();
    const appPassword = trimOrEmpty(req.body.appPassword);

    if (!email) {
      return res.status(400).json({ success: false, message: 'Sender email address is required.' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid sender email address.' });
    }
    if (!appPassword) {
      return res.status(400).json({ success: false, message: 'Email app password is required.' });
    }
    if (!['gmail', 'outlook', 'yahoo', 'custom'].includes(provider)) {
      return res.status(400).json({ success: false, message: 'Unsupported email provider.' });
    }

    const payload = { provider, email, appPassword };

    if (provider === 'custom') {
      const smtpHost = trimOrEmpty(req.body.smtpHost);
      const smtpPort = Number(req.body.smtpPort);

      if (!smtpHost) {
        return res.status(400).json({ success: false, message: 'SMTP host is required for a custom provider.' });
      }
      if (!smtpPort || Number.isNaN(smtpPort)) {
        return res.status(400).json({ success: false, message: 'A valid SMTP port is required for a custom provider.' });
      }

      payload.smtpHost = smtpHost;
      payload.smtpPort = smtpPort;
      payload.smtpSecure = req.body.smtpSecure === false || req.body.smtpSecure === 'false' ? false : true;
    } else {
      payload.smtpHost = '';
      payload.smtpPort = null;
      payload.smtpSecure = true;
    }

    const settings = await EmailSenderSettings.findOneAndUpdate({}, payload, {
      new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true,
    });

    return res.json({ success: true, message: 'Sender email settings saved.', data: settings });
  } catch (error) { return next(error); }
}

/**
 * GET /api/email-settings/receivers
 */
async function listReceivers(req, res, next) {
  try {
    const data = await EmailReceiver.find().sort({ createdAt: 1 });
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
}

/**
 * POST /api/email-settings/receivers
 */
async function addReceiver(req, res, next) {
  try {
    const email = trimOrEmpty(req.body.email).toLowerCase();
    const label = trimOrEmpty(req.body.label);

    if (!email) {
      return res.status(400).json({ success: false, message: 'Receiver email is required.' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    const existing = await EmailReceiver.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'This email is already in the receiver list.' });
    }

    const receiver = await EmailReceiver.create({ email, label, active: true });
    return res.status(201).json({ success: true, message: 'Receiver added.', data: receiver });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'This email is already in the receiver list.' });
    }
    return next(error);
  }
}

/**
 * PATCH /api/email-settings/receivers/:id
 */
async function updateReceiver(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid receiver id.' });
    }

    const payload = {};

    if (typeof req.body.email === 'string') {
      const email = trimOrEmpty(req.body.email).toLowerCase();
      if (!email) {
        return res.status(400).json({ success: false, message: 'Receiver email cannot be empty.' });
      }
      if (!EMAIL_PATTERN.test(email)) {
        return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
      }
      payload.email = email;
    }

    if (typeof req.body.label === 'string') {
      payload.label = trimOrEmpty(req.body.label);
    }

    if (typeof req.body.active === 'boolean') {
      payload.active = req.body.active;
    }

    const receiver = await EmailReceiver.findByIdAndUpdate(req.params.id, payload, {
      new: true, runValidators: true,
    });

    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Receiver not found.' });
    }

    return res.json({ success: true, message: 'Receiver updated.', data: receiver });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'This email is already in the receiver list.' });
    }
    return next(error);
  }
}

/**
 * DELETE /api/email-settings/receivers/:id
 */
async function deleteReceiver(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid receiver id.' });
    }

    const receiver = await EmailReceiver.findByIdAndDelete(req.params.id);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Receiver not found.' });
    }
    return res.json({ success: true, message: 'Receiver deleted.' });
  } catch (error) { return next(error); }
}

module.exports = {
  getSenderSettings,
  updateSenderSettings,
  listReceivers,
  addReceiver,
  updateReceiver,
  deleteReceiver,
};
