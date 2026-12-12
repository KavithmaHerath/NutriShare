import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Donation = sequelize.define(
  'Donation',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    donor: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    description: {
      type: DataTypes.STRING(1000),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    foodCategory: {
      type: DataTypes.ENUM(
        'fruits',
        'vegetables',
        'grains',
        'dairy',
        'bakery',
        'cooked_food',
        'packaged_food',
        'other'
      ),
      allowNull: false,
    },

    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },

    unit: {
      type: DataTypes.ENUM(
        'kg',
        'g',
        'litres',
        'pieces',
        'packets',
        'boxes',
        'portions'
      ),
      allowNull: false,
    },

    expiryDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    pickupAddress: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },

    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    district: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM(
        'available',
        'unavailable',
        'removed',
        'expired'
      ),
      allowNull: false,
      defaultValue: 'available',
    },
  },
  {
    tableName: 'donations',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['donor', 'created_at'],
      },
      {
        fields: ['status', 'expiry_date'],
      },
    ],
  }
)

export default Donation