import mongoose from 'mongoose'

const EmergencyContactSchema = new mongoose.Schema({
    name: { type: String },
    relation: { type: String },
    phone: { type: String },
})

const DocumentSchema = new mongoose.Schema({
    name: { type: String },
    uploaded: { type: Boolean },
    date: { type: Date, default: null },
})

const StudentInfoSchema = new mongoose.Schema({
    studentId: { type: String },
    emergencyContact: { type: EmergencyContactSchema },
    documents: { type: [DocumentSchema], default: [] },
})

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String }, // Optional for registration
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'student'], default: 'student' },
    studentInfo: {
        type: StudentInfoSchema,
        function() {
            return this.role === 'student'
        }, // Only for students
    },
})

export default mongoose.model('User', UserSchema)
