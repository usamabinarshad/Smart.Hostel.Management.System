import mongoose from 'mongoose'

const PaymentMethodSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    type: {
        type: String,
        required: true,
        enum: ['credit', 'debit', 'bank'],
    },
    name: {
        type: String,
    },
    expiryDate: {
        type: String,
        required: function () {
            return this.type === 'credit' || this.type === 'debit'
        },
        validate: {
            validator: function (v) {
                // Validate MM/YY format
                return /^(0[1-9]|1[0-2])\/\d{2}$/.test(v)
            },
            message: (props) =>
                `${props.value} is not a valid expiry date format (MM/YY)!`,
        },
    },
    accountNumber: {
        type: String,
        required: function () {
            return this.type === 'bank'
        },
    },
    accountHolderName: {
        type: String,
        required: function () {
            return this.type === 'bank'
        },
    },
    accountType: {
        type: String,
        required: function () {
            return this.type === 'bank'
        },
        enum: ['savings', 'current'],
    },
    bankName: {
        type: String,
        required: function () {
            return this.type === 'bank'
        },
    },
    lastFourDigits: {
        type: String,
        maxlength: 4,
        minlength: 4,
    },
    isDefault: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
})

const PaymentHistorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    date: {
        type: Date,
        required: true,
        default: Date.now,
    },
    status: {
        type: String,
        required: true,
        enum: ['Successful', 'Failed', 'Pending', 'Scheduled'],
        default: 'Pending',
    },
    method: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    referenceNo: {
        type: String,
        required: true,
        unique: true,
    },
    receiptUrl: {
        type: String,
    },
    paymentMetadata: {
        type: mongoose.Schema.Types.Mixed,
    },
})

const UpcomingPaymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    dueDate: {
        type: Date,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['Upcoming', 'Paid', 'Overdue'],
        default: 'Upcoming',
    },
    paymentReference: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PaymentHistory',
    },
    category: {
        type: String,
        default: 'Hostel Fee',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
})

export const PaymentMethod = mongoose.model(
    'PaymentMethod',
    PaymentMethodSchema
)
export const PaymentHistory = mongoose.model(
    'PaymentHistory',
    PaymentHistorySchema
)
export const UpcomingPayment = mongoose.model(
    'UpcomingPayment',
    UpcomingPaymentSchema
)
