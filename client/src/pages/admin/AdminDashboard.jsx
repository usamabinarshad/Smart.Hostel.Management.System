import React, { useEffect, useState } from 'react'
import {
    Typography,
    Box,
    Card,
    CardContent,
    Avatar,
    Paper,
    Divider,
    Chip,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    HotelOutlined,
    MeetingRoomOutlined,
    BookmarkOutlined,
    PeopleAlt,
    PersonOutlined,
    VerifiedUserOutlined,
    PendingOutlined,
    CancelOutlined,
    ArrowUpward,
    ArrowDownward,
} from '@mui/icons-material'
import AdminLayout from '../../components/layouts/AdminLayout'
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'
import axios from 'axios'

const AdminDashboard = () => {
    // Stats based on your actual data models
    const [stats, setStats] = useState({
        totalRooms: 0,
        availableRooms: 0,
        bookedRooms: 0,
        totalStudents: 0,
        totalBookings: 0,
        pendingBookings: 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
        documentsVerified: 0,
        documentsNeeded: 0,
    })

    // Data for charts based on your models
    const [roomTypeData, setRoomTypeData] = useState([])
    const [bookingStatusData, setBookingStatusData] = useState([])
    const [monthlyBookingsData, setMonthlyBookingsData] = useState([])
    const [documentStatusData, setDocumentStatusData] = useState([])
    const [recentBookings, setRecentBookings] = useState([])

    // Get last 6 months data for monthly bookings trend
    const getLast6Months = () => {
        return Array.from({ length: 6 }, (_, i) => {
            const date = new Date(
                new Date().setMonth(new Date().getMonth() - (5 - i))
            )
            return {
                month: date.toLocaleString('default', { month: 'short' }),
                monthYear: `${date.getFullYear()}-${String(
                    date.getMonth() + 1
                ).padStart(2, '0')}`,
                bookings: 0,
            }
        })
    }

    // Fetch all rooms, bookings, students, and documents
    const fetchAllData = async () => {
        try {
            const roomsResponse = await axios.get(
                'http://localhost:5000/api/rooms',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            const bookingsResponse = await axios.get(
                'http://localhost:5000/api/bookings',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            const studentsResponse = await axios.get(
                'http://localhost:5000/api/users',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            // Update stats with fetched data
            setStats({
                totalRooms: roomsResponse.data.length,
                availableRooms: roomsResponse.data.filter(
                    (room) => room.status === 'Available'
                ).length,
                bookedRooms: roomsResponse.data.filter(
                    (room) => room.status === 'Booked'
                ).length,
                totalStudents: studentsResponse.data.length,
                totalBookings: bookingsResponse.data.length,
                pendingBookings: bookingsResponse.data.filter(
                    (booking) => booking.status === 'Pending'
                ).length,
                confirmedBookings: bookingsResponse.data.filter(
                    (booking) => booking.status === 'Confirmed'
                ).length,
                cancelledBookings: bookingsResponse.data.filter(
                    (booking) => booking.status === 'Cancelled'
                ).length,
                documentsVerified: bookingsResponse.data.filter(
                    (booking) => booking.status === 'Confirmed'
                ).length,
                documentsNeeded: bookingsResponse.data.filter(
                    (booking) => booking.status === 'Pending'
                ).length,
            })

            // Update room type distribution
            setRoomTypeData(
                roomsResponse.data.reduce((acc, room) => {
                    const existingType = acc.find(
                        (item) => item.name === room.type
                    )
                    if (existingType) {
                        existingType.value++
                    } else {
                        acc.push({ name: room.type, value: 1 })
                    }
                    return acc
                }, [])
            )

            // Update booking status distribution
            setBookingStatusData(
                bookingsResponse.data.reduce((acc, booking) => {
                    const existingStatus = acc.find(
                        (item) => item.name === booking.status
                    )
                    if (existingStatus) {
                        existingStatus.value++
                    } else {
                        acc.push({ name: booking.status, value: 1 })
                    }
                    return acc
                }, [])
            )

            // Update document verification status
            setDocumentStatusData(
                bookingsResponse.data.reduce((acc, booking) => {
                    if (booking.status === 'Confirmed') {
                        const existingVerified = acc.find(
                            (item) => item.name === 'Verified'
                        )
                        if (existingVerified) {
                            existingVerified.value++
                        } else {
                            acc.push({ name: 'Verified', value: 1 })
                        }
                    } else if (booking.status === 'Pending') {
                        const existingPending = acc.find(
                            (item) => item.name === 'Pending'
                        )
                        if (existingPending) {
                            existingPending.value++
                        } else {
                            acc.push({ name: 'Pending', value: 1 })
                        }
                    }
                    return acc
                }, [])
            )

            // Update monthly bookings trend
            setMonthlyBookingsData(
                bookingsResponse.data.reduce((acc, booking) => {
                    const bookingDate = booking.checkInDate.substring(0, 7) // Get YYYY-MM
                    const monthIndex = acc.findIndex(
                        (item) => item.monthYear === bookingDate
                    )
                    if (monthIndex !== -1) {
                        acc[monthIndex].bookings++
                    }
                    return acc
                }, getLast6Months())
            )

            // Update recent bookings
            setRecentBookings(
                bookingsResponse.data.slice(0, 5).map((booking) => ({
                    id: booking._id,
                    student: booking.user.name,
                    room: booking.room.name,
                    roomType: booking.room.type,
                    checkIn: booking.checkInDate,
                    status: booking.status,
                }))
            )
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        }
    }

    useEffect(() => {
        fetchAllData()

        // Fetch dashboard mock data
        const fetchDashboardData = async () => {
            try {
                // In a real implementation, replace with actual API calls
                // const statsResponse = await axios.get('/api/admin/dashboard/stats');
                // setStats(statsResponse.data);

                // Placeholder data based on your schemas
                setStats({
                    totalRooms: 120,
                    availableRooms: 45,
                    bookedRooms: 75,
                    totalStudents: 85,
                    totalBookings: 92,
                    pendingBookings: 12,
                    confirmedBookings: 72,
                    cancelledBookings: 8,
                    documentsVerified: 68,
                    documentsNeeded: 17,
                })

                // Room type distribution based on your Room model
                setRoomTypeData([
                    { name: 'Single', value: 50 },
                    { name: 'Double', value: 60 },
                    { name: 'Suite', value: 10 },
                ])

                // Booking status based on your Booking model
                setBookingStatusData([
                    { name: 'Pending', value: 12 },
                    { name: 'Confirmed', value: 72 },
                    { name: 'Cancelled', value: 8 },
                ])

                // Monthly bookings trend
                setMonthlyBookingsData([
                    { month: 'Jan', bookings: 12 },
                    { month: 'Feb', bookings: 15 },
                    { month: 'Mar', bookings: 18 },
                    { month: 'Apr', bookings: 14 },
                    { month: 'May', bookings: 21 },
                    { month: 'Jun', bookings: 12 },
                ])

                // Document verification status based on your User model
                setDocumentStatusData([
                    { name: 'Verified', value: 68 },
                    { name: 'Pending', value: 17 },
                ])

                // Recent bookings based on your Booking model
                setRecentBookings([
                    {
                        id: 'B001',
                        student: 'John Doe',
                        room: '101',
                        roomType: 'Single',
                        checkIn: '2025-03-15',
                        status: 'Confirmed',
                    },
                    {
                        id: 'B002',
                        student: 'Jane Smith',
                        room: '203',
                        roomType: 'Double',
                        checkIn: '2025-03-17',
                        status: 'Pending',
                    },
                    {
                        id: 'B003',
                        student: 'Mike Johnson',
                        room: '305',
                        roomType: 'Suite',
                        checkIn: '2025-03-18',
                        status: 'Confirmed',
                    },
                    {
                        id: 'B004',
                        student: 'Sara Williams',
                        room: '118',
                        roomType: 'Single',
                        checkIn: '2025-03-19',
                        status: 'Pending',
                    },
                    {
                        id: 'B005',
                        student: 'Alex Brown',
                        room: '224',
                        roomType: 'Double',
                        checkIn: '2025-03-20',
                        status: 'Confirmed',
                    },
                ])
            } catch (error) {
                console.error('Error fetching dashboard data:', error)
            }
        }

        // fetchDashboardData()
    }, [])

    // Enhanced dashboard card component
    const StatCard = ({ icon, title, value, color }) => (
        <Card
            sx={{
                height: '100%',
                boxShadow: 2,
                borderRadius: 2,
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: '40%',
                    height: '100%',
                    backgroundColor: `${color}05`,
                    zIndex: 0,
                }}
            />
            <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            {title}
                        </Typography>
                        <Typography
                            variant="h4"
                            component="div"
                            sx={{ fontWeight: 'bold', mt: 1 }}
                        >
                            {value}
                        </Typography>
                    </Box>
                    <Avatar
                        sx={{
                            backgroundColor: `${color}20`,
                            p: 1,
                            width: 56,
                            height: 56,
                        }}
                    >
                        {React.cloneElement(icon, {
                            sx: { fontSize: 28, color: color },
                        })}
                    </Avatar>
                </Box>
            </CardContent>
        </Card>
    )

    // Custom chart colors
    const COLORS = [
        '#0088FE',
        '#00C49F',
        '#FFBB28',
        '#FF8042',
        '#9C27B0',
        '#F44336',
    ]

    // Status chip component
    const StatusChip = ({ status }) => {
        let color = 'default'
        if (status === 'Confirmed') color = 'success'
        if (status === 'Pending') color = 'warning'
        if (status === 'Cancelled') color = 'error'

        return <Chip label={status} color={color} size="small" />
    }

    return (
        <AdminLayout title="Dashboard">
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h4"
                    gutterBottom
                    sx={{
                        fontWeight: 'bold',
                        color: 'secondary.light',
                    }}
                >
                    Admin Dashboard
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Welcome back! Here's an overview of your hostel's current
                    status.
                </Typography>
            </Box>

            {/* Room and Student Stats */}
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 4,
                    borderRadius: 2,
                    bgcolor: 'background.default',
                }}
            >
                <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ mb: 2, color: 'text.primary', fontWeight: 'medium' }}
                >
                    Accommodation Overview
                </Typography>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            icon={<HotelOutlined />}
                            title="Total Rooms"
                            value={stats.totalRooms}
                            color="#FF5023"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            icon={<MeetingRoomOutlined />}
                            title="Available Rooms"
                            value={stats.availableRooms}
                            color="#4CAF50"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            icon={<BookmarkOutlined />}
                            title="Booked Rooms"
                            value={stats.bookedRooms}
                            color="#2196F3"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            icon={<PeopleAlt />}
                            title="Total Students"
                            value={stats.totalStudents}
                            color="#9C27B0"
                        />
                    </Grid>
                </Grid>
            </Paper>

            {/* Charts Section */}
            <Grid container spacing={3}>
                {/* Room Type Distribution */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <Card
                        sx={{ height: '100%', boxShadow: 2, borderRadius: 2 }}
                    >
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Room Type Distribution
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                component="p"
                                mb={1}
                            >
                                Breakdown of room types in the hostel
                            </Typography>
                            <Box
                                sx={{
                                    height: 250,
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                            >
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={roomTypeData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                            label={({ name, percent }) =>
                                                `${name}: ${(
                                                    percent * 100
                                                ).toFixed(0)}%`
                                            }
                                        >
                                            {roomTypeData.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={
                                                            COLORS[
                                                                index %
                                                                    COLORS.length
                                                            ]
                                                        }
                                                    />
                                                )
                                            )}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Booking Status */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <Card
                        sx={{ height: '100%', boxShadow: 2, borderRadius: 2 }}
                    >
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Booking Status
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                component="p"
                                mb={1}
                            >
                                Current status of all bookings
                            </Typography>
                            <Box
                                sx={{
                                    height: 250,
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                            >
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={bookingStatusData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                            label={({ name, percent }) =>
                                                `${name}: ${(
                                                    percent * 100
                                                ).toFixed(0)}%`
                                            }
                                        >
                                            {bookingStatusData.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={
                                                            COLORS[
                                                                index %
                                                                    COLORS.length
                                                            ]
                                                        }
                                                    />
                                                )
                                            )}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Document Verification */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <Card
                        sx={{ height: '100%', boxShadow: 2, borderRadius: 2 }}
                    >
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Document Verification
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                component="p"
                                mb={1}
                            >
                                Student document verification status
                            </Typography>
                            <Box
                                sx={{
                                    height: 250,
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                            >
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={documentStatusData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={70}
                                            fill="#8884d8"
                                            dataKey="value"
                                            label={({ name, percent }) =>
                                                `${name}: ${(
                                                    percent * 100
                                                ).toFixed(0)}%`
                                            }
                                        >
                                            {documentStatusData.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={
                                                            entry.name ===
                                                            'Verified'
                                                                ? '#4CAF50'
                                                                : '#FFC107'
                                                        }
                                                    />
                                                )
                                            )}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Monthly Bookings Trend */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Card
                        sx={{ height: '100%', boxShadow: 2, borderRadius: 2 }}
                    >
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Monthly Booking Trends
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                component="p"
                                mb={10}
                            >
                                Number of new bookings per month
                            </Typography>
                            <Box sx={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart
                                        data={monthlyBookingsData}
                                        margin={{
                                            top: 5,
                                            right: 30,
                                            left: 0,
                                            bottom: 5,
                                        }}
                                    >
                                        <XAxis dataKey="month" />
                                        <YAxis
                                            tickFormatter={(value) =>
                                                Math.round(value)
                                            }
                                            domain={[0, 'dataMax']}
                                            allowDecimals={false}
                                        />
                                        <Tooltip />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="bookings"
                                            stroke="#2196F3"
                                            strokeWidth={3}
                                            activeDot={{ r: 8 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Booking Stats Cards */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: 'background.default',
                            height: '100%',
                        }}
                    >
                        <Typography
                            variant="h6"
                            gutterBottom
                            sx={{
                                mb: 2,
                                color: 'text.primary',
                                fontWeight: 'medium',
                            }}
                        >
                            Booking Statistics
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12 }}>
                                <StatCard
                                    icon={<BookmarkOutlined />}
                                    title="Total Bookings"
                                    value={stats.totalBookings}
                                    color="#2196F3"
                                />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <StatCard
                                    icon={<PendingOutlined />}
                                    title="Pending Bookings"
                                    value={stats.pendingBookings}
                                    color="#FFC107"
                                />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <StatCard
                                    icon={<VerifiedUserOutlined />}
                                    title="Confirmed Bookings"
                                    value={stats.confirmedBookings}
                                    color="#4CAF50"
                                />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <StatCard
                                    icon={<CancelOutlined />}
                                    title="Cancelled Bookings"
                                    value={stats.cancelledBookings}
                                    color="#F44336"
                                />
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Recent Bookings Table */}
                <Grid size={{ xs: 12 }}>
                    <Card sx={{ boxShadow: 2, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Recent Bookings
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                component="p"
                                mb={1}
                            >
                                Latest room booking requests
                            </Typography>
                            <Box sx={{ overflow: 'auto' }}>
                                <table
                                    style={{
                                        width: '100%',
                                        borderCollapse: 'collapse',
                                    }}
                                >
                                    <thead>
                                        <tr>
                                            <th
                                                style={{
                                                    padding: '12px 16px',
                                                    textAlign: 'left',
                                                    borderBottom:
                                                        '1px solid #e0e0e0',
                                                }}
                                            >
                                                ID
                                            </th>
                                            <th
                                                style={{
                                                    padding: '12px 16px',
                                                    textAlign: 'left',
                                                    borderBottom:
                                                        '1px solid #e0e0e0',
                                                }}
                                            >
                                                Student
                                            </th>
                                            <th
                                                style={{
                                                    padding: '12px 16px',
                                                    textAlign: 'left',
                                                    borderBottom:
                                                        '1px solid #e0e0e0',
                                                }}
                                            >
                                                Room
                                            </th>
                                            <th
                                                style={{
                                                    padding: '12px 16px',
                                                    textAlign: 'left',
                                                    borderBottom:
                                                        '1px solid #e0e0e0',
                                                }}
                                            >
                                                Check-In Date
                                            </th>
                                            <th
                                                style={{
                                                    padding: '12px 16px',
                                                    textAlign: 'center',
                                                    borderBottom:
                                                        '1px solid #e0e0e0',
                                                }}
                                            >
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentBookings.map((booking) => (
                                            <tr key={booking.id}>
                                                <td
                                                    style={{
                                                        padding: '12px 16px',
                                                        borderBottom:
                                                            '1px solid #f0f0f0',
                                                    }}
                                                >
                                                    {`${booking.id.slice(
                                                        0,
                                                        3
                                                    )}...${booking.id.slice(
                                                        -3
                                                    )}`}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: '12px 16px',
                                                        borderBottom:
                                                            '1px solid #f0f0f0',
                                                    }}
                                                >
                                                    {booking.student}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: '12px 16px',
                                                        borderBottom:
                                                            '1px solid #f0f0f0',
                                                    }}
                                                >
                                                    {booking.room} (
                                                    {booking.roomType})
                                                </td>
                                                <td
                                                    style={{
                                                        padding: '12px 16px',
                                                        borderBottom:
                                                            '1px solid #f0f0f0',
                                                    }}
                                                >
                                                    {new Date(
                                                        booking.checkIn
                                                    ).toLocaleDateString(
                                                        'en-GB'
                                                    )}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: '12px 16px',
                                                        borderBottom:
                                                            '1px solid #f0f0f0',
                                                        textAlign: 'center',
                                                    }}
                                                >
                                                    <StatusChip
                                                        status={booking.status}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </AdminLayout>
    )
}

export default AdminDashboard
