import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import roomRoutes from './routes/rooms.js'
import bookingRoutes from './routes/bookings.js'
import documentRoutes from './routes/documents.js'
import paymentRoutes from './routes/payments.js'
import { protect } from './middlewares/auth.js'

// Load environment variables
dotenv.config()

// Initialize Express app
const app = express()
app.use(express.json())
app.use(cors())

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/rooms', roomRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/payments', paymentRoutes)

// Serve static files
app.use(
    '/images',
    express.static(
        path.join(
            path.dirname(fileURLToPath(import.meta.url)),
            'uploads/uploaded_images/rooms'
        )
    )
)
app.use(
    '/uploads/student_documents',
    protect,
    express.static(
        path.join(
            path.dirname(fileURLToPath(import.meta.url)),
            'uploads/student_documents'
        )
    )
)

// Connect to MongoDB
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.log('DB Connection Error:', err))

// Start server
const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
