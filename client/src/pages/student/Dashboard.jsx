import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../../context/AuthContext'
import {
    Box,
    Typography,
    Paper,
    Card,
    CardContent,
    CardActions,
    Button,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Avatar,
    Chip,
    CircularProgress,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Apartment as ApartmentIcon,
    CreditCard as CreditCardIcon,
    CalendarToday as CalendarIcon,
    Notifications as NotificationsIcon,
    ArrowForward as ArrowForwardIcon,
    Build as BuildIcon,
    HomeWork as HomeWorkIcon,
    SwapHoriz as SwapHorizIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import { useBookings } from '../../context/BookingContext'
import axios from 'axios'

// In a real app, these would come from your API
const mockStudentData = {
    name: 'Alex Johnson',
    room: '103',
    roomType: 'Double Sharing',
    paymentDue: '2025-03-15',
    bookingEnd: '2025-06-30',
}

const announcements = [
    {
        id: 1,
        title: 'Water Maintenance',
        content:
            'Water supply will be interrupted on Sunday from 10 AM to 2 PM',
        date: '2025-03-10',
    },
    {
        id: 2,
        title: 'New Laundry Hours',
        content: 'The laundry room will now be available 24/7',
        date: '2025-03-05',
    },
]

const recentActivity = [
    {
        id: 1,
        type: 'payment',
        description: 'Monthly rent payment',
        amount: '$500',
        date: '2025-03-01',
    },
    {
        id: 2,
        type: 'maintenance',
        description: 'Plumbing issue reported',
        status: 'In Progress',
        date: '2025-02-25',
    },
]

const Dashboard = () => {
    const { user } = useContext(AuthContext)
    const { bookings, loading } = useBookings()
    // const [studentData, setStudentData] = useState(mockStudentData)
    const [paymentHistory, setPaymentHistory] = useState([])
    const navigate = useNavigate()
    // get last booking from bookingdata if exists
    const lastBooking =
        bookings.length > 0 ? bookings[bookings.length - 1] : null

    const fetchPaymentHistory = async () => {
        // Fetch payment history
        const historyResponse = await axios.get(
            'http://localhost:5000/api/payments/upcoming',
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            }
        )

        if (historyResponse.status === 200) {
            setPaymentHistory(historyResponse.data)
        }
    }

    useEffect(() => {
        fetchPaymentHistory()
    }, [])

    const activePayment = paymentHistory.filter(
        (payment) => payment.status !== 'Successful'
    )[0]

    // Calculate days until payment due
    const calculateDaysUntilPayment = (dueDate) => {
        const due = new Date(dueDate)
        const today = new Date()
        const diffTime = due - today
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return Math.max(0, diffDays)
    }

    // Calculate days left in booking
    const calculateDaysLeftInBooking = (endDate) => {
        const end = new Date(endDate)
        const today = new Date()
        const diffTime = end - today
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return Math.max(0, diffDays)
    }

    const daysUntilPayment = calculateDaysUntilPayment(
        activePayment?.dueDate.split('T')[0]
    )
    const daysLeftInBooking = calculateDaysLeftInBooking(
        lastBooking?.checkOutDate.split('T')[0]
    )

    if (loading) {
        return (
            <DashboardLayout title="Student Dashboard">
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    height="50vh"
                >
                    <CircularProgress color="primary" />
                </Box>
            </DashboardLayout>
        )
    }
    return (
        <DashboardLayout title="Student Dashboard">
            {/* Welcome Banner */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    borderRadius: 2,
                    background:
                        'linear-gradient(90deg, #ff5023 0%, #ff8a65 100%)',
                    color: 'white',
                }}
            >
                <Grid container spacing={2} alignItems="center">
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Typography variant="h4" fontWeight="bold">
                            Welcome {user?.studentInfo ? 'Back, ' : ''}
                            {user?.name || 'Guest'}!
                        </Typography>
                        <Typography
                            variant="subtitle1"
                            sx={{ mt: 1, opacity: 0.9 }}
                        >
                            Here's the latest on your hostel stay
                        </Typography>
                    </Grid>
                    {lastBooking && lastBooking.status !== 'Cancelled' && (
                        <Grid
                            size={{ xs: 12, md: 4 }}
                            sx={{ textAlign: { xs: 'left', md: 'right' } }}
                        >
                            <Chip
                                icon={<ApartmentIcon />}
                                label={`Room: ${lastBooking?.room?.name} - ${lastBooking?.room?.type}`}
                                sx={{
                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    '& .MuiChip-icon': { color: 'white' },
                                }}
                            />
                        </Grid>
                    )}
                </Grid>
            </Paper>

            <Grid container spacing={3}>
                {/* Stats Overview */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Grid container spacing={3}>
                        {/* Payment Due */}
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Card
                                sx={{
                                    borderRadius: 2,
                                    height: '100%',
                                    borderLeft: '4px solid #ff5023',
                                }}
                            >
                                <CardContent>
                                    <Box
                                        display="flex"
                                        justifyContent="space-between"
                                    >
                                        <Box>
                                            <Typography
                                                color="textSecondary"
                                                gutterBottom
                                            >
                                                Next Payment Due
                                            </Typography>
                                            {!activePayment ? (
                                                <Typography
                                                    component="p"
                                                    sx={{
                                                        color: 'red',
                                                        fontWeight: '500',
                                                    }}
                                                >
                                                    No pending payment yet!
                                                </Typography>
                                            ) : (
                                                <>
                                                    <Typography
                                                        variant="h5"
                                                        component="div"
                                                    >
                                                        {new Date(
                                                            activePayment?.dueDate.split(
                                                                'T'
                                                            )[0]
                                                        ).toLocaleDateString()}
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        color={
                                                            daysUntilPayment < 7
                                                                ? 'error.main'
                                                                : 'textSecondary'
                                                        }
                                                    >
                                                        {daysUntilPayment} days
                                                        remaining
                                                    </Typography>
                                                </>
                                            )}
                                        </Box>
                                        <Avatar
                                            sx={{
                                                bgcolor:
                                                    'rgba(255, 80, 35, 0.1)',
                                            }}
                                        >
                                            <CreditCardIcon
                                                sx={{ color: '#ff5023' }}
                                            />
                                        </Avatar>
                                    </Box>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        color="primary"
                                        endIcon={<ArrowForwardIcon />}
                                        onClick={() => navigate('/payments')}
                                    >
                                        {activePayment
                                            ? 'Make Payment'
                                            : 'View Payments'}
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>

                        {/* Booking Status */}
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Card
                                sx={{
                                    borderRadius: 2,
                                    height: '100%',
                                    borderLeft: '4px solid #4caf50',
                                }}
                            >
                                <CardContent>
                                    <Box
                                        display="flex"
                                        justifyContent="space-between"
                                    >
                                        <Box>
                                            <Typography
                                                color="textSecondary"
                                                gutterBottom
                                            >
                                                Booking Status
                                            </Typography>
                                            {!lastBooking ? (
                                                <Typography
                                                    component="p"
                                                    sx={{
                                                        color: 'red',
                                                        fontWeight: '500',
                                                    }}
                                                >
                                                    No booking history yet!
                                                </Typography>
                                            ) : (
                                                <>
                                                    <Typography
                                                        variant="h5"
                                                        component="div"
                                                    >
                                                        Active
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        color="textSecondary"
                                                    >
                                                        {daysLeftInBooking} days
                                                        left in current period
                                                    </Typography>
                                                </>
                                            )}
                                        </Box>
                                        <Avatar
                                            sx={{
                                                bgcolor:
                                                    'rgba(76, 175, 80, 0.1)',
                                            }}
                                        >
                                            <CalendarIcon
                                                sx={{ color: '#4caf50' }}
                                            />
                                        </Avatar>
                                    </Box>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        color="primary"
                                        endIcon={<ArrowForwardIcon />}
                                        onClick={() => navigate('/bookings')}
                                    >
                                        View Details
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Quick Actions */}
                    <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
                        Quick Actions
                    </Typography>
                    <Grid container spacing={2}>
                        {[
                            {
                                title: 'Book a Room',
                                icon: <HomeWorkIcon sx={{ fontSize: 40 }} />,
                                color: '#3f51b5',
                                path: '/rooms',
                            },
                            {
                                title: 'Make Payment',
                                icon: <CreditCardIcon sx={{ fontSize: 40 }} />,
                                color: '#ff5023',
                                path: '/payments',
                            },
                            {
                                title: 'Request Room Change',
                                icon: <SwapHorizIcon sx={{ fontSize: 40 }} />,
                                color: '#9c27b0',
                                path: '/rooms',
                            },
                            {
                                title: 'Report Issue',
                                icon: <BuildIcon sx={{ fontSize: 40 }} />,
                                color: '#f44336',
                                path: '/support',
                            },
                        ].map((action, index) => (
                            <Grid size={{ xs: 6, sm: 3 }} key={index}>
                                <Card
                                    sx={{
                                        borderRadius: 2,
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s',
                                        '&:hover': {
                                            transform: 'translateY(-5px)',
                                            boxShadow: 4,
                                        },
                                    }}
                                    onClick={() => navigate(action.path)}
                                >
                                    <CardContent
                                        sx={{ textAlign: 'center', p: 2 }}
                                    >
                                        <Box
                                            sx={{ color: action.color, mb: 1 }}
                                        >
                                            {action.icon}
                                        </Box>
                                        <Typography
                                            variant="subtitle2"
                                            fontWeight="medium"
                                        >
                                            {action.title}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>

                {/* Sidebar - Announcements and Recent Activity */}
                <Grid size={{ xs: 12, md: 4 }}>
                    {/* Announcements */}
                    <Card sx={{ mb: 3, borderRadius: 2 }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" mb={2}>
                                <NotificationsIcon
                                    color="primary"
                                    sx={{ mr: 1 }}
                                />
                                <Typography variant="h6">
                                    Announcements
                                </Typography>
                            </Box>
                            <Divider />
                            <List>
                                {announcements.map((announcement) => (
                                    <ListItem
                                        key={announcement.id}
                                        alignItems="flex-start"
                                        sx={{ px: 0 }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Typography
                                                    variant="subtitle2"
                                                    fontWeight="medium"
                                                >
                                                    {announcement.title}
                                                </Typography>
                                            }
                                            secondary={
                                                <>
                                                    <Typography
                                                        variant="body2"
                                                        color="textSecondary"
                                                        component="span"
                                                    >
                                                        {announcement.content}
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        display="block"
                                                        color="textSecondary"
                                                        sx={{ mt: 0.5 }}
                                                    >
                                                        {new Date(
                                                            announcement.date
                                                        ).toLocaleDateString()}
                                                    </Typography>
                                                </>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                            <Divider sx={{ my: 1 }} />
                            <Box textAlign="center">
                                <Button color="primary" size="small">
                                    View All Announcements
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    <Card sx={{ borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="h6" mb={2}>
                                Recent Activity
                            </Typography>
                            <Divider />
                            <List>
                                {recentActivity.map((activity) => (
                                    <ListItem key={activity.id} sx={{ px: 0 }}>
                                        <ListItemIcon sx={{ minWidth: 40 }}>
                                            {activity.type === 'payment' ? (
                                                <CreditCardIcon color="primary" />
                                            ) : (
                                                <BuildIcon color="error" />
                                            )}
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={activity.description}
                                            secondary={
                                                <>
                                                    <Typography
                                                        component="span"
                                                        variant="body2"
                                                        color="textSecondary"
                                                    >
                                                        {activity.type ===
                                                        'payment'
                                                            ? activity.amount
                                                            : `Status: ${activity.status}`}
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        display="block"
                                                        color="textSecondary"
                                                    >
                                                        {new Date(
                                                            activity.date
                                                        ).toLocaleDateString()}
                                                    </Typography>
                                                </>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                            <Divider sx={{ my: 1 }} />
                            <Box textAlign="center">
                                <Button color="primary" size="small">
                                    View All Activity
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </DashboardLayout>
    )
}

export default Dashboard
