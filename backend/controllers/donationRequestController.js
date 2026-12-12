
import { Op } from 'sequelize'

import sequelize from '../config/database.js'

import {
  User,
  Donation,
  DonationRequest,
  Delivery,
} from '../models/index.js'

// Fields that can safely be returned when browsing donations.
const publicDonationAttributes = [
  'id',
  'title',
  'description',
  'foodCategory',
  'quantity',
  'unit',
  'expiryDate',
  'city',
  'district',
  'status',
  'createdAt',
  'updatedAt',
  'donor',
]

// Validate positive integer IDs.
const isValidId = (id) => {
  const parsedId = Number(id)
  return Number.isInteger(parsedId) && parsedId > 0
}

// Convert a Sequelize instance or plain object into a plain object.
const toPlainObject = (instance) => {
  if (!instance) return null

  if (typeof instance.toJSON === 'function') {
    return instance.toJSON()
  }

  return instance
}

// Format donation data for the frontend.
const formatDonation = (donationInstance) => {
  if (!donationInstance) return null

  const donation = toPlainObject(donationInstance)

  if (donation.donorUser) {
    donation.donor = donation.donorUser
    delete donation.donorUser
  }

  return donation
}

// Format request data for the frontend.
const formatRequest = (requestInstance) => {
  if (!requestInstance) return null

  const request = toPlainObject(requestInstance)

  const donationData =
    request.donationRecord || request.donation

  const requesterData =
    request.requesterUser || request.requester

  request.donation = formatDonation(donationData)
  request.requester = requesterData || null

  delete request.donationRecord
  delete request.requesterUser

  return request
}

// Associations required when retrieving donation requests.
const requestIncludes = [
  {
    model: Donation,
    as: 'donationRecord',
    include: [
      {
        model: User,
        as: 'donorUser',
        attributes: ['id', 'name', 'organizationName'],
      },
    ],
  },
  {
    model: User,
    as: 'requesterUser',
    attributes: ['id', 'name', 'organizationName', 'email'],
  },
]

// Shared conditions for available donations.
const getAvailableDonationWhere = (query = {}) => {
  const where = {
    status: 'available',
    expiryDate: {
      [Op.gt]: new Date(),
    },
  }

  if (query.category) {
    where.foodCategory = query.category
  }

  if (query.city) {
    where.city = {
      [Op.like]: `%${query.city.trim()}%`,
    }
  }

  if (query.district) {
    where.district = {
      [Op.like]: `%${query.district.trim()}%`,
    }
  }

  return where
}

// GET /api/donation-requests/available
// Browse available donations.
export const getAvailableDonations = async (req, res) => {
  try {
    if (!['charity', 'community_member'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'You are not allowed to view available donations.',
      })
    }

    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    )

    const requestedLimit =
      Number.parseInt(req.query.limit, 10) || 12

    const limit = Math.min(50, Math.max(1, requestedLimit))
    const offset = (page - 1) * limit

    const { count, rows } = await Donation.findAndCountAll({
      attributes: publicDonationAttributes,
      where: getAvailableDonationWhere(req.query),
      include: [
        {
          model: User,
          as: 'donorUser',
          attributes: ['id', 'name', 'organizationName'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true,
    })

    return res.status(200).json({
      donations: rows.map(formatDonation),
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    })
  } catch (error) {
    console.error('Available donations error:', error)

    return res.status(500).json({
      message: 'Unable to retrieve available donations.',
    })
  }
}

// GET /api/donation-requests/available/:id
// View one available donation.
export const getAvailableDonationById = async (req, res) => {
  try {
    if (!['charity', 'community_member'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'You are not allowed to view this donation.',
      })
    }

    const donationId = Number(req.params.id)

    if (!Number.isSafeInteger(donationId) || donationId <= 0) {
      return res.status(400).json({
        message: 'Invalid donation ID.',
      })
    }

    const donation = await Donation.findOne({
      attributes: publicDonationAttributes,
      where: {
        id: donationId,
        status: 'available',
        expiryDate: {
          [Op.gt]: new Date(),
        },
      },
      include: [
        {
          model: User,
          as: 'donorUser',
          attributes: ['id', 'name', 'organizationName'],
        },
      ],
    })

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found or is no longer available.',
      })
    }

    return res.status(200).json({
      donation: formatDonation(donation),
    })
  } catch (error) {
    console.error('Available donation detail error:', error)

    return res.status(500).json({
      message: 'Unable to retrieve donation details.',
    })
  }
}

// POST /api/donation-requests
// Submit a donation request.
export const createDonationRequest = async (req, res) => {
  try {
    if (
      req.user.role !== 'charity' ||
      req.user.verificationStatus !== 'approved'
    ) {
      return res.status(403).json({
        message: 'Only approved charities can request donations.',
      })
    }

    const { donationId, requestedQuantity, message } = req.body

    if (!isValidId(donationId)) {
      return res.status(400).json({
        message: 'Invalid donation ID.',
      })
    }

    const quantity = Number(requestedQuantity)

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: 'Requested quantity must be greater than zero.',
      })
    }

    if (
      message !== undefined &&
      (typeof message !== 'string' || message.trim().length > 500)
    ) {
      return res.status(400).json({
        message: 'Message must be a string of no more than 500 characters.',
      })
    }

    const donation = await Donation.findOne({
      where: {
        id: Number(donationId),
        status: 'available',
        expiryDate: {
          [Op.gt]: new Date(),
        },
      },
    })

    if (!donation) {
      return res.status(404).json({
        message: 'This donation is no longer available.',
      })
    }

    if (quantity > Number(donation.quantity)) {
      return res.status(400).json({
        message: `Requested quantity cannot exceed the available quantity of ${donation.quantity} ${donation.unit}.`,
      })
    }

    const existingRequest = await DonationRequest.findOne({
      where: {
        donation: donation.id,
        requester: req.user.id,
        status: {
          [Op.in]: ['pending', 'approved'],
        },
      },
    })

    if (existingRequest) {
      return res.status(409).json({
        message: 'You already have an active request for this donation.',
      })
    }

    const donationRequest = await DonationRequest.create({
      donation: donation.id,
      requester: req.user.id,
      requestedQuantity: quantity,
      message: message?.trim() || '',
    })

    const populatedRequest = await DonationRequest.findByPk(
      donationRequest.id,
      {
        include: requestIncludes,
      }
    )

    return res.status(201).json({
      message: 'Donation request submitted successfully.',
      request: formatRequest(populatedRequest),
    })
  } catch (error) {
    console.error('Create donation request error:', error)

    return res.status(500).json({
      message: 'Unable to submit donation request.',
    })
  }
}

// GET /api/donation-requests/mine/submitted
// View requests submitted by the logged-in charity.
export const getMySubmittedRequests = async (req, res) => {
  try {
    if (req.user.role !== 'charity') {
      return res.status(403).json({
        message: 'Only charities can view submitted requests.',
      })
    }

    const requests = await DonationRequest.findAll({
      where: {
        requester: req.user.id,
      },
      include: requestIncludes,
      order: [['createdAt', 'DESC']],
    })

    return res.status(200).json({
      requests: requests.map(formatRequest),
    })
  } catch (error) {
    console.error('Submitted requests error:', error)

    return res.status(500).json({
      message: 'Unable to retrieve your requests.',
    })
  }
}

// GET /api/donation-requests/mine/received
// View requests for donations owned by the logged-in donor.
export const getMyReceivedRequests = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can view received requests.',
      })
    }

    const myDonations = await Donation.findAll({
      where: {
        donor: req.user.id,
      },
      attributes: ['id'],
    })

    const donationIds = myDonations.map(
      (donation) => donation.id
    )

    if (donationIds.length === 0) {
      return res.status(200).json({
        requests: [],
      })
    }

    const requests = await DonationRequest.findAll({
      where: {
        donation: {
          [Op.in]: donationIds,
        },
      },
      include: requestIncludes,
      order: [['createdAt', 'DESC']],
    })

    return res.status(200).json({
      requests: requests.map(formatRequest),
    })
  } catch (error) {
    console.error('Received requests error:', error)

    return res.status(500).json({
      message: 'Unable to retrieve received requests.',
    })
  }
}

// PATCH /api/donation-requests/:id/review
// Donor approves or rejects a pending request.
// An approved request automatically creates a pending delivery.
// The admin assigns a volunteer to that delivery later.
export const reviewDonationRequest = async (req, res) => {
  let transaction

  try {
    transaction = await sequelize.transaction()

    if (req.user.role !== 'donor') {
      await transaction.rollback()

      return res.status(403).json({
        message: 'Only donors can review donation requests.',
      })
    }

    const { id } = req.params
    const { status } = req.body

    if (!isValidId(id)) {
      await transaction.rollback()

      return res.status(400).json({
        message: 'Invalid request ID.',
      })
    }

    if (!['approved', 'rejected'].includes(status)) {
      await transaction.rollback()

      return res.status(400).json({
        message: 'Status must be approved or rejected.',
      })
    }

    // Lock the request to prevent simultaneous reviews.
    const request = await DonationRequest.findByPk(Number(id), {
      transaction,
      lock: transaction.LOCK.UPDATE,
    })

    if (!request) {
      await transaction.rollback()

      return res.status(404).json({
        message: 'Donation request not found.',
      })
    }

    if (request.status !== 'pending') {
      await transaction.rollback()

      return res.status(400).json({
        message: 'Only pending requests can be reviewed.',
      })
    }

    // Confirm that this donor owns the donation.
    const donation = await Donation.findOne({
      where: {
        id: request.donation,
        donor: req.user.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    })

    if (!donation) {
      await transaction.rollback()

      return res.status(403).json({
        message: 'You do not own the donation associated with this request.',
      })
    }

    if (status === 'approved') {
      if (
        donation.status !== 'available' ||
        new Date(donation.expiryDate) <= new Date()
      ) {
        await transaction.rollback()

        return res.status(409).json({
          message: 'This donation is no longer available for approval.',
        })
      }

      if (
        Number(request.requestedQuantity) >
        Number(donation.quantity)
      ) {
        await transaction.rollback()

        return res.status(409).json({
          message: 'The requested quantity is no longer available.',
        })
      }

      // Preserve the existing behaviour:
      // approval reserves the entire donation.
      donation.status = 'unavailable'
      await donation.save({ transaction })
    }

    request.status = status
    request.reviewedAt = new Date()

    await request.save({ transaction })

    // Create a delivery only when the request is approved.
    // The volunteer and assigning admin remain null until assignment.
    if (status === 'approved') {
      const existingDelivery = await Delivery.findOne({
        where: {
          donationRequest: request.id,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      })

      // Avoid creating duplicate delivery records.
      if (!existingDelivery) {
        await Delivery.create(
          {
            donation: donation.id,
            donationRequest: request.id,
            volunteer: null,
            assignedBy: null,
            status: 'pending',
          },
          { transaction }
        )
      }
    }

    // Save all related changes together.
    await transaction.commit()

    const updatedRequest = await DonationRequest.findByPk(
      request.id,
      {
        include: requestIncludes,
      }
    )

    return res.status(200).json({
      message: `Donation request ${status} successfully.`,
      request: formatRequest(updatedRequest),
    })
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback()
    }

    console.error('Review donation request error:', error)

    return res.status(500).json({
      message: 'Unable to review donation request.',
    })
  }
}

// PATCH /api/donation-requests/:id/cancel
// Charity cancels its own pending request.
export const cancelDonationRequest = async (req, res) => {
  try {
    if (req.user.role !== 'charity') {
      return res.status(403).json({
        message: 'Only charities can cancel donation requests.',
      })
    }

    const { id } = req.params

    if (!isValidId(id)) {
      return res.status(400).json({
        message: 'Invalid request ID.',
      })
    }

    const [updatedCount] = await DonationRequest.update(
      {
        status: 'cancelled',
      },
      {
        where: {
          id: Number(id),
          requester: req.user.id,
          status: 'pending',
        },
      }
    )

    if (updatedCount === 0) {
      return res.status(404).json({
        message: 'Pending request not found or you do not own this request.',
      })
    }

    const updatedRequest = await DonationRequest.findByPk(
      Number(id),
      {
        include: requestIncludes,
      }
    )

    return res.status(200).json({
      message: 'Donation request cancelled successfully.',
      request: formatRequest(updatedRequest),
    })
  } catch (error) {
    console.error('Cancel donation request error:', error)

    return res.status(500).json({
      message: 'Unable to cancel donation request.',
    })
  }
}
