
import 'dotenv/config'

import { connectDB, default as sequelize } from '../config/database.js'

const testMysql = async () => {
  try {
    await connectDB()

    console.log('NutriShare MySQL database connection test passed.')

  } catch (error) {
    console.error('Database test failed:', error.message)
    process.exitCode = 1

  } finally {
    await sequelize.close()
  }
}

testMysql()
