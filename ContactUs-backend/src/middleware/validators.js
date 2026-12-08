const { body, param } = require('express-validator');
const {
  validateFullName,
  validateEmailAddress,
} = require('../utils/contactValidation');

/**
 * Validation rules for public POST /api/contact
 * name, email, countryCode, phone, message are all required.
 */
const validateContactSubmission = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .custom((value) => {
      const error = validateFullName(value);
      if (error) throw new Error(error);
      return true;
    }),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('A valid email address is required')
    .custom((value) => {
      const error = validateEmailAddress(value);
      if (error) throw new Error(error);
      return true;
    })
    .normalizeEmail(),

  body('countryCode')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 8 })
    .withMessage('Country code cannot exceed 8 characters')
    .matches(/^\+\d{1,4}$/)
    .withMessage('Please select a valid country calling code (e.g. +91)'),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number cannot exceed 20 characters')
    .matches(/^[0-9\s\-()]+$/)
    .withMessage('Phone number contains invalid characters')
    .custom((value, { req }) => {
      if (!String(value || '').trim()) return true;
      const digits = String(value || '').replace(/\D/g, '');
      const countryCode = String(req.body.countryCode || '+91').trim();
      if (countryCode === '+91') {
        if (!/^[6-9]\d{9}$/.test(digits)) {
          throw new Error('Enter a valid 10-digit Indian mobile number for +91');
        }
      } else if (digits.length < 7 || digits.length > 15) {
        throw new Error('Phone number must contain 7 to 15 digits');
      }
      return true;
    }),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Message must be between 5 and 1000 characters'),
];

/**
 * Validation rules for manual admin creation POST /api/contact/admin
 * countryCode and phone remain optional for quick manual logs.
 */
const validateAdminContactSubmission = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('A valid email address is required')
    .normalizeEmail(),

  body('countryCode')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 8 })
    .matches(/^\+\d{1,4}$/)
    .withMessage('Country code must look like +91'),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number cannot exceed 20 characters')
    .matches(/^[0-9+\-\s()]*$/)
    .withMessage('Phone number contains invalid characters'),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Message must be between 5 and 1000 characters'),
];

const validateObjectIdParam = [
  param('id').isMongoId().withMessage('Invalid submission id'),
];

/**
 * Validation rules for PATCH /api/contact/:id
 * Every field is optional since this is a partial update.
 */
const validateContactUpdate = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),

  body('email')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Email cannot be empty')
    .isEmail()
    .withMessage('A valid email address is required')
    .normalizeEmail(),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number cannot exceed 20 characters')
    .matches(/^[0-9+\-\s()]*$/)
    .withMessage('Phone number contains invalid characters'),

  body('message')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Message cannot be empty')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Message must be between 5 and 1000 characters'),

  body('status')
    .optional()
    .isIn(['new', 'read', 'responded'])
    .withMessage('Status must be one of: new, read, responded'),

  body('adminNote')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Admin note cannot exceed 1000 characters'),
];

/**
 * Validation rules for POST /api/auth/login
 */
const validateAdminLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('A valid email address is required')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters'),
];

module.exports = {
  validateContactSubmission,
  validateAdminContactSubmission,
  validateObjectIdParam,
  validateContactUpdate,
  validateAdminLogin,
};
