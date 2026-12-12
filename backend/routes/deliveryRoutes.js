
import express from 'express'

import {
  getMyDeliveries,
  updateMyDeliveryStatus,
} from '../controllers/deliveryController.js'

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Every delivery endpoint requires a signed-in volunteer.
router.use(protect, authorize('volunteer'))

// View deliveries assigned to the current volunteer.
router.get('/mine', getMyDeliveries)

// Update the progress of one of the volunteer's assigned deliveries.
router.patch('/:id/status', updateMyDeliveryStatus)

export default router
