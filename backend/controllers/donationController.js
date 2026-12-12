
import { Op, ValidationError } from 'sequelize'
import Donation from '../models/Donation.js'

const allowedCategories = [
  'fruits',
  'vegetables',
  'grains',
  'dairy',
  'bakery',
  'cooked_food',
  'packaged_food',
  'other',
]

const allowedUnits = [
  'kg',
  'g',
  'litres',
  'pieces',
  'packets',
  'boxes',
  'portions',
]

const allowedStatuses = ['available', 'unavailable']

const isValidId = (id) =>
  /^\d+$/.test(String(id)) &&
  Number.isSafeInteger(Number(id)) &&
  Number(id) > 0

const getDonationPayload = (body) => ({
  title: body.title,
  description: body.description,
  foodCategory: body.foodCategory,
  quantity: body.quantity,
  unit: body.unit,
  expiryDate: body.expiryDate,
  pickupAddress: body.pickupAddress,
  city: body.city,
  district: body.district,
})

const markExpiredDonations = async (donorId) => {
  await Donation.update(
    { status: 'expired' },
    {
      where: {
        donor: donorId,
        status: 'available',
        expiryDate: {
          [Op.lte]: new Date(),
        },
      },
    }
  )
}

const handleValidationError = (res, error) => {
  if (error instanceof ValidationError) {
    return res.status(400).json({
      message: error.errors.map((item) => item.message).join(', '),
    })
  }

  return null
}

// Create a donation.
export const createDonation = async (req, res) => {
  try {
    if (
      req.user.role !== 'donor' ||
      req.user.verificationStatus !== 'approved'
    ) {
      return res.status(403).json({
        message: 'Only approved donors can create donations.',
      })
    }

    const payload = getDonationPayload(req.body)

    for (const field of [
      'title',
      'description',
      'foodCategory',
      'quantity',
      'unit',
      'expiryDate',
      'pickupAddress',
      'city',
      'district',
    ]) {
      if (
        payload[field] === undefined ||
        payload[field] === null ||
        payload[field] === ''
      ) {
        return res.status(400).json({
          message: `Please provide ${field}.`,
        })
      }
    }

    if (typeof payload.title !== 'string' || !payload.title.trim()) {
      return res.status(400).json({ message: 'Invalid title.' })
    }

    if (
      typeof payload.description !== 'string' ||
      !payload.description.trim()
    ) {
      return res.status(400).json({ message: 'Invalid description.' })
    }

    if (!allowedCategories.includes(payload.foodCategory)) {
      return res.status(400).json({ message: 'Invalid food category.' })
    }

    if (!allowedUnits.includes(payload.unit)) {
      return res.status(400).json({ message: 'Invalid quantity unit.' })
    }

    const quantity = Number(payload.quantity)
    const expiryDate = new Date(payload.expiryDate)

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: 'Quantity must be greater than zero.',
      })
    }

    if (
      Number.isNaN(expiryDate.getTime()) ||
      expiryDate <= new Date()
    ) {
      return res.status(400).json({
        message: 'Expiry date must be in the future.',
      })
    }

    const donation = await Donation.create({
      ...payload,
      title: payload.title.trim(),
      description: payload.description.trim(),
      pickupAddress: payload.pickupAddress.trim(),
      city: payload.city.trim(),
      district: payload.district.trim(),
      quantity,
      expiryDate,
      donor: req.user.id,
    })

    return res.status(201).json({
      message: 'Donation created successfully.',
      donation,
    })
  } catch (error) {
    console.error('Create donation error:', error.message)

    const validationResponse = handleValidationError(res, error)
    if (validationResponse) return validationResponse

    return res.status(500).json({
      message: 'Unable to create donation.',
    })
  }
}

// Get donations belonging to the logged-in donor.
export const getMyDonations = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can access their donation listings.',
      })
    }

    await markExpiredDonations(req.user.id)

    const donations = await Donation.findAll({
      where: {
        donor: req.user.id,
        status: {
          [Op.ne]: 'removed',
        },
      },
      order: [['createdAt', 'DESC']],
    })

    return res.status(200).json({
      count: donations.length,
      donations,
    })
  } catch (error) {
    console.error('Get my donations error:', error.message)

    return res.status(500).json({
      message: 'Unable to retrieve donations.',
    })
  }
}

// Get one donation belonging to the logged-in donor.
export const getDonationById = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can access this donation.',
      })
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid donation ID.',
      })
    }

    const donation = await Donation.findOne({
      where: {
        id: Number(req.params.id),
        donor: req.user.id,
        status: {
          [Op.ne]: 'removed',
        },
      },
    })

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found.',
      })
    }

    if (
      donation.status === 'available' &&
      new Date(donation.expiryDate) <= new Date()
    ) {
      donation.status = 'expired'
      await donation.save()
    }

    return res.status(200).json({ donation })
  } catch (error) {
    console.error('Get donation error:', error.message)

    return res.status(500).json({
      message: 'Unable to retrieve donation.',
    })
  }
}

// Update a donation.
export const updateDonation = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can update donations.',
      })
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid donation ID.',
      })
    }

    const donation = await Donation.findOne({
      where: {
        id: Number(req.params.id),
        donor: req.user.id,
        status: {
          [Op.ne]: 'removed',
        },
      },
    })

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found.',
      })
    }

    if (
      donation.status === 'expired' ||
      new Date(donation.expiryDate) <= new Date()
    ) {
      if (donation.status !== 'expired') {
        donation.status = 'expired'
        await donation.save()
      }

      return res.status(400).json({
        message: 'Expired donations cannot be edited.',
      })
    }

    const updates = getDonationPayload(req.body)

    if (updates.title !== undefined) {
      if (
        typeof updates.title !== 'string' ||
        !updates.title.trim()
      ) {
        return res.status(400).json({ message: 'Invalid title.' })
      }
      donation.title = updates.title.trim()
    }

    if (updates.description !== undefined) {
      if (
        typeof updates.description !== 'string' ||
        !updates.description.trim()
      ) {
        return res.status(400).json({ message: 'Invalid description.' })
      }
      donation.description = updates.description.trim()
    }

    if (updates.foodCategory !== undefined) {
      if (!allowedCategories.includes(updates.foodCategory)) {
        return res.status(400).json({ message: 'Invalid food category.' })
      }
      donation.foodCategory = updates.foodCategory
    }

    if (updates.quantity !== undefined) {
      const quantity = Number(updates.quantity)

      if (!Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ message: 'Invalid quantity.' })
      }
      donation.quantity = quantity
    }

    if (updates.unit !== undefined) {
      if (!allowedUnits.includes(updates.unit)) {
        return res.status(400).json({ message: 'Invalid unit.' })
      }
      donation.unit = updates.unit
    }

    if (updates.expiryDate !== undefined) {
      const expiryDate = new Date(updates.expiryDate)

      if (
        Number.isNaN(expiryDate.getTime()) ||
        expiryDate <= new Date()
      ) {
        return res.status(400).json({
          message: 'Expiry date must be in the future.',
        })
      }
      donation.expiryDate = expiryDate
    }

    for (const field of ['pickupAddress', 'city', 'district']) {
      if (updates[field] !== undefined) {
        if (
          typeof updates[field] !== 'string' ||
          !updates[field].trim()
        ) {
          return res.status(400).json({
            message: `Invalid ${field}.`,
          })
        }

        donation[field] = updates[field].trim()
      }
    }

    await donation.save()

    return res.status(200).json({
      message: 'Donation updated successfully.',
      donation,
    })
  } catch (error) {
    console.error('Update donation error:', error.message)

    const validationResponse = handleValidationError(res, error)
    if (validationResponse) return validationResponse

    return res.status(500).json({
      message: 'Unable to update donation.',
    })
  }
}

// Change donation availability.
export const updateDonationStatus = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can change donation status.',
      })
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid donation ID.',
      })
    }

    const { status } = req.body

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid donation status.',
      })
    }

    const donation = await Donation.findOne({
      where: {
        id: Number(req.params.id),
        donor: req.user.id,
        status: {
          [Op.ne]: 'removed',
        },
      },
    })

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found.',
      })
    }

    if (
      donation.status === 'expired' ||
      new Date(donation.expiryDate) <= new Date()
    ) {
      if (donation.status !== 'expired') {
        donation.status = 'expired'
        await donation.save()
      }

      return res.status(400).json({
        message: 'Expired donations cannot change status.',
      })
    }

    donation.status = status
    await donation.save()

    return res.status(200).json({
      message: 'Donation status updated.',
      donation,
    })
  } catch (error) {
    console.error('Update donation status error:', error.message)

    return res.status(500).json({
      message: 'Unable to update donation status.',
    })
  }
}

// Soft-remove a donation listing.
export const removeDonation = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can remove donations.',
      })
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid donation ID.',
      })
    }

    const donation = await Donation.findOne({
      where: {
        id: Number(req.params.id),
        donor: req.user.id,
        status: {
          [Op.ne]: 'removed',
        },
      },
    })

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found.',
      })
    }

    donation.status = 'removed'
    await donation.save()

    return res.status(200).json({
      message: 'Donation listing removed successfully.',
    })
  } catch (error) {
    console.error('Remove donation error:', error.message)

    return res.status(500).json({
      message: 'Unable to remove donation.',
    })
  }
}

// Get donation statistics for the logged-in donor.
export const getMyDonationStats = async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can access donation statistics.',
      })
    }

    await markExpiredDonations(req.user.id)

    const donations = await Donation.findAll({
      where: {
        donor: req.user.id,
        status: {
          [Op.ne]: 'removed',
        },
      },
      attributes: ['status'],
    })

    const stats = {
      totalDonations: donations.length,
      availableDonations: 0,
      unavailableDonations: 0,
      expiredDonations: 0,
      completedDonations: 0,
    }

    for (const donation of donations) {
      if (donation.status === 'available') {
        stats.availableDonations++
      } else if (donation.status === 'unavailable') {
        stats.unavailableDonations++
      } else if (donation.status === 'expired') {
        stats.expiredDonations++
      }
    }

    return res.status(200).json({ stats })
  } catch (error) {
    console.error('Donation statistics error:', error.message)

    return res.status(500).json({
      message: 'Unable to retrieve donation statistics.',
    })
  }
}
