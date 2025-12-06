import express from 'express'
import User from '../models/User.js'
import Booking from '../models/Booking.js'
import { protect } from '../middlewares/auth.js'

const router = express.Router()

// Add user (Admin only)
router.post('/', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' })
        }

        const { name, email, password, role, studentInfo } = req.body

        let user = await User.findOne({ email })
        if (user) {
            return res.status(400).json({ message: 'User already exists' })
        }

        user = new User({ name, email, password, role, studentInfo })
        await user.save()

        res.status(201).json(user)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Server error' })
    }
})

// Get a single user (Protected)
router.get('/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password')
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.json(user)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Server error' })
    }
})

// Get all users (Admin only)
router.get('/', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' })
        }

        const users = await User.find({ role: 'student' }).select('-password')
        res.json(users)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Server error' })
    }
})

// Update user data (Protected)
router.put('/:id', protect, async (req, res) => {
    try {
        // Allow only admins or the user themselves to update
        if (req.user.role !== 'admin' && req.user.userId !== req.params.id) {
            return res.status(403).json({ message: 'Access denied' })
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.json(updatedUser)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Server error' })
    }
})

// Delete user (Admin only)
router.delete('/:id', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' })
        }

        // Delete related bookings before deleting the user
        await Booking.deleteMany({ user: req.params.id })

        const deletedUser = await User.findByIdAndDelete(req.params.id)
        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.json({ message: 'User deleted successfully' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
