import { useState, useEffect } from 'react'
import { Box, Typography, Skeleton } from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    DoNotDisturb as DoNotDisturbIcon,
} from '@mui/icons-material'
import AdminLayout from '../../components/layouts/AdminLayout'
import BookingCard from '../../components/admin/Booking/BookingCard'
import ViewBookingDialog from '../../components/admin/Booking/ViewBookingDialog'
import UpdateBookingDialog from '../../components/admin/Booking/UpdateBookingDialog'
import Notification from '../../components/common/Notification'
import axios from 'axios'

const AdminBookings = () => {
    // State for bookings data
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)

    // State for booking operations
    const [openViewDialog, setOpenViewDialog] = useState(false)
    const [openUpdateStatusDialog, setOpenUpdateStatusDialog] = useState(false)
    const [currentBooking, setCurrentBooking] = useState(null)

    // State for notifications
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success',
    })

    // Fetch bookings data
    useEffect(() => {
        const fetchBookings = async () => {
            setLoading(true)
            try {
                const response = await axios.get(
                    'http://localhost:5000/api/bookings',
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem(
                                'token'
                            )}`,
                        },
                    }
                )
                setBookings(response.data)
            } catch (error) {
                console.error('Error fetching bookings:', error)
                showNotification('Failed to fetch bookings', 'error')
            } finally {
                setLoading(false)
            }
        }

        fetchBookings()
    }, [])

    // Show notification
    const showNotification = (message, severity) => {
        setNotification({
            open: true,
            message,
            severity,
        })
    }

    // Close notification
    const handleCloseNotification = () => {
        setNotification({ ...notification, open: false })
    }

    // Get status chip color
    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending':
                return 'warning'
            case 'Confirmed':
                return 'success'
            case 'Cancelled':
                return 'error'
            default:
                return 'default'
        }
    }

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status) {
            case 'Pending':
                return <DoNotDisturbIcon fontSize="small" />
            case 'Confirmed':
                return <CheckCircleIcon fontSize="small" />
            case 'Cancelled':
                return <CancelIcon fontSize="small" />
            default:
                return null
        }
    }

    // Format date function
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' }
        return new Date(dateString).toLocaleDateString(undefined, options)
    }

    // Check if all required documents are uploaded
    const areDocumentsUploaded = (booking) => {
        if (
            !booking.user.studentInfo ||
            !booking.user.studentInfo.documents.length > 0
        ) {
            return false
        }
        return booking.user.studentInfo.documents.every((doc) => doc.uploaded)
    }

    // Handle opening view booking details dialog
    const handleOpenViewDialog = (booking) => {
        setCurrentBooking(booking)
        setOpenViewDialog(true)
    }

    // Handle opening update booking status dialog
    const handleOpenUpdateDialog = (booking) => {
        setCurrentBooking(booking)
        setOpenUpdateStatusDialog(true)
    }

    // Close all dialogs
    const handleCloseDialogs = () => {
        setOpenViewDialog(false)
        setOpenUpdateStatusDialog(false)
        setCurrentBooking(null)
    }

    // Filter bookings by status
    const pendingBookings = bookings.filter(
        (booking) => booking.status === 'Pending'
    )
    const confirmedBookings = bookings.filter(
        (booking) => booking.status === 'Confirmed'
    )
    const cancelledBookings = bookings.filter(
        (booking) => booking.status === 'Cancelled'
    )

    if (loading) {
        return (
            <AdminLayout title="Manage Bookings">
                <Box sx={{ mb: 3 }}>
                    <Skeleton variant="rectangular" height={60} />
                </Box>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4].map((item) => (
                        <Grid key={item} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Skeleton variant="rectangular" height={220} />
                            <Skeleton
                                variant="text"
                                height={60}
                                sx={{ mt: 1 }}
                            />
                            <Skeleton variant="text" height={40} />
                            <Skeleton
                                variant="rectangular"
                                height={40}
                                sx={{ mt: 1 }}
                            />
                        </Grid>
                    ))}
                </Grid>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout title="Manage Bookings">
            <Box
                sx={{
                    mb: 4,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <Box>
                    <Typography
                        variant="h4"
                        gutterBottom
                        sx={{ fontWeight: 'bold', color: 'secondary.light' }}
                    >
                        Booking Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        View and manage student room booking requests
                    </Typography>
                </Box>
            </Box>

            {/* Pending Bookings Section */}
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h5"
                    sx={{
                        mb: 2,
                        fontWeight: 'medium',
                        color: 'warning.main',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    Pending Requests ({pendingBookings.length})
                </Typography>
                <Grid container spacing={3}>
                    {pendingBookings.length > 0 ? (
                        pendingBookings.map((booking) => (
                            <Grid
                                key={booking._id}
                                size={{ xs: 12, md: 6, lg: 4 }}
                            >
                                <BookingCard
                                    formatDate={formatDate}
                                    getStatusColor={getStatusColor}
                                    getStatusIcon={getStatusIcon}
                                    booking={booking}
                                    areDocumentsUploaded={areDocumentsUploaded(
                                        booking
                                    )}
                                    handleOpenViewDialog={handleOpenViewDialog}
                                    handleOpenUpdateDialog={
                                        handleOpenUpdateDialog
                                    }
                                />
                            </Grid>
                        ))
                    ) : (
                        <Grid size={12}>
                            <Typography
                                variant="body1"
                                color="text.secondary"
                                sx={{ p: 2 }}
                            >
                                No pending booking requests
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            </Box>

            {/* Confirmed Bookings Section */}
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h5"
                    sx={{
                        mb: 2,
                        fontWeight: 'medium',
                        color: 'success.main',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    Confirmed Bookings ({confirmedBookings.length})
                </Typography>
                <Grid container spacing={3}>
                    {confirmedBookings.length > 0 ? (
                        confirmedBookings.map((booking) => (
                            <Grid
                                key={booking._id}
                                size={{ xs: 12, sm: 6, md: 4 }}
                            >
                                <BookingCard
                                    formatDate={formatDate}
                                    getStatusColor={getStatusColor}
                                    getStatusIcon={getStatusIcon}
                                    booking={booking}
                                    areDocumentsUploaded={areDocumentsUploaded(
                                        booking
                                    )}
                                    handleOpenViewDialog={handleOpenViewDialog}
                                    handleOpenUpdateDialog={
                                        handleOpenUpdateDialog
                                    }
                                />
                            </Grid>
                        ))
                    ) : (
                        <Grid size={12}>
                            <Typography
                                variant="body1"
                                color="text.secondary"
                                sx={{ p: 2 }}
                            >
                                No confirmed bookings
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            </Box>

            {/* Cancelled Bookings Section */}
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h5"
                    sx={{
                        mb: 2,
                        fontWeight: 'medium',
                        color: 'error.main',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    Cancelled Bookings ({cancelledBookings.length})
                </Typography>
                <Grid container spacing={3}>
                    {cancelledBookings.length > 0 ? (
                        cancelledBookings.map((booking) => (
                            <Grid
                                key={booking._id}
                                size={{ xs: 12, md: 6, lg: 4 }}
                            >
                                <BookingCard
                                    formatDate={formatDate}
                                    getStatusColor={getStatusColor}
                                    getStatusIcon={getStatusIcon}
                                    booking={booking}
                                    areDocumentsUploaded={areDocumentsUploaded(
                                        booking
                                    )}
                                    handleOpenViewDialog={handleOpenViewDialog}
                                    handleOpenUpdateDialog={
                                        handleOpenUpdateDialog
                                    }
                                />
                            </Grid>
                        ))
                    ) : (
                        <Grid size={12}>
                            <Typography
                                variant="body1"
                                color="text.secondary"
                                sx={{ p: 2 }}
                            >
                                No cancelled bookings
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            </Box>

            {/* View Booking Dialog */}
            <ViewBookingDialog
                formatDate={formatDate}
                getStatusColor={getStatusColor}
                openViewDialog={openViewDialog}
                handleCloseDialogs={handleCloseDialogs}
                currentBooking={currentBooking}
                handleOpenUpdateDialog={handleOpenUpdateDialog}
                showNotification={showNotification}
                areDocumentsUploaded={areDocumentsUploaded}
            />

            {/* Update Booking Dialog */}
            <UpdateBookingDialog
                openUpdateStatusDialog={openUpdateStatusDialog}
                handleCloseDialogs={handleCloseDialogs}
                currentBooking={currentBooking}
                setBookings={setBookings}
                bookings={bookings}
                showNotification={showNotification}
            />

            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />
        </AdminLayout>
    )
}

export default AdminBookings
