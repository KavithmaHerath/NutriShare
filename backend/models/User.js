import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue('email', value?.trim().toLowerCase())
      },
      validate: {
        isEmail: true,
      },
    },

    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [8, 255],
      },
    },

    role: {
      type: DataTypes.ENUM(
        'donor',
        'charity',
        'volunteer',
        'community_member',
        'admin'
      ),
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },

    organizationName: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    district: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    verificationStatus: {
      type: DataTypes.ENUM(
        'not_required',
        'pending',
        'approved',
        'rejected'
      ),
      allowNull: false,
      defaultValue: 'not_required',
    },

    accountStatus: {
      type: DataTypes.ENUM('active', 'suspended'),
      allowNull: false,
      defaultValue: 'active',
    },

    // Password recovery fields

    passwordResetCodeHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },

    passwordResetCodeExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    passwordResetAttempts: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },

    passwordResetTokenHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },

    passwordResetTokenExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    underscored: true,

    // Do not expose recovery hashes in normal user responses.
    defaultScope: {
      attributes: {
        exclude: [
          'passwordResetCodeHash',
          'passwordResetCodeExpiresAt',
          'passwordResetAttempts',
          'passwordResetTokenHash',
          'passwordResetTokenExpiresAt',
        ],
      },
    },
  }
)

export default User