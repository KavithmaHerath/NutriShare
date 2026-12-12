import 'dotenv/config'

import sequelize, {
  connectDB,
} from '../config/database.js'

import {
  User,
  Donation,
  DonationRequest,
  Delivery,
  Notification,
} from '../models/index.js'

const testModels = async () => {
  try {
    await connectDB()

    console.log('\nChecking NutriShare models...')

    console.log('User:', User.name)
    console.log('Donation:', Donation.name)
    console.log('DonationRequest:', DonationRequest.name)
    console.log('Delivery:', Delivery.name)
    console.log('Notification:', Notification.name)

    console.log('\nCreating database tables...')

    // Create missing tables without deleting existing data.
    await sequelize.sync()

    console.log('\nAll NutriShare model tables are ready.')
    console.log('Model test passed.')
  } catch (error) {
    console.error('\nModel test failed:', error.message)
    process.exitCode = 1
  } finally {
    await sequelize.close()
  }
}

testModels()