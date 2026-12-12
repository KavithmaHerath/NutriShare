
import {
  Delivery,
  Donation,
  DonationRequest,
  User,
} from '../models/index.js'

// Include only the delivery information the assigned volunteer needs.
const deliveryIncludes = [
  {
    model: Donation,
    as: 'donationRecord',
    attributes: [
      'id',
      'title',
      'description',
      'foodCategory',
      'quantity',
      'unit',
      'pickupAddress',
      'city',
      'district',
      'expiryDate',
    ],
    include: [
      {
        model: User,
        as: 'donorUser',
        attributes: ['id', 'name', 'organizationName'],
      },
    ],
  },
  {
    model: DonationRequest,
    as: 'requestRecord',
    attributes: [
      'id',
      'requestedQuantity',
      'message',
      'status',
    ],
    include: [
      {
        model: User,
        as: 'requesterUser',
        attributes: ['id', 'name', 'organizationName'],
      },
    ],
  },
]

// GET /api/deliveries/mine
// Return deliveries assigned to the currently signed-in volunteer.
export const getMyDeliveries = async (req, res) => {
  try {
    if (req.user.role !== 'volunteer') {
      return res.status(403).json({
        success: false,
        message: 'Only volunteers can view assigned deliveries.',
      })
    }

    const deliveries = await Delivery.findAll({
      where: {
        volunteer: req.user.id,
      },
      include: deliveryIncludes,
      order: [['createdAt', 'DESC']],
    })

    return res.status(200).json({
      success: true,
      count: deliveries.length,
      deliveries,
    })
  } catch (error) {
    console.error('Get volunteer deliveries error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your assigned deliveries.',
    })
  }
}

// PATCH /api/deliveries/:id/status
// Update the status of a delivery assigned to the current volunteer.
export const updateMyDeliveryStatus = async (req, res) => {
  try {
    if (req.user.role !== 'volunteer') {
      return res.status(403).json({
        success: false,
        message: 'Only volunteers can update delivery progress.',
      })
    }

    const deliveryId = Number(req.params.id)
    const { status } = req.body

    if (!Number.isSafeInteger(deliveryId) || deliveryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid delivery ID is required.',
      })
    }

    // Only allow the next step in the delivery process.
    const allowedNextStatus = {
      assigned: 'picked_up',
      picked_up: 'in_transit',
      in_transit: 'delivered',
    }

    const delivery = await Delivery.findOne({
      where: {
        id: deliveryId,
        volunteer: req.user.id,
      },
    })

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Assigned delivery not found.',
      })
    }

    const expectedNextStatus = allowedNextStatus[delivery.status]

    if (!expectedNextStatus || status !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `This delivery cannot be changed from ${delivery.status} to ${status}.`,
      })
    }

    // Record the relevant timestamps when the volunteer progresses.
    if (status === 'picked_up') {
      delivery.pickupTime = new Date()
    }

    if (status === 'delivered') {
      delivery.deliveryTime = new Date()
    }

    delivery.status = status
    await delivery.save()

    // Return the updated delivery with its related donation and request.
    const updatedDelivery = await Delivery.findByPk(delivery.id, {
      include: deliveryIncludes,
    })

    return res.status(200).json({
      success: true,
      message: 'Delivery status updated successfully.',
      delivery: updatedDelivery,
    })
  } catch (error) {
    console.error('Update delivery status error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update delivery status.',
    })
  }
}
