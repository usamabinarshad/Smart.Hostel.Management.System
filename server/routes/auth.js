import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middlewares/auth.js'

const router = express.Router()

// User Registration
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body

        // Check if user already exists
        let user = await User.findOne({ email })
        if (user)
            return res.status(400).json({ message: 'User already exists' })

        // Hash password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        // Create new user
        user = new User({ name, email, password: hashedPassword, role })
        await user.save()

        res.status(201).json({ message: 'User registered successfully' })
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// User Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body

        const user = await User.findOne({ email })
        if (!user)
            return res.status(400).json({ message: 'Invalid credentials' })

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch)
            return res.status(400).json({ message: 'Invalid credentials' })

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET
        )

        res.json({
            token,
            user: { ...user.toObject(), password: undefined },
        })
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

// User Password Change
router.put('/change-password', protect, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body

        const user = await User.findById(req.user.userId)
        if (!user) return res.status(400).json({ message: 'User not found' })

        const isMatch = await bcrypt.compare(currentPassword, user.password)
        if (!isMatch)
            return res.status(400).json({ message: 'Invalid current password' })

        const hashedPassword = await bcrypt.hash(newPassword, 10)
        user.password = hashedPassword
        await user.save()

        res.json({ message: 'Password changed successfully' })
    } catch (error) {
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
