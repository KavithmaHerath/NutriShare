
import express from 'express'
import { body, param, validationResult } from 'express-validator'

import { protect } from '../middleware/authMiddleware.js'

import {
  getAvailableDonations,
  getAvailableDonationById,
  createDonationRequest,
  getMySubmittedRequests,
  getMyReceivedRequests,
  reviewDonationRequest,
  cancelDonationRequest,
} from '../controllers/donationRequestController.js'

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

const validNumericId = param('id')
  .isInt({ min: 1 })
  .withMessage('A valid numeric ID is required.')

// Browse available donations.
router.get('/available', protect, getAvailableDonations)

// View one available donation.
router.get(
  '/available/:id',
  protect,
  [validNumericId],
  validateRequest,
  getAvailableDonationById
)

// View submitted and received requests.
router.get('/mine/submitted', protect, getMySubmittedRequests)
router.get('/mine/received', protect, getMyReceivedRequests)

// Submit a donation request.
router.post(
  '/',
  protect,
  [
    body('donationId')
      .isInt({ min: 1 })
      .withMessage('A valid donation ID is required.'),

    body('requestedQuantity')
      .isFloat({ gt: 0 })
      .withMessage('Requested quantity must be greater than zero.'),

    body('message')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Message cannot exceed 500 characters.'),
  ],
  validateRequest,
  createDonationRequest
)

// Review a donation request.
router.patch(
  '/:id/review',
  protect,
  [
    validNumericId,
    body('status')
      .isIn(['approved', 'rejected'])
      .withMessage('Status must be approved or rejected.'),
  ],
  validateRequest,
  reviewDonationRequest
)

// Cancel a pending donation request.
router.patch(
  '/:id/cancel',
  protect,
  [validNumericId],
  validateRequest,
  cancelDonationRequest
)

export default router
