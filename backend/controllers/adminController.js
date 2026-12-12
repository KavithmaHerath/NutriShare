
import { Op } from 'sequelize'
import {
  User,
  Donation,
  DonationRequest,
  Delivery,
  Notification,
} from '../models/index.js'

// All public account types that require admin verification.
const verifiableRoles = [
  'donor',
  'charity',
  'volunteer',
  'community_member',
]

// Fields safe to return to the admin dashboard.
const publicUserFields = [
  'id',
  'name',
  'email',
  'role',
  'phone',
  'organizationName',
  'address',
  'city',
  'district',
  'verificationStatus',
  'accountStatus',
  'createdAt',
]

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || 20)
  )

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  }
}

const sendError = (res, error, message = 'Server error.') => {
  console.error(message, error)
  return res.status(500).json({ message })
}

// GET /api/admin/stats
export const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      pendingVerifications,
      totalDonations,
      availableDonations,
      totalRequests,
      pendingRequests,
      totalDeliveries,
      deliveredDeliveries,
      pendingDeliveries,
    ] = await Promise.all([
      User.count(),
      User.count({ where: { accountStatus: 'active' } }),
      User.count({ where: { accountStatus: 'suspended' } }),

      // Count pending verification for all four public account types.
      User.count({
        where: {
          role: { [Op.in]: verifiableRoles },
          verificationStatus: 'pending',
        },
      }),

      Donation.count(),
      Donation.count({ where: { status: 'available' } }),
      DonationRequest.count(),
      DonationRequest.count({ where: { status: 'pending' } }),
      Delivery.count(),
      Delivery.count({ where: { status: 'delivered' } }),
      Delivery.count({
        where: {
          status: {
            [Op.in]: ['pending', 'assigned', 'picked_up', 'in_transit'],
          },
        },
      }),
    ])

    return res.json({
      stats: {
        totalUsers,
        activeUsers,
        suspendedUsers,
        pendingVerifications,
        totalDonations,
        availableDonations,
        totalRequests,
        pendingRequests,
        totalDeliveries,
        deliveredDeliveries,
        pendingDeliveries,
      },
    })
  } catch (error) {
    return sendError(res, error, 'Could not load admin statistics.')
  }
}

// GET /api/admin/users/pending
// Returns pending donors, charities, volunteers and community members.
export const getPendingUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      where: {
        role: { [Op.in]: verifiableRoles },
        verificationStatus: 'pending',
      },
      attributes: publicUserFields,
      order: [['createdAt', 'ASC']],
    })

    return res.json({ count: users.length, users })
  } catch (error) {
    return sendError(res, error, 'Could not load pending accounts.')
  }
}

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query)
    const where = {
      role: { [Op.ne]: 'admin' },
    }

    if (req.query.role && req.query.role !== 'all') {
      if (!verifiableRoles.includes(req.query.role)) {
        return res.status(400).json({ message: 'Invalid role filter.' })
      }

      where.role = req.query.role
    }

    if (req.query.accountStatus && req.query.accountStatus !== 'all') {
      if (!['active', 'suspended'].includes(req.query.accountStatus)) {
        return res.status(400).json({
          message: 'Invalid account status filter.',
        })
      }

      where.accountStatus = req.query.accountStatus
    }

    if (
      req.query.verificationStatus &&
      req.query.verificationStatus !== 'all'
    ) {
      if (
        !['not_required', 'pending', 'approved', 'rejected'].includes(
          req.query.verificationStatus
        )
      ) {
        return res.status(400).json({
          message: 'Invalid verification status filter.',
        })
      }

      where.verificationStatus = req.query.verificationStatus
    }

    if (req.query.search?.trim()) {
      const search = req.query.search.trim()

      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } },
        { district: { [Op.like]: `%${search}%` } },
        { organizationName: { [Op.like]: `%${search}%` } },
      ]
    }

    const result = await User.findAndCountAll({
      where,
      attributes: publicUserFields,
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    })

    return res.json({
      users: result.rows,
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    })
  } catch (error) {
    return sendError(res, error, 'Could not load users.')
  }
}

// PATCH /api/admin/users/:id/verification
// Admin can approve or reject all four public account types.
export const updateUserVerification = async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid user ID.' })
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status.' })
    }

    const user = await User.findByPk(id)

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    // Community members and volunteers now require verification too.
    if (!verifiableRoles.includes(user.role)) {
      return res.status(400).json({
        message: 'This account type does not require admin verification.',
      })
    }

    if (user.verificationStatus !== 'pending') {
      return res.status(400).json({
        message: 'This account has already been reviewed.',
      })
    }

    await user.update({ verificationStatus: status })

    return res.json({
      message: `Account ${status}.`,
      user: await User.findByPk(id, { attributes: publicUserFields }),
    })
  } catch (error) {
    return sendError(res, error, 'Could not update account verification.')
  }
}

// PATCH /api/admin/users/:id/account-status
export const updateUserAccountStatus = async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid user ID.' })
    }

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid account status.' })
    }

    if (id === Number(req.user.id)) {
      return res.status(403).json({
        message: 'You cannot change your own account status.',
      })
    }

    const user = await User.findByPk(id)

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        message: 'Admin accounts cannot be changed here.',
      })
    }

    await user.update({ accountStatus: status })

    return res.json({
      message: `Account ${status}.`,
      user: await User.findByPk(id, { attributes: publicUserFields }),
    })
  } catch (error) {
    return sendError(res, error, 'Could not update account status.')
  }
}

// GET /api/admin/donations
export const getAdminDonations = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query)
    const where = {}

    if (req.query.status && req.query.status !== 'all') {
      where.status = req.query.status
    }

    const result = await Donation.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'donorUser',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    })

    return res.json({
      donations: result.rows,
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    })
  } catch (error) {
    return sendError(res, error, 'Could not load donations.')
  }
}

// GET /api/admin/requests
export const getAdminRequests = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query)
    const where = {}

    if (req.query.status && req.query.status !== 'all') {
      where.status = req.query.status
    }

    const result = await DonationRequest.findAndCountAll({
      where,
      include: [
        {
          model: Donation,
          as: 'donationRecord',
          attributes: ['id', 'title', 'quantity', 'unit', 'status'],
          include: [
            {
              model: User,
              as: 'donorUser',
              attributes: ['id', 'name'],
            },
          ],
        },
        {
          model: User,
          as: 'requesterUser',
          attributes: ['id', 'name', 'email', 'role'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    })

    return res.json({
      requests: result.rows,
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    })
  } catch (error) {
    return sendError(res, error, 'Could not load donation requests.')
  }
}

// GET /api/admin/deliveries
export const getAdminDeliveries = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query)
    const where = {}

    if (req.query.status && req.query.status !== 'all') {
      where.status = req.query.status
    }

    const result = await Delivery.findAndCountAll({
      where,
      include: [
        {
          model: Donation,
          as: 'donationRecord',
          attributes: ['id', 'title', 'city', 'district'],
        },
        {
          model: DonationRequest,
          as: 'requestRecord',
          attributes: ['id', 'requestedQuantity', 'status'],
        },
        {
          model: User,
          as: 'volunteerUser',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: User,
          as: 'assignedByUser',
          attributes: ['id', 'name'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    })

    return res.json({
      deliveries: result.rows,
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    })
  } catch (error) {
    return sendError(res, error, 'Could not load deliveries.')
  }
}

// GET /api/admin/volunteers/eligible
// Returns only approved volunteers with active accounts.
export const getEligibleVolunteers = async (req, res) => {
  try {
    const volunteers = await User.findAll({
      where: {
        role: 'volunteer',
        verificationStatus: 'approved',
        accountStatus: 'active',
      },
      attributes: [
        'id',
        'name',
        'email',
        'phone',
        'city',
        'district',
      ],
      order: [['name', 'ASC']],
    })

    return res.json({
      count: volunteers.length,
      volunteers,
    })
  } catch (error) {
    return sendError(res, error, 'Could not load eligible volunteers.')
  }
}

// PATCH /api/admin/deliveries/:id/assign
// Assigns or reassigns an eligible volunteer to a delivery.
// Reassignment is allowed only before delivery progress starts.
export const assignDeliveryVolunteer = async (req, res) => {
  try {
    const deliveryId = Number(req.params.id)
    const volunteerId = Number(req.body.volunteerId)

    if (!Number.isInteger(deliveryId) || deliveryId <= 0) {
      return res.status(400).json({
        message: 'Invalid delivery ID.',
      })
    }

    if (!Number.isInteger(volunteerId) || volunteerId <= 0) {
      return res.status(400).json({
        message: 'Please select a valid volunteer.',
      })
    }

    const delivery = await Delivery.findByPk(deliveryId)

    if (!delivery) {
      return res.status(404).json({
        message: 'Delivery not found.',
      })
    }

    if (!['pending', 'assigned'].includes(delivery.status)) {
      return res.status(400).json({
        message:
          'This delivery can no longer be assigned or reassigned because its progress has already started.',
      })
    }

    const volunteer = await User.findOne({
      where: {
        id: volunteerId,
        role: 'volunteer',
        verificationStatus: 'approved',
        accountStatus: 'active',
      },
    })

    if (!volunteer) {
      return res.status(400).json({
        message:
          'The selected volunteer is unavailable or is not an approved active volunteer.',
      })
    }

    await delivery.update({
      volunteer: volunteer.id,
      assignedBy: req.user.id,
      status: 'assigned',
    })

    const updatedDelivery = await Delivery.findByPk(deliveryId, {
      include: [
        {
          model: Donation,
          as: 'donationRecord',
          attributes: ['id', 'title', 'city', 'district'],
        },
        {
          model: DonationRequest,
          as: 'requestRecord',
          attributes: ['id', 'requestedQuantity', 'status'],
        },
        {
          model: User,
          as: 'volunteerUser',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: User,
          as: 'assignedByUser',
          attributes: ['id', 'name'],
        },
      ],
    })

    return res.json({
      message: 'Volunteer assigned successfully.',
      delivery: updatedDelivery,
    })
  } catch (error) {
    return sendError(res, error, 'Could not assign volunteer.')
  }
}

// GET /api/admin/reports
export const getAdminReports = async (req, res) => {
  try {
    const [
      usersByRole,
      donationsByStatus,
      requestsByStatus,
      deliveriesByStatus,
    ] = await Promise.all([
      Promise.all(
        [
          'donor',
          'charity',
          'volunteer',
          'community_member',
          'admin',
        ].map(async (role) => ({
          name: role,
          count: await User.count({ where: { role } }),
        }))
      ),
      Promise.all(
        ['available', 'unavailable', 'removed', 'expired'].map(
          async (status) => ({
            name: status,
            count: await Donation.count({ where: { status } }),
          })
        )
      ),
      Promise.all(
        ['pending', 'approved', 'rejected', 'cancelled', 'fulfilled'].map(
          async (status) => ({
            name: status,
            count: await DonationRequest.count({ where: { status } }),
          })
        )
      ),
      Promise.all(
        [
          'pending',
          'assigned',
          'picked_up',
          'in_transit',
          'delivered',
          'failed',
        ].map(async (status) => ({
          name: status,
          count: await Delivery.count({ where: { status } }),
        }))
      ),
    ])

    return res.json({
      reports: {
        usersByRole,
        donationsByStatus,
        requestsByStatus,
        deliveriesByStatus,
      },
    })
  } catch (error) {
    return sendError(res, error, 'Could not generate reports.')
  }
}

// GET /api/admin/notifications
export const getAdminNotifications = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query)

    const result = await Notification.findAndCountAll({
      where: { recipient: req.user.id },
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    })

    return res.json({
      notifications: result.rows,
      total: result.count,
      unreadCount: await Notification.count({
        where: { recipient: req.user.id, isRead: false },
      }),
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    })
  } catch (error) {
    return sendError(res, error, 'Could not load notifications.')
  }
}

// PATCH /api/admin/notifications/:id/read
export const markAdminNotificationRead = async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid notification ID.' })
    }

    const notification = await Notification.findOne({
      where: { id, recipient: req.user.id },
    })

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' })
    }

    await notification.update({ isRead: true })

    return res.json({
      message: 'Notification marked as read.',
      notification,
    })
  } catch (error) {
    return sendError(res, error, 'Could not update notification.')
  }
}

// POST /api/admin/notifications/broadcast
// Sends a system notification to all active non-admin accounts.
export const broadcastAdminNotification = async (req, res) => {
  try {
    const title = String(req.body.title || '').trim()
    const message = String(req.body.message || '').trim()

    if (!title || title.length > 120) {
      return res.status(400).json({
        message: 'Enter a title of no more than 120 characters.',
      })
    }

    if (!message || message.length > 500) {
      return res.status(400).json({
        message: 'Enter a message of no more than 500 characters.',
      })
    }

    const recipients = await User.findAll({
      where: {
        accountStatus: 'active',
        role: { [Op.ne]: 'admin' },
      },
      attributes: ['id'],
    })

    if (!recipients.length) {
      return res.json({
        message: 'There are no active users to notify.',
        sentCount: 0,
      })
    }

    await Notification.bulkCreate(
      recipients.map((user) => ({
        recipient: user.id,
        title,
        message,
        type: 'system',
        isRead: false,
      }))
    )

    return res.status(201).json({
      message: 'Announcement sent successfully.',
      sentCount: recipients.length,
    })
  } catch (error) {
    return sendError(res, error, 'Could not send announcement.')
  }
}
