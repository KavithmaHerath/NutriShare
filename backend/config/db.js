import sequelize from './database.js'
import '../models/index.js'

const connectDB = async () => {
  try {
    await sequelize.authenticate()

    console.log('MySQL Connected Successfully.')

    await sequelize.sync()

    console.log('NutriShare database initialized successfully.')
  } catch (error) {
    console.error('Database Connection Failed:', error.message)
    throw error
  }
}

export default connectDB