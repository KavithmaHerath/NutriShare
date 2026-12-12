
import express from 'express'
import { body, param, validationResult } from 'express-validator'

import {
  createDonation,
  getMyDonations,
  getDonationById,
  updateDonation,
  updateDonationStatus,
  removeDonation,
  getMyDonationStats,
} from '../controllers/donationController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

const validateRequest = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed.',
      errors: errors.array(),
    })
  }

  next()
}

const validDonationId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid donation ID.'),
]

const donationValidators = [
  body('title')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 120 }),

  body('description')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 5, max: 1000 }),

  body('foodCategory')
    .optional()
    .isIn([
      'fruits',
      'vegetables',
      'grains',
      'dairy',
      'bakery',
      'cooked_food',
      'packaged_food',
      'other',
    ]),

  body('quantity')
    .optional()
    .isFloat({ gt: 0 }),

  body('unit')
    .optional()
    .isIn([
      'kg',
      'g',
      'litres',
      'pieces',
      'packets',
      'boxes',
      'portions',
    ]),

  body('expiryDate')
    .optional()
    .isISO8601(),

  body('pickupAddress')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3, max: 300 }),

  body('city')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 }),

  body('district')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 }),
]

const createDonationValidators = [
  body('title')
    .isString()
    .trim()
    .isLength({ min: 2, max: 120 }),

  body('description')
    .isString()
    .trim()
    .isLength({ min: 5, max: 1000 }),

  body('foodCategory')
    .isIn([
      'fruits',
      'vegetables',
      'grains',
      'dairy',
      'bakery',
      'cooked_food',
      'packaged_food',
      'other',
    ]),

  body('quantity')
    .isFloat({ gt: 0 }),

  body('unit')
    .isIn([
      'kg',
      'g',
      'litres',
      'pieces',
      'packets',
      'boxes',
      'portions',
    ]),

  body('expiryDate')
    .isISO8601(),

  body('pickupAddress')
    .isString()
    .trim()
    .isLength({ min: 3, max: 300 }),

  body('city')
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 }),

  body('district')
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 }),
]

// Create donation.
router.post(
  '/',
  protect,
  createDonationValidators,
  validateRequest,
  createDonation
)

// Donor's donations.
router.get('/my', protect, getMyDonations)

// Statistics must appear before /:id.
router.get('/my/stats', protect, getMyDonationStats)

// Get one donation.
router.get(
  '/:id',
  protect,
  validDonationId,
  validateRequest,
  getDonationById
)

// Update donation.
router.put(
  '/:id',
  protect,
  validDonationId,
  donationValidators,
  validateRequest,
  updateDonation
)

// Change status.
router.patch(
  '/:id/status',
  protect,
  validDonationId,
  validateRequest,
  updateDonationStatus
)

// Soft-remove donation.
router.delete(
  '/:id',
  protect,
  validDonationId,
  validateRequest,
  removeDonation
)

export default router
