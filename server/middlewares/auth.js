import jwt from 'jsonwebtoken'

export const protect = (req, res, next) => {
    const authHeader = req.header('Authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
            .status(401)
            .json({ message: 'Access denied, no token provided' })
    }

    const token = authHeader.split(' ')[1] // Extract the token from "Bearer <token>"

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' })
    }
}
