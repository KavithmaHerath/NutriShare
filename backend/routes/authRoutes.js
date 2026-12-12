import express from 'express'
import { body, validationResult } from 'express-validator'
import { rateLimit } from 'express-rate-limit'

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateCurrentUserProfile,
  requestPasswordReset,
  verifyPasswordResetCode,
  resetPassword,
} from '../controllers/authController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again later.',
  },
})

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many password recovery attempts. Please try again later.',
  },
})

const validateRequest = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Please check the submitted information.',
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    })
  }

  next()
}

const registrationValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ max: 100 })
    .withMessage('Name must be 100 characters or fewer.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.'),

  body('role')
    .isIn(['donor', 'charity', 'volunteer', 'community_member'])
    .withMessage('Select a valid public account type.'),

  body('organizationName')
    .if((value, { req }) =>
      ['donor', 'charity'].includes(req.body.role)
    )
    .trim()
    .notEmpty()
    .withMessage('Organization name is required for this account type.'),

  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone number is too long.'),

  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 250 })
    .withMessage('Address is too long.'),

  body('city')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('City is too long.'),

  body('district')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('District is too long.'),
]

const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
]

const emailValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),
]

router.post(
  '/register',
  authLimiter,
  registrationValidation,
  validateRequest,
  registerUser
)

router.post(
  '/login',
  authLimiter,
  loginValidation,
  validateRequest,
  loginUser
)

router.post('/logout', logoutUser)

router.get('/me', protect, getCurrentUser)

// Update a signed-in user's editable profile fields.
router.patch(
  '/profile',
  protect,
  [
    body('name')
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Name is required.')
      .isLength({ max: 100 })
      .withMessage('Name must be 100 characters or fewer.'),

    body('phone')
      .optional({ values: 'null' })
      .isString()
      .trim()
      .isLength({ max: 30 })
      .withMessage('Phone number must be 30 characters or fewer.'),

    body('organizationName')
      .optional({ values: 'null' })
      .isString()
      .trim()
      .isLength({ max: 150 })
      .withMessage('Organization name must be 150 characters or fewer.'),

    body('address')
      .optional({ values: 'null' })
      .isString()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Address must be 255 characters or fewer.'),

    body('city')
      .optional({ values: 'null' })
      .isString()
      .trim()
      .isLength({ max: 100 })
      .withMessage('City must be 100 characters or fewer.'),

    body('district')
      .optional({ values: 'null' })
      .isString()
      .trim()
      .isLength({ max: 100 })
      .withMessage('District must be 100 characters or fewer.'),
  ],
  validateRequest,
  updateCurrentUserProfile
)


// Password recovery routes

router.post(
  '/forgot-password',
  passwordResetLimiter,
  emailValidation,
  validateRequest,
  requestPasswordReset
)

router.post(
  '/verify-reset-code',
  passwordResetLimiter,
  [
    ...emailValidation,
    body('code')
      .matches(/^\d{6}$/)
      .withMessage('Enter a valid six-digit recovery code.'),
  ],
  validateRequest,
  verifyPasswordResetCode
)

router.post(
  '/reset-password',
  passwordResetLimiter,
  [
    body('resetToken')
      .notEmpty()
      .withMessage('Password reset session is required.'),

    body('password')
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must be between 8 and 128 characters.'),
  ],
  validateRequest,
  resetPassword
)

export default router