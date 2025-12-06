import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Container,
    Button,
    TextField,
    InputAdornment,
    FormControl,
    Select,
    MenuItem,
    Tabs,
    Tab,
    Pagination,
    Skeleton,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Search as SearchIcon,
    FilterList as FilterListIcon,
    People as PeopleIcon,
} from '@mui/icons-material'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import RoomDetailDialog from '../../components/Room/RoomDetailDialog'
import RoomCardGridView from '../../components/Room/RoomCardGridView'
import axios from 'axios'
import RoomCardListView from '../../components/Room/RoomCardListView'
import Notification from '../../components/common/Notification'

const Rooms = () => {
    const [loading, setLoading] = useState(true)
    const [rooms, setRooms] = useState([])
    const [filteredRooms, setFilteredRooms] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [roomType, setRoomType] = useState('all')
    const [priceRange, setPriceRange] = useState('all')
    const [viewMode, setViewMode] = useState(0) // 0 for grid, 1 for list
    const [selectedRoom, setSelectedRoom] = useState(null)
    const [openDialog, setOpenDialog] = useState(false)
    const [page, setPage] = useState(1)
    const [rowsPerPage] = useState(6)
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

    // Rooms API call
    useEffect(() => {
        setTimeout(() => {
            axios.get('http://localhost:5000/api/rooms').then((response) => {
                setRooms(response.data)
            })
            setLoading(false)
        }, 1000)
    }, [])

    // Filter rooms based on search term and filters
    useEffect(() => {
        let result = rooms

        // Filter by search term
        if (searchTerm) {
            result = result.filter(
                (room) =>
                    room.name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    room.type
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    room.description
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase())
            )
        }

        // Filter by room type
        if (roomType !== 'all') {
            result = result.filter((room) => room.type === roomType)
        }

        // Filter by price range - adjust these ranges for your semester pricing
        if (priceRange !== 'all') {
            switch (priceRange) {
                case 'low':
                    result = result.filter((room) => room.price < 15000)
                    break
                case 'medium':
                    result = result.filter(
                        (room) => room.price >= 15000 && room.price < 25000
                    )
                    break
                case 'high':
                    result = result.filter((room) => room.price >= 25000)
                    break
                default:
                    break
            }
        }

        setFilteredRooms(result)
        setPage(1) // Reset to first page when filters change
    }, [searchTerm, roomType, priceRange, rooms])

    const handleChangePage = (event, newPage) => {
        setPage(newPage)
    }

    const handleRoomClick = (room) => {
        setSelectedRoom(room)
        setOpenDialog(true)
    }

    const handleCloseDialog = () => {
        setOpenDialog(false)
    }

    // Calculate pagination
    const indexOfLastRoom = page * rowsPerPage
    const indexOfFirstRoom = indexOfLastRoom - rowsPerPage
    const currentRooms = filteredRooms.slice(indexOfFirstRoom, indexOfLastRoom)

    // Render loading skeletons
    if (loading) {
        return (
            <DashboardLayout title="Browse Rooms">
                <Box sx={{ mb: 3 }}>
                    <Skeleton variant="rectangular" height={60} />
                </Box>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4].map((item) => (
                        <Grid key={item} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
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
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout title="Browse Rooms">
            <Container maxWidth="xl">
                <Typography
                    variant="h4"
                    align="center"
                    gutterBottom
                    sx={{ fontWeight: 'bold', color: 'secondary.light' }}
                >
                    Available Rooms
                </Typography>

                {/* Search and Filter Section */}
                <Box
                    sx={{
                        mb: 3,
                        p: 2,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 2,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    }}
                >
                    <Grid
                        container
                        spacing={3}
                        alignItems="center"
                        justifyContent="center"
                    >
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <TextField
                                fullWidth
                                placeholder="Search rooms..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                slotProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                }}
                                size="small"
                            />
                        </Grid>
                        <Grid size={{ xs: 7, sm: 5.5, md: 2 }}>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={roomType}
                                    onChange={(e) =>
                                        setRoomType(e.target.value)
                                    }
                                    displayEmpty
                                    startAdornment={
                                        <PeopleIcon sx={{ mr: 1 }} />
                                    }
                                >
                                    <MenuItem value="all">All Types</MenuItem>
                                    <MenuItem value="Single">Single</MenuItem>
                                    <MenuItem value="Double">Double</MenuItem>
                                    <MenuItem value="Suite">Suite</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 10, sm: 9, md: 2 }}>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={priceRange}
                                    onChange={(e) =>
                                        setPriceRange(e.target.value)
                                    }
                                    displayEmpty
                                    startAdornment={
                                        <FilterListIcon sx={{ mr: 1 }} />
                                    }
                                >
                                    <MenuItem value="all">All Prices</MenuItem>
                                    <MenuItem value="low">
                                        Under Rs.15000
                                    </MenuItem>
                                    <MenuItem value="medium">
                                        Rs.15000 - Rs.25000
                                    </MenuItem>
                                    <MenuItem value="high">Rs.25000+</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid
                            size={{ xs: 12, sm: 6, md: 4 }}
                            sx={{ display: { xs: 'none', lg: 'block' } }}
                        >
                            <Tabs
                                value={viewMode}
                                onChange={(e, newValue) =>
                                    setViewMode(newValue)
                                }
                                sx={{ minHeight: 'auto' }}
                            >
                                <Tab
                                    label="Grid View"
                                    sx={{ minHeight: 'auto', py: 1 }}
                                />
                                <Tab
                                    label="List View"
                                    sx={{ minHeight: 'auto', py: 1 }}
                                />
                            </Tabs>
                        </Grid>
                    </Grid>
                </Box>

                {/* Results Count */}
                <Box
                    sx={{
                        mb: 2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Typography variant="body2" color="textSecondary">
                        Showing{' '}
                        {Math.min(filteredRooms.length, indexOfFirstRoom + 1)}-
                        {Math.min(indexOfLastRoom, filteredRooms.length)} of{' '}
                        {filteredRooms.length} rooms
                    </Typography>
                </Box>

                {/* Room Grid/List View */}
                {filteredRooms.length === 0 && loading === true ? (
                    <Box
                        sx={{
                            textAlign: 'center',
                            py: 8,
                            backgroundColor: '#f9f9f9',
                            borderRadius: 2,
                        }}
                    >
                        <Typography
                            variant="h6"
                            color="textSecondary"
                            gutterBottom
                        >
                            No rooms found matching your criteria
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            Try adjusting your filters or search terms
                        </Typography>
                        <Button
                            variant="outlined"
                            color="primary"
                            sx={{ mt: 2 }}
                            onClick={() => {
                                setSearchTerm('')
                                setRoomType('all')
                                setPriceRange('all')
                            }}
                        >
                            Clear Filters
                        </Button>
                    </Box>
                ) : viewMode === 0 ? (
                    // Grid View
                    <Grid container spacing={3.5}>
                        {currentRooms.map((room, index) => (
                            <RoomCardGridView
                                key={index}
                                room={room}
                                handleRoomClick={handleRoomClick}
                                showNotification={showNotification}
                            />
                        ))}
                    </Grid>
                ) : (
                    // List View
                    <Box>
                        {currentRooms.map((room, index) => (
                            <RoomCardListView
                                key={index}
                                room={room}
                                handleRoomClick={handleRoomClick}
                                showNotification={showNotification}
                            />
                        ))}
                    </Box>
                )}

                {/* Pagination */}
                {filteredRooms.length > 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            mt: 4,
                        }}
                    >
                        <Pagination
                            count={Math.ceil(
                                filteredRooms.length / rowsPerPage
                            )}
                            page={page}
                            onChange={handleChangePage}
                            color="primary"
                            siblingCount={1}
                        />
                    </Box>
                )}
            </Container>

            {/* Room Detail Dialog */}
            <RoomDetailDialog
                room={selectedRoom}
                open={openDialog}
                onClose={handleCloseDialog}
                showNotification={showNotification}
            />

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

export default Rooms
