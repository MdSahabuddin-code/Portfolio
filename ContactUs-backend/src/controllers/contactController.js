const { validationResult } = require('express-validator');
const ContactMessage = require('../models/ContactMessage');
const { sendContactNotification } = require('../config/mailer');

/**
 * Extracts the real client IP, accounting for a reverse proxy (e.g. if this
 * is later deployed behind Nginx/Heroku/etc. and "trust proxy" is enabled).
 */
function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || null;
}

/**
 * POST /api/contact
 * Public endpoint: saves the submission, then fires a notification email.
 */
async function submitContactMessage(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { name, email, countryCode = '+91', phone, message } = req.body;
    const digitsOnly = phone ? String(phone).replace(/\D/g, '') : '';
    const normalizedCountry = String(countryCode || '+91').trim();
    const normalizedFullPhone = digitsOnly ? `${normalizedCountry} ${digitsOnly}` : null;
    const ipAddress = getClientIp(req);
    const userAgent = req.headers['user-agent'] || null;
    const submittedAt = new Date();

    const contactMessage = await ContactMessage.create({
      name,
      email,
      countryCode: normalizedCountry,
      phone: digitsOnly || (phone ? String(phone).trim() : null),
      fullPhone: normalizedFullPhone,
      message,
      ipAddress,
      userAgent,
      submittedAt,
    });

    const emailResult = await sendContactNotification({
      referenceId: contactMessage._id,
      name,
      email,
      countryCode: normalizedCountry,
      phone: digitsOnly || phone,
      fullPhone: normalizedFullPhone,
      message,
      ipAddress,
      submittedAt,
    });

    contactMessage.emailReceivers = emailResult.attempted;
    contactMessage.emailDeliveredTo = emailResult.delivered;
    contactMessage.emailNotificationSent = emailResult.success;
    contactMessage.emailFailureReason = emailResult.success ? null : emailResult.failureReason;
    contactMessage.userConfirmationSent = emailResult.userConfirmationSent;
    contactMessage.userConfirmationError = emailResult.userConfirmationError;
    await contactMessage.save();

    return res.status(201).json({
      success: true,
      message:
        'Thank you for reaching out! Your enquiry has been submitted and our team will connect with you within 1 to 3 business working days.',
      data: contactMessage,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/contact
 * Lists submissions, newest first — for verifying data while testing in Postman.
 */
async function getContactMessages(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      ContactMessage.find().sort({ submittedAt: -1 }).skip(skip).limit(limit),
      ContactMessage.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      count: messages.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: messages,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/contact/:id
 */
async function getContactMessageById(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const contactMessage = await ContactMessage.findById(req.params.id);
    if (!contactMessage) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    return res.status(200).json({ success: true, data: contactMessage });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/contact/admin
 * Private: lets an admin manually log a contact (e.g. a phone call or an
 * in-person enquiry) directly from the dashboard.
 */
async function createContactMessageByAdmin(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { name, email, countryCode = '+91', phone, message, status, adminNote } = req.body;
    const normalizedPhone = phone ? String(phone).trim() : null;
    const normalizedCountry = String(countryCode || '+91').trim();

    const contactMessage = await ContactMessage.create({
      name,
      email,
      countryCode: normalizedCountry,
      phone: normalizedPhone,
      fullPhone: normalizedPhone ? `${normalizedCountry} ${normalizedPhone}` : null,
      message,
      submittedAt: new Date(),
      source: 'manual',
      status: status || 'new',
      adminNote: adminNote || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Contact entry created.',
      data: contactMessage,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/contact/:id
 * Private: lets an admin update a submission's details, status, or note.
 */
async function updateContactMessage(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const allowedFields = ['name', 'email', 'countryCode', 'phone', 'fullPhone', 'message', 'status', 'adminNote'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const contactMessage = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!contactMessage) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact entry updated.',
      data: contactMessage,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/contact/:id
 * Private: removes a submission permanently.
 */
async function deleteContactMessage(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const contactMessage = await ContactMessage.findByIdAndDelete(req.params.id);

    if (!contactMessage) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact entry deleted.',
      data: contactMessage,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  submitContactMessage,
  getContactMessages,
  getContactMessageById,
  createContactMessageByAdmin,
  updateContactMessage,
  deleteContactMessage,
};
