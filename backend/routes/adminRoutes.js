// backend/routes/adminRoutes.js

import express from 'express'

import {
  getAdminStats,
  getPendingUsers,
  getAllUsers,
  updateUserVerification,
  updateUserAccountStatus,
  getAdminDonations,
  getAdminRequests,
  getAdminDeliveries,
  getAdminReports,
  getAdminNotifications,
  markAdminNotificationRead,
  broadcastAdminNotification,
  getEligibleVolunteers,
  assignDeliveryVolunteer,
} from '../controllers/adminController.js'

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Every admin endpoint requires an authenticated admin account.
router.use(protect, authorize('admin'))

// Dashboard statistics.
router.get('/stats', getAdminStats)

// User management and account verification.
router.get('/users/pending', getPendingUsers)
router.get('/users', getAllUsers)
router.patch('/users/:id/verification', updateUserVerification)
router.patch('/users/:id/account-status', updateUserAccountStatus)

// Donation, request and delivery management.
router.get('/donations', getAdminDonations)
router.get('/requests', getAdminRequests)
router.get('/deliveries', getAdminDeliveries)

// Volunteer assignment.
router.get('/volunteers/eligible', getEligibleVolunteers)
router.patch('/deliveries/:id/assign', assignDeliveryVolunteer)

// Reports.
router.get('/reports', getAdminReports)

// Admin notifications.
router.get('/notifications', getAdminNotifications)
router.patch('/notifications/:id/read', markAdminNotificationRead)
router.post('/notifications/broadcast', broadcastAdminNotification)

export default router