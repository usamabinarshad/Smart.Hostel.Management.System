import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Box,
    Alert,
} from '@mui/material'
import { useState } from 'react'
import {
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
} from '@mui/icons-material'
import axios from 'axios'

const UpdateBookingDialog = ({
    openUpdateStatusDialog,
    handleCloseDialogs,
    currentBooking,
    setBookings,
    bookings,
    showNotification,
}) => {
    const [status, setStatus] = useState('')
    const [adminComment, setAdminComment] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')

    // Reset form state when dialog opens with a new booking
    useState(() => {
        if (openUpdateStatusDialog && currentBooking) {
            setStatus(currentBooking.status || '')
            setAdminComment(currentBooking.adminComment || '')
        }
    }, [openUpdateStatusDialog, currentBooking])

    const handleStatusChange = (event) => {
        setStatus(event.target.value)
        setError('')
    }

    const handleCommentChange = (event) => {
        setAdminComment(event.target.value)
    }

    const handleSubmit = async () => {
        if (!status) {
            setError('Please select a status')
            return
        }

        setIsSubmitting(true)
        setError('')

        try {
            const response = await axios.put(
                `http://localhost:5000/api/bookings/${currentBooking._id}`,
                {
                    status: currentBooking.newStatus,
                    adminComment,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            if (response.status === 200) {
                // Update bookings in state
                const updatedBookings = bookings.map((booking) =>
                    booking._id === currentBooking._id
                        ? {
                              ...booking,
                              status: currentBooking.newStatus,
                              adminComment,
                          }
                        : booking
                )

                setBookings(updatedBookings)

                showNotification(
                    `Booking ${
                        currentBooking.newStatus === 'Confirmed'
                            ? 'approved'
                            : 'rejected'
                    } successfully`,
                    'success'
                )

                setStatus('')
                setAdminComment('')
                setError('')
                handleCloseDialogs()
            }
        } catch (error) {
            setStatus('')
            setAdminComment('')
            setError('')
            console.error('Error updating booking status:', error)
            setError(
                error.response?.data?.message ||
                    'Failed to update booking status'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog
            open={openUpdateStatusDialog}
            onClose={handleCloseDialogs}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle sx={{ pb: 1 }}>Update Booking Status</DialogTitle>

            <DialogContent>
                <Box sx={{ mb: 3, mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Review the booking details and update its status
                    </Typography>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <FormControl fullWidth margin="normal">
                    <InputLabel id="booking-status-label">
                        Booking Status
                    </InputLabel>
                    <Select
                        labelId="booking-status-label"
                        id="booking-status"
                        value={status}
                        label="Booking Status"
                        onChange={handleStatusChange}
                    >
                        {(!currentBooking?.newStatus ||
                            currentBooking?.newStatus === 'Confirmed') && (
                            <MenuItem
                                value="approved"
                                sx={{ color: 'success.main' }}
                            >
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                    }}
                                >
                                    <CheckCircleIcon sx={{ mr: 1 }} />
                                    Approve Booking
                                </Box>
                            </MenuItem>
                        )}
                        {(!currentBooking?.newStatus ||
                            currentBooking?.newStatus === 'Cancelled') && (
                            <MenuItem
                                value="rejected"
                                sx={{ color: 'error.main' }}
                            >
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                    }}
                                >
                                    <CancelIcon sx={{ mr: 1 }} />
                                    Reject Booking
                                </Box>
                            </MenuItem>
                        )}
                    </Select>
                </FormControl>

                <TextField
                    fullWidth
                    label="Admin Comment"
                    multiline
                    rows={4}
                    margin="normal"
                    placeholder="Add a comment for the student (optional)"
                    value={adminComment}
                    onChange={handleCommentChange}
                    variant="outlined"
                />
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button onClick={handleCloseDialogs} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting || !status}
                    variant="contained"
                    color={
                        status === 'approved'
                            ? 'success'
                            : status === 'rejected'
                            ? 'error'
                            : 'primary'
                    }
                    startIcon={
                        status === 'approved' ? (
                            <CheckCircleIcon />
                        ) : status === 'rejected' ? (
                            <CancelIcon />
                        ) : null
                    }
                >
                    {isSubmitting
                        ? 'Processing...'
                        : status === 'approved'
                        ? 'Approve'
                        : status === 'rejected'
                        ? 'Reject'
                        : 'Update'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default UpdateBookingDialog
