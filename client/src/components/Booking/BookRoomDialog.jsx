import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Box,
    TextField,
    Button,
    Typography,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
} from '@mui/material'
import { DateRange as DateRangeIcon, FeedTwoTone } from '@mui/icons-material'
import { useBookings } from '../../context/BookingContext'
import axios from 'axios'

const BookRoomDialog = ({ room, open, onClose, showNotification }) => {
    const navigate = useNavigate()
    const { fetchBookings } = useBookings()
    const [checkInDate, setCheckInDate] = useState('')
    const [checkOutDate, setCheckOutDate] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    if (!room) return null

    const handleOnClose = () => {
        setError('')
        onClose()
    }

    const handleBooking = async () => {
        const token = localStorage.getItem('token')
        if (!token) {
            setError('Please log in first')
            return
        }

        if (!checkInDate || !checkOutDate) {
            setError('Please select both check-in and check-out dates.')
            return
        }

        if (new Date(checkInDate) >= new Date(checkOutDate)) {
            setError('Check-in date must be before check-out date.')
            return
        }

        setError('') // Clear error if valid
        setLoading(true)

        try {
            // Get all payment methods
            const methodsResponse = await axios.get(
                'http://localhost:5000/api/payments/methods',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            if (methodsResponse.status === 200) {
                if (methodsResponse.data.length !== 0) {
                    // Make a booking
                    const bookingResponse = await axios.post(
                        'http://localhost:5000/api/bookings',
                        { room: room._id, checkInDate, checkOutDate },
                        { headers: { Authorization: `Bearer ${token}` } }
                    )
                    if (bookingResponse.status === 201) {
                        const defaultMethodId = methodsResponse.data.find(
                            (pm) => pm.isDefault
                        )?._id

                        // Schedule a payment
                        const paymentResponse = await axios.post(
                            'http://localhost:5000/api/payments/schedule-payment',
                            {
                                amount: room.price,
                                paymentMethodId: defaultMethodId,
                                description: `Hostel Rent - ${new Date().toLocaleString(
                                    'default',
                                    { month: 'long' }
                                )}`,
                                scheduledDate: checkOutDate,
                                recurring: true,
                                frequency: 'semester',
                            },
                            { headers: { Authorization: `Bearer ${token}` } }
                        )

                        if (paymentResponse.status === 201) {
                            fetchBookings() // Reload bookings
                            showNotification(
                                'Booking & Payment successful! Redirecting...',
                                'success'
                            )
                            setTimeout(() => {
                                onClose()
                                navigate(`/payments`)
                            }, 2000) // 2-second delay before closing
                        }
                    }
                } else {
                    showNotification(
                        'Please add payment method in payment section first, then book a room',
                        'error'
                    )
                    return
                }
            }
        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                    'An error occurred while booking, please contact the admin...',
                'error'
            )
            console.error(error.response?.data)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DateRangeIcon color="primary" />
                    <Typography
                        variant="h5"
                        sx={{ fontSize: { xs: '1.2rem', sm: 'larger' } }}
                    >
                        Book {room.name}
                    </Typography>
                </Box>
            </DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ marginBottom: 2, mt: 1 }}>
                        {error}
                    </Alert>
                )}

                <Box sx={{ mt: 2 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            Type: {room.type}
                        </Typography>
                        <Typography variant="body2" color="primary">
                            Rs.{room.price} per semester
                        </Typography>
                    </Box>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 2,
                        mt: 3,
                    }}
                >
                    <TextField
                        fullWidth
                        label="Check-In Date"
                        type="date"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        slotProps={{
                            inputLabel: { shrink: true },
                        }}
                        sx={{
                            flex: 1,
                            fontSize: { xs: '10px' },
                        }}
                    />
                    <TextField
                        fullWidth
                        label="Check-Out Date"
                        type="date"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        slotProps={{
                            inputLabel: { shrink: true },
                        }}
                        sx={{ flex: 1 }}
                    />
                </Box>

                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        mt: 2,
                        fontStyle: 'italic',
                        textAlign: 'justify',
                        fontSize: { xs: '0.8rem', sm: 'small' },
                    }}
                >
                    Note: Booking is subject to availability confirmation.
                    Payment will be required to complete your reservation.
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button
                    onClick={handleOnClose}
                    variant="outlined"
                    sx={{
                        fontSize: { xs: 'x-small', sm: 'small', md: 'medium' },
                    }}
                    disabled={loading}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleBooking}
                    sx={{
                        fontSize: { xs: 'x-small', sm: 'small', md: 'medium' },
                    }}
                    disabled={loading}
                >
                    {loading ? (
                        <CircularProgress size={24} color="inherit" />
                    ) : (
                        'Confirm Booking'
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default BookRoomDialog
