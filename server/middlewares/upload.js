import multer from 'multer'
import path from 'path'
import fs from 'fs'

// Set up storage strategy for multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Get user ID from authenticated request
        const userId = req.user.userId

        // Create directory structure if it doesn't exist
        const userDir = path.join(
            process.cwd(),
            'uploads/student_documents',
            userId
        )

        if (
            !fs.existsSync(
                path.join(process.cwd(), 'uploads/student_documents')
            )
        ) {
            fs.mkdirSync(path.join(process.cwd(), 'uploads/student_documents'))
        }

        if (!fs.existsSync(userDir)) {
            fs.mkdirSync(userDir)
        }

        cb(null, userDir)
    },
    filename: function (req, file, cb) {
        // Generate unique filename with original extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
        const ext = path.extname(file.originalname)
        cb(null, file.fieldname + '-' + uniqueSuffix + ext)
    },
})

// Filter file types
const fileFilter = (req, file, cb) => {
    const allowedFileTypes = ['.pdf', '.jpg', '.jpeg', '.png']
    const ext = path.extname(file.originalname).toLowerCase()

    if (allowedFileTypes.includes(ext)) {
        cb(null, true)
    } else {
        cb(
            new Error(
                'Invalid file type. Only PDF, JPG, JPEG, and PNG files are allowed.'
            )
        )
    }
}

// Set up multer with options
export const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: fileFilter,
})

// Room Image Upload
export const roomImageUpload = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            const uploadDir = 'uploads/uploaded_images/rooms'
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true })
            }
            cb(null, uploadDir)
        },
        filename: function (req, file, cb) {
            cb(null, file.originalname)
        },
    }),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedFileTypes = ['jpg', 'jpeg', 'png']
        const ext = path
            .extname(file.originalname)
            .toLowerCase()
            .replace('.', '')

        if (allowedFileTypes.includes(ext)) {
            cb(null, true)
        } else {
            cb(
                new Error(
                    'Invalid file type. Only JPG, JPEG, and PNG files are allowed.'
                )
            )
        }
    },
})
