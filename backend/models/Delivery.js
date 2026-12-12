
import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

// Delivery records connect an approved donation request
// to a volunteer who will handle the delivery.
const Delivery = sequelize.define(
  'Delivery',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    // Donation associated with this delivery.
    donation: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },

    // Approved donation request associated with this delivery.
    donationRequest: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },

    // Volunteer assigned by the admin.
    // NULL means the delivery has not been assigned yet.
    volunteer: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },

    // Admin who assigned or reassigned the volunteer.
    // NULL while the delivery is unassigned.
    assignedBy: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },

    // Delivery progress.
    status: {
      type: DataTypes.ENUM(
        'pending',
        'assigned',
        'picked_up',
        'in_transit',
        'delivered',
        'failed'
      ),
      allowNull: false,
      defaultValue: 'pending',
    },

    // Time when the volunteer picks up the donation.
    pickupTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Time when the delivery is completed.
    deliveryTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Optional delivery notes.
    notes: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    tableName: 'deliveries',
    timestamps: true,
    underscored: true,
  }
)

export default Delivery
