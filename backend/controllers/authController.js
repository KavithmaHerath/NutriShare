
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { UniqueConstraintError } from 'sequelize'

import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
}

const clearResetFields = {
  passwordResetCodeHash: null,
  passwordResetCodeExpiresAt: null,
  passwordResetAttempts: 0,
  passwordResetTokenHash: null,
  passwordResetTokenExpiresAt: null,
}

const hashValue = (value) =>
  crypto.createHash('sha256').update(value).digest('hex')

// Returns the authenticated user and sets the login cookie.
const sendAuthResponse = (res, user, statusCode = 200) => {
  const token = generateToken(user.id)

  res.cookie('token', token, cookieOptions)

  return res.status(statusCode).json({
    success: true,
    message: 'Authentication successful.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      organizationName: user.organizationName,
      address: user.address,
      city: user.city,
      district: user.district,
      verificationStatus: user.verificationStatus,
      accountStatus: user.accountStatus,
    },
  })
}

// =====================================================
// PUBLIC REGISTRATION
// =====================================================

export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      organizationName,
      address,
      city,
      district,
    } = req.body

    // These are the only roles allowed to register publicly.
    const publicRoles = [
      'donor',
      'charity',
      'volunteer',
      'community_member',
    ]

    // Prevent public registration with an admin role.
    if (!publicRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid public account type.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Check whether the email is already registered.
    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    // IMPORTANT:
    // Every public account type now requires admin approval.
    // This includes donors, charities, volunteers and community members.
    const verificationStatus = 'pending'

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone,
      organizationName,
      address,
      city,
      district,
      verificationStatus,
    })

    return sendAuthResponse(res, user, 201)
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    console.error('Registration error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to register account.',
    })
  }
}

// =====================================================
// LOGIN
// =====================================================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      where: { email: normalizedEmail },
      attributes: { include: ['password'] },
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    )

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    if (user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'This account is suspended.',
      })
    }

    return sendAuthResponse(res, user)
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to log in.',
    })
  }
}

// =====================================================
// LOGOUT
// =====================================================

export const logoutUser = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  })
}

// =====================================================
// CURRENT USER
// =====================================================

export const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      phone: req.user.phone,
      organizationName: req.user.organizationName,
      address: req.user.address,
      city: req.user.city,
      district: req.user.district,
      verificationStatus: req.user.verificationStatus,
      accountStatus: req.user.accountStatus,
    },
  })
}

// =====================================================
// STEP 1: GENERATE PASSWORD RESET CODE
// =====================================================

export const requestPasswordReset = async (req, res) => {
  try {
    const normalizedEmail = req.body.email.trim().toLowerCase()

    // Use unscoped so password recovery fields are available.
    const user = await User.unscoped().findOne({
      where: { email: normalizedEmail },
    })

    const responseMessage =
      'If an active account exists with this email, a recovery code has been generated.'

    if (!user || user.accountStatus !== 'active') {
      return res.status(200).json({
        success: true,
        message: responseMessage,
      })
    }

    const code = crypto.randomInt(100000, 1000000).toString()
    const codeHash = hashValue(code)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    await user.update({
      passwordResetCodeHash: codeHash,
      passwordResetCodeExpiresAt: expiresAt,
      passwordResetAttempts: 0,
      passwordResetTokenHash: null,
      passwordResetTokenExpiresAt: null,
    })

    console.info(
      `NutriShare recovery code generated for ${normalizedEmail}.`
    )

    // Only expose the code during local development.
    // Never expose recovery codes in production.
    return res.status(200).json({
      success: true,
      message: responseMessage,
      ...(process.env.NODE_ENV !== 'production'
        ? { recoveryCode: code }
        : {}),
    })
  } catch (error) {
    console.error('Password reset request error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to generate a recovery code.',
    })
  }
}

// =====================================================
// STEP 2: VERIFY RECOVERY CODE
// =====================================================

export const verifyPasswordResetCode = async (req, res) => {
  try {
    const normalizedEmail = req.body.email.trim().toLowerCase()
    const { code } = req.body

    const user = await User.unscoped().findOne({
      where: { email: normalizedEmail },
    })

    if (!user || !user.passwordResetCodeHash) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired recovery code.',
      })
    }

    if (user.passwordResetAttempts >= 5) {
      await user.update(clearResetFields)

      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Generate a new code.',
      })
    }

    const expiresAt = user.passwordResetCodeExpiresAt
      ? new Date(user.passwordResetCodeExpiresAt).getTime()
      : 0

    if (!expiresAt || Date.now() > expiresAt) {
      await user.update(clearResetFields)

      return res.status(400).json({
        success: false,
        message: 'Your recovery code has expired. Please generate a new one.',
      })
    }

    const submittedHash = hashValue(code)

    const codeMatches = crypto.timingSafeEqual(
      Buffer.from(submittedHash, 'hex'),
      Buffer.from(user.passwordResetCodeHash, 'hex')
    )

    if (!codeMatches) {
      const attempts = user.passwordResetAttempts + 1

      if (attempts >= 5) {
        await user.update(clearResetFields)

        return res.status(429).json({
          success: false,
          message: 'Too many incorrect attempts. Generate a new code.',
        })
      }

      await user.update({
        passwordResetAttempts: attempts,
      })

      return res.status(400).json({
        success: false,
        message: `Incorrect recovery code. ${5 - attempts} attempts remaining.`,
      })
    }

    const resetToken = crypto.randomBytes(32).toString('hex')

    await user.update({
      passwordResetCodeHash: null,
      passwordResetCodeExpiresAt: null,
      passwordResetAttempts: 0,
      passwordResetTokenHash: hashValue(resetToken),
      passwordResetTokenExpiresAt: new Date(
        Date.now() + 10 * 60 * 1000
      ),
    })

    return res.status(200).json({
      success: true,
      message: 'Recovery code verified successfully.',
      resetToken,
    })
  } catch (error) {
    console.error('Recovery code verification error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify recovery code.',
    })
  }
}

// =====================================================
// STEP 3: SAVE NEW PASSWORD
// =====================================================

export const resetPassword = async (req, res) => {
  try {
    const { resetToken, password } = req.body

    const tokenHash = hashValue(resetToken)

    const user = await User.unscoped().findOne({
      where: {
        passwordResetTokenHash: tokenHash,
      },
    })

    if (!user || !user.passwordResetTokenExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset session.',
      })
    }

    const expiresAt = new Date(
      user.passwordResetTokenExpiresAt
    ).getTime()

    if (Date.now() > expiresAt) {
      await user.update(clearResetFields)

      return res.status(400).json({
        success: false,
        message: 'Your reset session has expired. Please start again.',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    await user.update({
      password: hashedPassword,
      ...clearResetFields,
    })

    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    return res.status(200).json({
      success: true,
      message: 'Your password has been reset successfully. Please sign in.',
    })
  } catch (error) {
    console.error('Password reset error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to reset your password.',
    })
  }
}

// =====================================================
// UPDATE CURRENT USER PROFILE
// =====================================================

// Only ordinary profile fields can be changed.
// Email, role, verification status and account status are protected.
export const updateCurrentUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found.',
      })
    }

    const allowedFields = [
      'name',
      'phone',
      'organizationName',
      'address',
      'city',
      'district',
    ]

    // Build a safe update object instead of trusting submitted fields.
    const updates = {}

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        const value = req.body[field]

        // Optional fields are stored as null when cleared.
        updates[field] =
          typeof value === 'string' && value.trim()
            ? value.trim()
            : field === 'name'
              ? ''
              : null
      }
    }

    // A name is required if the request attempts to update it.
    if (
      Object.prototype.hasOwnProperty.call(updates, 'name') &&
      !updates.name
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name is required.',
      })
    }

    await user.update(updates)

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        organizationName: user.organizationName,
        address: user.address,
        city: user.city,
        district: user.district,
        verificationStatus: user.verificationStatus,
        accountStatus: user.accountStatus,
      },
    })
  } catch (error) {
    console.error('Profile update error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update your profile.',
    })
  }
}
