import express from 'express'
import Room from '../models/Room.js'
import { protect } from '../middlewares/auth.js'
import { roomImageUpload } from '../middlewares/upload.js'
import fs from 'fs'

const router = express.Router()

// Create Room (Admin Only)
router.post('/', protect, roomImageUpload.single('image'), async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Access denied' })

    try {
        const { name, type, price, capacity, description } = req.body
        const newRoom = new Room({
            name,
            type,
            price,
            capacity,
            description,
            image: req.file.filename,
        })
        await newRoom.save()
        res.status(201).json(newRoom)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Get All Rooms
router.get('/', async (req, res) => {
    try {
        const rooms = await Room.find()
        res.json(rooms)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Get Room by ID
router.get('/:id', async (req, res) => {
    try {
        const room = await Room.findById(req.params.id)
        if (!room) return res.status(404).json({ message: 'Room not found' })
        res.json(room)
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// Update Room (Admin Only)
router.put(
    '/:id',
    protect,
    roomImageUpload.single('image'),
    async (req, res) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' })
        }

        try {
            const { name, type, price, status, capacity, description } =
                req.body
            const image = req.file ? req.file.filename : undefined

            const updateData = {
                name,
                type,
                price,
                status,
                capacity,
                description,
            }
            if (image) updateData.image = image // Only update image if a new file is uploaded

            const updatedRoom = await Room.findByIdAndUpdate(
                req.params.id,
                updateData,
                { new: true }
            )

            if (!updatedRoom) {
                return res.status(404).json({ message: 'Room not found' })
            }

            res.json(updatedRoom)
        } catch (error) {
            console.error('Error updating room:', error)
            res.status(500).json({ error: 'Server error' })
        }
    }
)

// Delete Room (Admin Only)
router.delete('/:id', protect, async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Access denied' })

    try {
        const room = await Room.findById(req.params.id)
        if (!room) return res.status(404).json({ message: 'Room not found' })

        await Room.findByIdAndDelete(req.params.id)
        // Remove the room image from the server
        fs.unlink(`uploads/uploaded_images/rooms/${room.image}`, (err) => {
            if (err) console.error('Error deleting room image:', err)
        })
        res.json({ message: 'Room deleted successfully' })
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
