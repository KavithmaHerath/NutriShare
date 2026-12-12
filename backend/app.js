
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'

import authRoutes from './routes/authRoutes.js'
import donationRoutes from './routes/donationRoutes.js'
import donationRequestRoutes from './routes/donationRequestRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import deliveryRoutes from './routes/deliveryRoutes.js'

const app = express()

app.use(helmet())

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
)

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'NutriShare API is running successfully.',
    environment: process.env.NODE_ENV,
  })
})

// Authentication endpoints.
app.use('/api/auth', authRoutes)

// Donation endpoints.
app.use('/api/donations', donationRoutes)

// Donation request endpoints.
app.use('/api/donation-requests', donationRequestRoutes)

// Volunteer delivery endpoints.
app.use('/api/deliveries', deliveryRoutes)

// Admin endpoints.
app.use('/api/admin', adminRoutes)

// Handle unknown API routes.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  })
})

export default app
