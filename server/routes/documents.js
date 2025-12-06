import express from 'express'
import path from 'path'
import fs from 'fs'
import { upload } from '../middlewares/upload.js'
import User from '../models/User.js'
import { protect } from '../middlewares/auth.js'

const router = express.Router()

// Upload document
router.post('/upload', protect, upload.single('document'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' })
        }

        const { documentType } = req.body
        if (!documentType) {
            return res
                .status(400)
                .json({ message: 'Document type is required' })
        }

        const user = await User.findById(req.user.userId)

        if (!user || user.role !== 'student') {
            // Delete the uploaded file if user is not authorized
            fs.unlinkSync(req.file.path)
            return res.status(403).json({ message: 'Unauthorized access!' })
        }

        // Rename the uploaded file in server based on documentType
        const userDir = path.join(
            process.cwd(),
            'uploads/student_documents',
            req.user.userId
        )
        const newFilePath = path.join(
            userDir,
            documentType + path.extname(req.file.originalname)
        )

        // Check if a file with this documentType already exists and replace it
        const existingFiles = fs.readdirSync(userDir)
        const existingFile = existingFiles.find((file) =>
            file.startsWith(documentType)
        )
        if (existingFile) {
            // Overwrite the existing file by using the same path
            fs.renameSync(req.file.path, path.join(userDir, existingFile))
            req.file.path = path.join(userDir, existingFile) // Update the file path
        } else {
            // If no existing file, use the new path
            fs.renameSync(req.file.path, newFilePath)
            req.file.path = newFilePath // Update the file path
        }

        // Update user document status in database
        const documentIndex = user.studentInfo.documents.findIndex(
            (doc) => doc.name === documentType
        )
        // If the document already exists, update the uploaded status and date
        if (documentIndex !== -1) {
            user.studentInfo.documents[documentIndex].uploaded = true
            user.studentInfo.documents[documentIndex].date = new Date(
                new Date().getTime() + 5 * 60 * 60 * 1000
            ).toISOString() // Converting UTC time to Pakistan Time (PKT)
        } else {
            // If the document does not exist, create a new document
            user.studentInfo.documents.push({
                name: documentType,
                uploaded: true,
                date: new Date(
                    new Date().getTime() + 5 * 60 * 60 * 1000
                ).toISOString(), // Converting UTC time to Pakistan Time (PKT)
            })
        }

        await user.save()

        res.status(200).json({
            message: 'Document uploaded successfully',
            document: user.studentInfo.documents.find(
                (doc) => doc.name === documentType
            ),
            filePath: req.file.path
                .replace(/\\/g, '/')
                .split('uploads/student_documents/')[1], // Return relative path
        })
    } catch (error) {
        console.error('Upload error:', error)
        // Clean up file if there was an error after upload
        if (req.file && req.file.path) {
            try {
                fs.unlinkSync(req.file.path)
            } catch (unlinkError) {
                console.error('Error deleting file:', unlinkError)
            }
        }
        res.status(500).json({ error: 'Server error' })
    }
})

// Get user documents
router.get('/', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        if (user.role !== 'student') {
            return res.status(403).json({ message: 'Unauthorized access!' })
        }

        res.status(200).json({ documents: user.studentInfo.documents })
    } catch (error) {
        console.error('Get documents error:', error)
        res.status(500).json({ error: 'Server error' })
    }
})

// Download document
router.get('/download/:documentType', protect, async (req, res) => {
    try {
        const { documentType } = req.params
        const user = await User.findById(req.user.userId)

        if (!user || user.role !== 'student') {
            return res.status(403).json({ message: 'Unauthorized access!' })
        }

        const document = user.studentInfo.documents.find(
            (doc) => doc.name === documentType
        )

        if (!document || !document.uploaded) {
            return res.status(404).json({ message: 'Document not found' })
        }

        // Get the directory for the user
        const userDir = path.join(
            process.cwd(),
            'uploads/student_documents',
            req.user.userId
        )

        // Construct the expected file path with mapped document name
        const filePath = path.join(
            userDir,
            fs
                .readdirSync(userDir)
                .find((file) => file.startsWith(document.name))
        )

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'Document not found' })
        }

        res.download(filePath)
    } catch (error) {
        console.error('Download error:', error)
        res.status(500).json({ error: 'Server error' })
    }
})

// Delete document (Admin only)
router.delete('/delete/:studentId/:documentType', protect, async (req, res) => {
    try {
        const { studentId, documentType } = req.params
        const admin = await User.findById(req.user.userId)

        // Check if user is admin
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: 'Unauthorized access!' })
        }

        // Find student
        const student = await User.findById(studentId)
        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' })
        }

        // Update document status in MongoDB
        const documentIndex = student.studentInfo.documents.findIndex(
            (doc) => doc.name === documentType
        )
        // If document exists, update the uploaded status and date
        if (documentIndex !== -1) {
            student.studentInfo.documents[documentIndex].uploaded = false
            student.studentInfo.documents[documentIndex].date = null
            await student.save()
        }

        // Delete the actual file
        const studentDir = path.join(
            process.cwd(),
            'uploads/student_documents',
            studentId
        )

        if (fs.existsSync(studentDir)) {
            const files = fs.readdirSync(studentDir)
            for (const file of files) {
                if (file.startsWith(documentType)) {
                    fs.unlinkSync(path.join(studentDir, file))
                }
            }
        }

        res.status(200).json({
            message: `Document ${documentType} deleted successfully for student ${studentId}`,
        })
    } catch (error) {
        console.error('Delete error:', error)
        res.status(500).json({ message: 'Server error', error: error.message })
    }
})

// Get a document (Admin only)
router.get('/:studentId/:documentType', protect, async (req, res) => {
    try {
        const { studentId, documentType } = req.params
        const admin = await User.findById(req.user.userId)

        // Check if user is admin
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: 'Unauthorized access!' })
        }

        // Find student
        const student = await User.findById(studentId)
        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' })
        }

        // Get the directory for the student
        const studentDir = path.join(
            process.cwd(),
            'uploads/student_documents',
            studentId
        )

        // Construct the expected file path with mapped document name
        const filePath = path.join(
            studentDir,
            fs
                .readdirSync(studentDir)
                .find((file) => file.startsWith(documentType))
        )

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'Document not found' })
        }

        res.sendFile(filePath)
    } catch (error) {
        console.error('Download error:', error)
        res.status(500).json({ error: 'Server error' })
    }
})

export default router
