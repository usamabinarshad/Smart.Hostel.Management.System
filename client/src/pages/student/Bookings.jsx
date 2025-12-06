import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Box,
    Typography,
    Button,
    LinearProgress,
    Tabs,
    Tab,
    Paper,
    Container,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    HomeWork as RoomIcon,
    History as HistoryIcon,
} from '@mui/icons-material'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import CurrentBooking from '../../components/Booking/CurrentBooking'
import BookingHistory from '../../components/Booking/BookingHistory'
import Notification from '../../components/common/Notification'
import { useBookings } from '../../context/BookingContext'

const mockPastBookings = [
    {
        _id: 'b002',
        checkInDate: '2024-07-15',
        checkOutDate: '2024-12-15',
        status: 'Completed',
        room: {
            name: 'Double Sharing Room',
            image: 'room_2.jpg',
            price: 35000,
            type: 'Double Occupancy',
        },
    },
    {
        _id: 'b003',
        checkInDate: '2024-01-10',
        checkOutDate: '2024-06-10',
        status: 'Completed',
        room: {
            name: 'Triple Sharing Room',
            image: 'room_3.jpg',
            price: 30000,
            type: 'Triple Occupancy',
        },
    },
]

const Bookings = () => {
    const navigate = useNavigate()
    const { bookings: currentBookings, loading } = useBookings()
    const [activeBookings, setActiveBookings] = useState([])
    const [pastBookings, setPastBookings] = useState([]) //TODO update to real data
    const [tabValue, setTabValue] = useState(0)
    // const [loading, setLoading] = useState(true)

    useEffect(() => {
        setActiveBookings(
            currentBookings.filter((booking) => booking.status !== 'Cancelled')
        )
        setPastBookings(
            currentBookings.filter((booking) => booking.status === 'Cancelled')
        )
    }, [currentBookings])

    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success',
    })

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

    // Handle tab change
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue)
    }

    // Format date function
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' }
        return new Date(dateString).toLocaleDateString(undefined, options)
    }

    // Handle download receipt
    const handleDownloadReceipt = (bookingId) => {
        console.log(`Download receipt for booking: ${bookingId}`)
    }

    const handleBookRoom = (e) => {
        e.preventDefault()
        navigate('/rooms')
    }

    return (
        <DashboardLayout title="Manage Bookings">
            <Container maxWidth="xl">
                <Box sx={{ px: 2 }}>
                    <Typography
                        variant="h4"
                        align="center"
                        gutterBottom
                        sx={{ fontWeight: 'bold', color: 'secondary.light' }}
                    >
                        My Bookings
                    </Typography>

                    <Paper sx={{ mb: 3 }}>
                        <Tabs
                            value={tabValue}
                            onChange={handleTabChange}
                            variant="fullWidth"
                            sx={{
                                borderBottom: 1,
                                borderColor: 'divider',
                                '& .MuiTab-root': { fontWeight: 'medium' },
                                '& .Mui-selected': { color: '#ff5023' },
                                '& .MuiTabs-indicator': {
                                    backgroundColor: '#ff5023',
                                },
                            }}
                        >
                            <Tab
                                label="Current Booking"
                                icon={<RoomIcon />}
                                iconPosition="start"
                            />
                            <Tab
                                label="Booking History"
                                icon={<HistoryIcon />}
                                iconPosition="start"
                            />
                        </Tabs>
                    </Paper>

                    {loading && <LinearProgress sx={{ mb: 3 }} />}

                    {!loading && tabValue === 0 && (
                        <>
                            {activeBookings.length === 0 ? (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        py: 8,
                                    }}
                                >
                                    <Typography
                                        variant="h6"
                                        sx={{ mb: 2, color: 'red' }}
                                    >
                                        You don't have any active bookings
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            borderRadius: 1,
                                            backgroundColor: 'primary.main',
                                        }}
                                        onClick={handleBookRoom}
                                    >
                                        Book a Room
                                    </Button>
                                </Box>
                            ) : (
                                <Grid container spacing={3}>
                                    {currentBookings.map((booking) => {
                                        return (
                                            booking.status !== 'Cancelled' && (
                                                <CurrentBooking
                                                    key={booking._id}
                                                    booking={booking}
                                                    formatDate={formatDate}
                                                    handleDownloadReceipt={
                                                        handleDownloadReceipt
                                                    }
                                                    showNotification={
                                                        showNotification
                                                    }
                                                />
                                            )
                                        )
                                    })}
                                </Grid>
                            )}
                        </>
                    )}

                    {!loading && tabValue === 1 && (
                        <>
                            {pastBookings.length === 0 ? (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        py: 8,
                                    }}
                                >
                                    <Typography
                                        variant="h6"
                                        sx={{ color: 'red' }}
                                    >
                                        You don't have any booking history yet!
                                    </Typography>
                                </Box>
                            ) : (
                                <Grid container spacing={3}>
                                    {pastBookings.map((booking) => (
                                        <BookingHistory
                                            key={booking._id}
                                            booking={booking}
                                            formatDate={formatDate}
                                            handleDownloadReceipt={
                                                handleDownloadReceipt
                                            }
                                        />
                                    ))}
                                </Grid>
                            )}
                        </>
                    )}
                </Box>
            </Container>

            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />
        </DashboardLayout>
    )
}

export default Bookings
