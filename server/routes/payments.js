import express from 'express'
import Stripe from 'stripe'
import dotenv from 'dotenv'
import { protect } from '../middlewares/auth.js'
import {
    PaymentMethod,
    PaymentHistory,
    UpcomingPayment,
} from '../models/Payment.js'

dotenv.config()

const router = express.Router()
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

router.post(
    '/webhook',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
        const sig = req.headers['stripe-signature']
        let event

        try {
            // Verify the webhook signature
            event = stripe.webhooks.constructEvent(
                req.body,
                sig,
                process.env.STRIPE_WEBHOOK_SECRET
            )
        } catch (err) {
            console.error(`Webhook Error: ${err.message}`)
            return res.status(400).send(`Webhook Error: ${err.message}`)
        }

        // Handle the checkout.session.completed event
        // In the webhook handler
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object

            try {
                // Find the payment by ID stored in metadata
                const paymentId = session.metadata.paymentId
                const payment = await PaymentHistory.findById(paymentId)

                if (payment) {
                    // Update payment status to successful
                    payment.status = 'Successful'
                    payment.paymentMetadata = {
                        stripeSessionId: session.id,
                        paymentIntentId: session.payment_intent,
                        paymentMethod: session.payment_method_types[0],
                    }

                    // If Stripe provides a receipt URL, store it
                    if (session.receipt_url) {
                        payment.receiptUrl = session.receipt_url
                    }

                    await payment.save()

                    // Check if this payment is related to an upcoming payment
                    // First try to find by ID if available
                    let upcomingPayment = null
                    if (session.metadata.upcomingPaymentId) {
                        upcomingPayment = await UpcomingPayment.findById(
                            session.metadata.upcomingPaymentId
                        )
                    }

                    // If not found by ID, try to find by description
                    if (!upcomingPayment && session.metadata.description) {
                        upcomingPayment = await UpcomingPayment.findOne({
                            user: session.metadata.userId,
                            status: { $in: ['Upcoming', 'Overdue'] },
                            description: session.metadata.description,
                        })
                    }

                    if (upcomingPayment) {
                        upcomingPayment.status = 'Paid'
                        upcomingPayment.paymentReference = payment._id
                        await upcomingPayment.save()
                    }
                }
            } catch (error) {
                console.error('Error updating payment status:', error)
            }
        }

        // Return a 200 response to acknowledge receipt of the event
        res.status(200).json({ received: true })
    }
)

router.post('/create-checkout-session', protect, async (req, res) => {
    try {
        // Get the upcoming payment if this is paying for an upcoming payment
        const upcomingPaymentId = req.body.upcomingPaymentId
        let description = req.body.itemName || 'Hostel Room Booking'

        // If we have an upcoming payment ID, get its exact description
        if (upcomingPaymentId) {
            const upcomingPayment = await UpcomingPayment.findById(
                upcomingPaymentId
            )
            if (upcomingPayment) {
                description = upcomingPayment.description
            }
        }

        const paymentReference = `PAY-${Date.now()}-${Math.floor(
            Math.random() * 1000
        )}`

        const newPayment = new PaymentHistory({
            user: req.user.userId,
            amount: req.body.amount,
            date: new Date(),
            status: 'Pending',
            method: req.body.paymentMethodName || 'Card Payment',
            description: description,
            referenceNo: paymentReference,
        })

        const savedPayment = await newPayment.save()

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: [
                {
                    price_data: {
                        currency: 'pkr',
                        product_data: {
                            name: description,
                        },
                        unit_amount: req.body.amount * 100,
                    },
                    quantity: 1,
                },
            ],
            metadata: {
                paymentId: savedPayment._id.toString(),
                userId: req.user.userId.toString(),
                referenceNo: paymentReference,
                upcomingPaymentId: upcomingPaymentId || '', // Include the upcoming payment ID in metadata
                description: description,
            },
            success_url: `${process.env.CLIENT_APP_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_APP_URL}/payment-cancel`,
        })

        res.json({ url: session.url, paymentId: savedPayment._id })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.get('/verify-payment', protect, async (req, res) => {
    try {
        const { session_id } = req.query

        if (!session_id) {
            return res.status(400).json({ message: 'Session ID is required' })
        }

        // Retrieve session information from Stripe
        const session = await stripe.checkout.sessions.retrieve(session_id)

        if (!session) {
            return res
                .status(404)
                .json({ message: 'Payment session not found' })
        }

        // Find the payment in your database using metadata
        let payment

        if (session.metadata && session.metadata.paymentId) {
            payment = await PaymentHistory.findById(session.metadata.paymentId)
        } else {
            // Fallback: try to find most recent payment by user
            payment = await PaymentHistory.findOne({
                user: req.user.userId,
            }).sort({ date: -1 })
        }

        if (!payment) {
            return res.status(404).json({ message: 'Payment record not found' })
        }

        // If payment is still pending, update it now
        let upcomingPayment = null
        if (payment.status === 'Pending' && session.payment_status === 'paid') {
            payment.status = 'Successful'
            payment.paymentMetadata = {
                stripeSessionId: session.id,
                paymentIntentId: session.payment_intent,
                paymentMethod: session.payment_method_types[0],
            }

            await payment.save()

            // Find and update the corresponding upcoming payment

            // First try to find by ID if available
            if (session.metadata.upcomingPaymentId) {
                upcomingPayment = await UpcomingPayment.findById(
                    session.metadata.upcomingPaymentId
                )
            }

            // If not found by ID, try to find by description
            if (!upcomingPayment && session.metadata.description) {
                upcomingPayment = await UpcomingPayment.findOne({
                    user: req.user.userId,
                    status: { $in: ['Upcoming', 'Overdue'] },
                    description: session.metadata.description,
                })
            }

            if (upcomingPayment) {
                upcomingPayment.status = 'Paid'
                upcomingPayment.paymentReference = payment._id
                await upcomingPayment.save()
            }
        }

        // Return payment details to frontend
        res.json({
            paymentId: payment._id,
            referenceId: payment.referenceNo,
            amount: payment.amount,
            status: payment.status,
            paymentMethod: payment.method,
            description: payment.description,
            createdAt: payment.date,
            receiptUrl: payment.receiptUrl,
            updatedUpcomingPayment: upcomingPayment ? true : false,
        })
    } catch (error) {
        console.error('Error verifying payment:', error)
        res.status(500).json({
            message: 'Error verifying payment',
            error: error.message,
        })
    }
})

/**
 * @route   GET /api/payment/methods
 * @desc    Get all payment methods for a user
 * @access  Private
 */
router.get('/methods', protect, async (req, res) => {
    try {
        const paymentMethods = await PaymentMethod.find({
            user: req.user.userId,
        })
        res.json(paymentMethods)
    } catch (error) {
        console.error('Error fetching payment methods:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   POST /api/payment/methods
 * @desc    Add a new payment method
 * @access  Private
 */
router.post('/methods', protect, async (req, res) => {
    try {
        const {
            type,
            isDefault,
            cardNumber,
            expiryDate,
            nameOnCard,
            accountNumber,
            accountHolderName,
            accountType,
            bankName,
        } = req.body

        // Validate required fields based on payment method type
        if (!type) {
            return res
                .status(400)
                .json({ message: 'Payment method type is required' })
        }

        // Format the name based on payment method type
        let name = ''
        if (type === 'credit' || type === 'debit') {
            if (!cardNumber || !expiryDate || !nameOnCard) {
                return res
                    .status(400)
                    .json({ message: 'Card details are incomplete' })
            }
            // Format card number to show only last 4 digits
            const lastFourDigits = cardNumber.replace(/\s/g, '').slice(-4)
            name = `${
                type === 'credit' ? 'Credit' : 'Debit'
            } Card ending in ${lastFourDigits}`
        } else if (type === 'bank') {
            if (
                !accountNumber ||
                !accountHolderName ||
                !accountType ||
                !bankName
            ) {
                return res
                    .status(400)
                    .json({ message: 'Bank account details are incomplete' })
            }
            // Format account number to show only last 4 digits
            const lastFourDigits = accountNumber.slice(-4)
            name = `${bankName} - XXXX${lastFourDigits}`
        } else {
            return res
                .status(400)
                .json({ message: 'Invalid payment method type' })
        }

        // Handle default payment method logic
        let shouldBeDefault = isDefault || false

        // If this is the first payment method or explicitly set as default
        if (shouldBeDefault) {
            // If this method should be default, unset any existing default methods
            await PaymentMethod.updateMany(
                { user: req.user.userId, isDefault: true },
                { $set: { isDefault: false } }
            )
        } else {
            // Check if there are any existing payment methods
            const existingMethods = await PaymentMethod.find({
                user: req.user.userId,
            })
            // Make default if it's the first method
            shouldBeDefault = existingMethods.length === 0
        }

        // Create the new payment method with appropriate fields
        const paymentMethodData = {
            user: req.user.userId,
            type,
            name,
            isDefault: shouldBeDefault,
        }

        // Add type-specific fields
        if (type === 'credit' || type === 'debit') {
            // Store expiry date but not the full card number for security
            paymentMethodData.expiryDate = expiryDate
            // You might want to store the tokenized version of card number in production
            // paymentMethodData.cardToken = await tokenizeCard(cardNumber)
        } else if (type === 'bank') {
            paymentMethodData.accountType = accountType
            paymentMethodData.accountNumber = accountNumber
            paymentMethodData.accountHolderName = accountHolderName
            paymentMethodData.bankName = bankName
            // You might want to store the tokenized version of account number in production
            // paymentMethodData.accountToken = await tokenizeAccount(accountNumber)
        }

        const newPaymentMethod = new PaymentMethod(paymentMethodData)
        const savedMethod = await newPaymentMethod.save()

        res.status(201).json(savedMethod)
    } catch (error) {
        console.error('Error adding payment method:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   DELETE /api/payment/methods/:id
 * @desc    Delete a payment method
 * @access  Private
 */
router.delete('/methods/:id', protect, async (req, res) => {
    try {
        const method = await PaymentMethod.findById(req.params.id)

        if (!method) {
            return res.status(404).json({ message: 'Payment method not found' })
        }

        // Check if method belongs to user
        if (method.user.toString() !== req.user.userId) {
            return res.status(401).json({ message: 'Not protectd' })
        }

        // If deleting the default method, make another one default if exists
        if (method.isDefault) {
            const anotherMethod = await PaymentMethod.findOne({
                user: req.user.userId,
                _id: { $ne: req.params.id },
            })

            if (anotherMethod) {
                anotherMethod.isDefault = true
                await anotherMethod.save()
            }
        }

        await method.deleteOne()
        res.json({ message: 'Payment method removed' })
    } catch (error) {
        console.error('Error deleting payment method:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   PUT /api/payment/methods/:id/default
 * @desc    Set a payment method as default
 * @access  Private
 */
router.put('/methods/:id/default', protect, async (req, res) => {
    try {
        // Find the method to set as default
        const method = await PaymentMethod.findById(req.params.id)

        if (!method) {
            return res.status(404).json({ message: 'Payment method not found' })
        }

        // Check if method belongs to user
        if (method.user.toString() !== req.user.userId) {
            return res.status(401).json({ message: 'Not protectd' })
        }

        // Remove default from all methods for this user
        await PaymentMethod.updateMany(
            { user: req.user.userId },
            { $set: { isDefault: false } }
        )

        // Set this one as default
        method.isDefault = true
        await method.save()

        res.json({ message: 'Default payment method updated', method })
    } catch (error) {
        console.error('Error setting default payment method:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   GET /api/payment/history
 * @desc    Get payment history for a user
 * @access  Private
 */
router.get('/history', protect, async (req, res) => {
    try {
        const paymentHistory = await PaymentHistory.find({
            user: req.user.userId,
        }).sort({ date: -1 }) // Sort by date descending (newest first)
        res.json(paymentHistory)
    } catch (error) {
        console.error('Error fetching payment history:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   GET /api/payment/upcoming
 * @desc    Get upcoming payments for a user
 * @access  Private
 */
router.get('/upcoming', protect, async (req, res) => {
    try {
        // Only return payments that are not paid
        const upcomingPayments = await UpcomingPayment.find({
            user: req.user.userId,
            status: { $in: ['Upcoming', 'Overdue'] },
        }).sort({ dueDate: 1 })

        res.json(upcomingPayments)
    } catch (error) {
        console.error('Error fetching upcoming payments:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   GET /api/payment/adminPayments
 * @desc    Get all upcoming and history payments for admin
 * @access  Private
 */
router.get('/adminPayments', protect, async (req, res) => {
    try {
        // Only admin can access this route
        if (req.user.role !== 'admin')
            return res.status(403).json({ message: 'Access denied' })
        // Only return payments that are not paid
        const upcomingPayments = await UpcomingPayment.find({}).sort({
            dueDate: 1,
        })

        const paymentHistory = await PaymentHistory.find({}).sort({ date: -1 }) // Sort by date descending (newest first)

        res.json({ upcomingPayments, paymentHistory })
    } catch (error) {
        console.error('Error fetching upcoming payments:', error)
        res.status(500).json({ message: 'Server error' })
    }
})

/**
 * @route   POST /api/payment/make
 * @desc    Process a payment
 * @access  Private
 */
router.post('/make', protect, async (req, res) => {
    try {
        const {
            amount,
            paymentMethodId,
            description,
            upcomingPaymentId,
            isScheduled,
            scheduledDate,
        } = req.body

        // Find the payment method
        const paymentMethod = await PaymentMethod.findById(paymentMethodId)
        if (!paymentMethod) {
            return res.status(404).json({ message: 'Payment method not found' })
        }

        // Create the payment record
        const newPayment = new PaymentHistory({
            user: req.user.userId,
            amount: parseFloat(amount),
            date: isScheduled ? new Date(scheduledDate) : new Date(),
            status: isScheduled ? 'Scheduled' : 'Successful',
            method: `${paymentMethod.type} - ${paymentMethod.name}`,
            description,
            referenceNo: `TXN${Math.floor(
                10000000 + Math.random() * 90000000
            )}`, // Random transaction number
        })

        const savedPayment = await newPayment.save()

        // If this payment is for an upcoming payment, mark it as paid
        if (upcomingPaymentId) {
            const upcomingPayment = await UpcomingPayment.findById(
                upcomingPaymentId
            )
            if (upcomingPayment) {
                upcomingPayment.status = 'Paid'
                upcomingPayment.paymentReference = savedPayment._id
                await upcomingPayment.save()
            }
        }

        // Generate a receipt URL (in a real app, this would create an actual receipt)
        savedPayment.receiptUrl = `/receipts/${savedPayment.referenceNo}`
        await savedPayment.save()

        res.status(201).json({
            payment: savedPayment,
            message: isScheduled
                ? 'Payment scheduled successfully'
                : 'Payment processed successfully',
        })
    } catch (error) {
        console.error('Error processing payment:', error)
        res.status(500).json({
            message: 'Payment processing failed. Please try again.',
        })
    }
})

/**
 * @route   POST /api/payment/schedule-payment
 * @desc    Schedule a payment for a future date
 * @access  Private
 */
router.post('/schedule-payment', protect, async (req, res) => {
    try {
        const {
            amount,
            paymentMethodId,
            description,
            scheduledDate,
            recurring,
            frequency,
        } = req.body

        // Validate required fields
        if (!amount || !paymentMethodId || !scheduledDate) {
            return res.status(400).json({
                message:
                    'Please provide amount, payment method and scheduled date',
            })
        }

        // Validate that scheduled date is in the future
        const scheduleDate = new Date(scheduledDate)
        if (scheduleDate <= new Date()) {
            return res
                .status(400)
                .json({ message: 'Scheduled date must be in the future' })
        }

        // Find the payment method
        const paymentMethod = await PaymentMethod.findById(paymentMethodId)
        if (
            !paymentMethod ||
            paymentMethod.user.toString() !== req.user.userId
        ) {
            return res
                .status(404)
                .json({ message: 'Valid payment method not found' })
        }

        // Create the scheduled payment record
        const scheduledPayment = new PaymentHistory({
            user: req.user.userId,
            amount: parseFloat(amount),
            date: scheduleDate,
            scheduledDate: scheduleDate,
            status: 'Scheduled',
            method: `${paymentMethod.type} - ${paymentMethod.name}`,
            description,
            referenceNo: `SCH${Math.floor(
                10000000 + Math.random() * 90000000
            )}`,
            isScheduled: true,
            recurring: recurring || false,
            frequency: frequency || null,
        })

        const savedScheduledPayment = await scheduledPayment.save()

        // For recurring payments, also create an upcoming payment entry
        if (recurring && frequency) {
            const upcomingPayment = new UpcomingPayment({
                user: req.user.userId,
                amount: parseFloat(amount),
                dueDate: scheduleDate,
                description: `${description} (Recurring ${frequency})`,
                status: 'Upcoming',
                paymentMethod: paymentMethodId,
                recurring: true,
                frequency: frequency,
                originalPayment: savedScheduledPayment._id,
            })

            await upcomingPayment.save()
        }

        res.status(201).json({
            payment: savedScheduledPayment,
            message: 'Payment scheduled successfully',
        })
    } catch (error) {
        console.error('Error scheduling payment:', error)
        res.status(500).json({
            message: 'Payment scheduling failed. Please try again.',
        })
    }
})

/**
 * @route   GET /api/payment/receipt/:id
 * @desc    Get a payment receipt
 * @access  Private
 */
router.get('/receipt/:id', protect, async (req, res) => {
    try {
        const payment = await PaymentHistory.findById(req.params.id)

        if (!payment) {
            return res.status(404).json({ message: 'Payment record not found' })
        }

        // Check if payment belongs to user OR user is admin
        if (
            payment.user.toString() !== req.user.userId &&
            req.user.role !== 'admin'
        ) {
            return res
                .status(403)
                .json({ message: 'Not authorized to access this receipt' })
        }

        // In a real app, this would generate and return a receipt PDF
        // For demo, we just return the payment data
        res.json({
            payment,
            receiptData: {
                institutionName: 'University Hostel Service',
                address: '123 University Drive, Campus Area',
                contactEmail: 'payments@university.edu',
                contactPhone: '+91 9876543210',
                dateGenerated: new Date().toISOString(),
            },
        })
    } catch (error) {
        console.error('Error generating receipt:', error)
        res.status(500).json({ message: 'Failed to generate receipt' })
    }
})

export default router
