import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const DonationRequest = sequelize.define(
  'DonationRequest',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    donation: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },

    requester: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },

    requestedQuantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.1,
      },
    },

    message: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM(
        'pending',
        'approved',
        'rejected',
        'cancelled',
        'fulfilled'
      ),
      allowNull: false,
      defaultValue: 'pending',
    },

    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'donation_requests',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['donation', 'requester'],
      },
    ],
  }
)

export default DonationRequest