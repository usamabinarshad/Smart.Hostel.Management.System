import {
    Box,
    Typography,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
    Divider,
    LinearProgress,
    IconButton,
    Tooltip,
    CardMedia,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    CalendarMonth as CalendarIcon,
    AccessTime as TimeIcon,
    Receipt as ReceiptIcon,
    Download as DownloadIcon,
    LocalOffer as TagIcon,
    Edit as EditIcon,
    Cancel as CancelIcon,
} from '@mui/icons-material'
import { useBookings } from '../../context/BookingContext'
import axios from 'axios'

const CurrentBooking = ({
    booking,
    formatDate,
    handleDownloadReceipt,
    showNotification,
}) => {
    const { fetchBookings } = useBookings()
    // Calculate number of days till expiring booking from now
    const calculateDaysRemaining = (checkOutDate) => {
        const now = new Date()
        const end = new Date(checkOutDate)

        // Calculate difference in milliseconds
        const differenceInTime = end.getTime() - now.getTime()

        // Convert milliseconds to full days
        const differenceInDays = Math.ceil(
            differenceInTime / (1000 * 60 * 60 * 24)
        )

        return differenceInDays
    }

    // Calculate days remaining as percentage for progress bar
    const calculateProgress = (checkInDate, checkOutDate) => {
        const start = new Date(checkInDate).getTime()
        const end = new Date(checkOutDate).getTime()
        const now = new Date().getTime()

        const totalDuration = end - start
        const elapsed = now - start

        // Ensure we don't exceed 100%
        return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100))
    }

    // Handle booking extension request
    const handleExtendBooking = (bookingId) => {
        console.log(`Request extension for booking: ${bookingId}`)
    }

    // Handle booking cancellation request
    const handleCancelBooking = async (bookingId) => {
        try {
            await axios
                .put(
                    `http://localhost:5000/api/bookings/${bookingId}/cancel`,
                    {},
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem(
                                'token'
                            )}`,
                        },
                    }
                )
                .then((response) => {
                    if (response.status === 200) {
                        showNotification(
                            'Booking cancelled successfully',
                            'success'
                        )
                        fetchBookings()
                    }
                })
        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                    'An error occurred while cancel booking, please contact the admin...',
                'error'
            )
            console.error(error.response?.data)
        }
    }
    return (
        <Grid size={{ xs: 12 }} key={booking._id}>
            <Card
                sx={{
                    borderRadius: 2,
                    transition: 'transform 0.2s',
                    '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 4,
                    },
                }}
            >
                <Grid container>
                    <Grid size={{ xs: 12, md: 3 }}>
                        <CardMedia
                            component="img"
                            sx={{
                                height: {
                                    xs: 200,
                                    md: '100%',
                                },
                                objectFit: 'cover',
                            }}
                            image={`http://localhost:5000/images/${booking.room.image}`}
                            alt={booking.room.name}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 9 }}>
                        <CardContent>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    mb: 2,
                                }}
                            >
                                <Box>
                                    <Typography variant="h5" component="h2">
                                        {booking.room.name}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {booking.room.type}{' '}
                                    </Typography>
                                </Box>
                                <Chip
                                    label={booking.status}
                                    size="medium"
                                    sx={{
                                        backgroundColor:
                                            booking.status === 'Active'
                                                ? '#4caf50'
                                                : booking.status === 'Pending'
                                                ? '#ff9800'
                                                : booking.status === 'Cancelled'
                                                ? '#f44336'
                                                : '#2196f3',
                                        color: 'white',
                                        fontWeight: 'medium',
                                    }}
                                />
                            </Box>

                            <Grid container spacing={2} sx={{ mb: 2 }}>
                                <Grid
                                    size={{
                                        xs: 12,
                                        sm: 6,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            mb: 1,
                                        }}
                                    >
                                        <CalendarIcon
                                            sx={{
                                                mr: 1,
                                                color: '#ff5023',
                                            }}
                                        />
                                        <Typography variant="body2">
                                            <strong>Check-in:</strong>{' '}
                                            {formatDate(booking.checkInDate)}
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <CalendarIcon
                                            sx={{
                                                mr: 1,
                                                color: '#ff5023',
                                            }}
                                        />
                                        <Typography variant="body2">
                                            <strong>Check-out:</strong>{' '}
                                            {formatDate(booking.checkOutDate)}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid
                                    size={{
                                        xs: 12,
                                        sm: 6,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            mb: 1,
                                        }}
                                    >
                                        <ReceiptIcon
                                            sx={{
                                                mr: 1,
                                                color: '#ff5023',
                                            }}
                                        />
                                        <Typography variant="body2">
                                            <strong>Total:</strong> Rs.{' '}
                                            {booking.room.price.toLocaleString()}
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <TimeIcon
                                            sx={{
                                                mr: 1,
                                                color: '#ff5023',
                                            }}
                                        />
                                        <Typography variant="body2">
                                            <strong>Days Remaining:</strong>{' '}
                                            {calculateDaysRemaining(
                                                booking.checkOutDate
                                            )}{' '}
                                            days
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>

                            <Box sx={{ mb: 1 }}>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        mb: 0.5,
                                    }}
                                >
                                    Booking Progress (
                                    {Math.round(
                                        calculateProgress(
                                            booking.checkInDate,
                                            booking.checkOutDate
                                        )
                                    )}
                                    %)
                                </Typography>
                                <LinearProgress
                                    variant="determinate"
                                    value={calculateProgress(
                                        booking.checkInDate,
                                        booking.checkOutDate
                                    )}
                                    sx={{
                                        height: 10,
                                        borderRadius: 5,
                                        '& .MuiLinearProgress-bar': {
                                            backgroundColor: '#ff5023',
                                        },
                                    }}
                                />
                            </Box>
                        </CardContent>
                        <Divider />
                        <CardActions
                            sx={{
                                display: 'flex',
                                flexDirection: {
                                    xs: 'column',
                                    lg: 'row',
                                },
                                px: 2,
                                py: 1.5,
                                mb: 1,
                                justifyContent: 'space-between',
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                {/* <Tooltip title="Download Receipt">
                                    <IconButton
                                        size="small"
                                        onClick={() =>
                                            handleDownloadReceipt(booking._id)
                                        }
                                        sx={{
                                            mr: 1,
                                        }}
                                    >
                                        <DownloadIcon />
                                    </IconButton>
                                </Tooltip> */}
                                <Chip
                                    icon={<TagIcon />}
                                    label={`Booked on ${formatDate(
                                        booking.checkInDate
                                    )}`}
                                    size="small"
                                    variant="outlined"
                                />
                            </Box>
                            <Box
                                sx={{
                                    mt: {
                                        xs: 1,
                                        lg: 0,
                                    },
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <Button
                                    variant="outlined"
                                    startIcon={<CancelIcon />}
                                    color="error"
                                    sx={{
                                        borderRadius: 1.5,
                                        mr: 1,
                                        fontSize: {
                                            xs: 'x-small',
                                            sm: 'medium',
                                        },
                                    }}
                                    onClick={() =>
                                        handleCancelBooking(booking._id)
                                    }
                                    disabled={booking.status === 'Cancelled'}
                                >
                                    Cancel
                                </Button>
                                <Tooltip
                                    title={
                                        Math.round(
                                            calculateProgress(
                                                booking.checkInDate,
                                                booking.checkOutDate
                                            )
                                        ) < 90
                                            ? 'extendable only at 90% progress'
                                            : ''
                                    }
                                >
                                    <span>
                                        <Button
                                            variant="contained"
                                            startIcon={<EditIcon />}
                                            sx={{
                                                borderRadius: 1.5,
                                                backgroundColor: '#4527a0',
                                                fontSize: {
                                                    xs: 'x-small',
                                                    sm: 'medium',
                                                },
                                            }}
                                            onClick={() =>
                                                handleExtendBooking(booking._id)
                                            }
                                            disabled={
                                                Math.round(
                                                    calculateProgress(
                                                        booking.checkInDate,
                                                        booking.checkOutDate
                                                    )
                                                ) < 90
                                            }
                                        >
                                            Extend
                                        </Button>
                                    </span>
                                </Tooltip>
                            </Box>
                        </CardActions>
                    </Grid>
                </Grid>
            </Card>
        </Grid>
    )
}

export default CurrentBooking
