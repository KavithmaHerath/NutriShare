import User from './User.js'
import Donation from './Donation.js'
import DonationRequest from './DonationRequest.js'
import Delivery from './Delivery.js'
import Notification from './Notification.js'

// A user can create many donations.
User.hasMany(Donation, {
  foreignKey: 'donor',
  as: 'donations',
})

Donation.belongsTo(User, {
  foreignKey: 'donor',
  as: 'donorUser',
})

// A donation can receive many requests.
Donation.hasMany(DonationRequest, {
  foreignKey: 'donation',
  as: 'requests',
})

DonationRequest.belongsTo(Donation, {
  foreignKey: 'donation',
  as: 'donationRecord',
})

// A user can submit many donation requests.
User.hasMany(DonationRequest, {
  foreignKey: 'requester',
  as: 'submittedRequests',
})

DonationRequest.belongsTo(User, {
  foreignKey: 'requester',
  as: 'requesterUser',
})

// A donation can have delivery records.
Donation.hasMany(Delivery, {
  foreignKey: 'donation',
  as: 'deliveries',
})

Delivery.belongsTo(Donation, {
  foreignKey: 'donation',
  as: 'donationRecord',
})

// A donation request can have delivery records.
DonationRequest.hasMany(Delivery, {
  foreignKey: 'donationRequest',
  as: 'deliveries',
})

Delivery.belongsTo(DonationRequest, {
  foreignKey: 'donationRequest',
  as: 'requestRecord',
})

// Volunteers can be assigned deliveries.
User.hasMany(Delivery, {
  foreignKey: 'volunteer',
  as: 'volunteerDeliveries',
})

Delivery.belongsTo(User, {
  foreignKey: 'volunteer',
  as: 'volunteerUser',
})

// Users who assign deliveries.
User.hasMany(Delivery, {
  foreignKey: 'assignedBy',
  as: 'assignedDeliveries',
})

Delivery.belongsTo(User, {
  foreignKey: 'assignedBy',
  as: 'assignedByUser',
})

// A user can receive many notifications.
User.hasMany(Notification, {
  foreignKey: 'recipient',
  as: 'notifications',
})

Notification.belongsTo(User, {
  foreignKey: 'recipient',
  as: 'recipientUser',
})

export {
  User,
  Donation,
  DonationRequest,
  Delivery,
  Notification,
}