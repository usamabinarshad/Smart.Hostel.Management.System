import express from 'express'
import Booking from '../models/Booking.js'
import { protect } from '../middlewares/auth.js'

const router = express.Router()

// Create Booking
router.post('/', protect, async (req, res) => {
    try {
        const { room, checkInDate, checkOutDate } = req.body

        const newBooking = new Booking({
            user: req.user.userId,
            room,
            checkInDate,
            checkOutDate,
        })
        await newBooking.save()
        res.status(201).json(newBooking)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Get All Bookings (Admin Only)
router.get('/', protect, async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Access denied' })

    try {
        const bookings = await Booking.find().populate('user').populate('room')
        res.json(bookings)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Get User Bookings
router.get('/my-bookings', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user.userId }).populate(
            'room'
        )
        res.json(bookings)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Update Booking (Admin Only)
router.put('/:id', protect, async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Access denied' })

    try {
        const booking = await Booking.findById(req.params.id)
        if (!booking)
            return res.status(404).json({ message: 'Booking not found' })

        booking.status = req.body.status
        booking.adminComment = req.body.adminComment
        await booking.save()
        res.json(booking)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Cancel Booking
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
        if (!booking)
            return res.status(404).json({ message: 'Booking not found' })

        if (
            booking.user.toString() !== req.user.userId &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({ message: 'Unauthorized access' })
        }

        booking.status = 'Cancelled'
        await booking.save()
        res.json(booking)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
