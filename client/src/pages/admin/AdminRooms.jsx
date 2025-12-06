import { useState, useEffect } from 'react'
import { Box, Typography, Tooltip, Fab, Skeleton } from '@mui/material'
import Grid from '@mui/material/Grid2'
import { Add as AddIcon } from '@mui/icons-material'
import AdminLayout from '../../components/layouts/AdminLayout'
import CreateRoomDialog from '../../components/admin/Room/CreateRoomDialog'
import RoomCard from '../../components/admin/Room/RoomCard'
import EditRoomDialog from '../../components/admin/Room/EditRoomDialog'
import DeleteRoomDialog from '../../components/admin/Room/DeleteRoomDialog'
import Notification from '../../components/common/Notification'
import axios from 'axios'

const AdminRooms = () => {
    // State for rooms data
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)

    // State for room CRUD operations
    const [openCreateModal, setOpenCreateModal] = useState(false)
    const [openEditModal, setOpenEditModal] = useState(false)
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
    const [currentRoom, setCurrentRoom] = useState(null)

    // State for form data
    const [formData, setFormData] = useState({
        name: '',
        type: 'Single',
        price: '',
        capacity: '',
        status: 'Available',
        description: '',
        image: null,
    })

    // State for notifications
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

    // Fetch rooms data
    useEffect(() => {
        const fetchRooms = async () => {
            setLoading(true)
            try {
                const response = await axios.get(
                    'http://localhost:5000/api/rooms'
                )
                setRooms(response.data)
            } catch (error) {
                console.error('Error fetching rooms:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchRooms()
    }, [])

    if (loading) {
        return (
            <AdminLayout title="Manage Rooms">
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
            </AdminLayout>
        )
    }

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData({
            ...formData,
            [name]: value,
        })
    }

    // Open create room modal
    const handleOpenCreateModal = () => {
        setFormData({
            name: '',
            type: 'Single',
            price: '',
            capacity: '',
            status: 'Available',
            description: '',
            image: '',
        })
        setOpenCreateModal(true)
    }

    // Open edit room modal
    const handleOpenEditModal = (room) => {
        setCurrentRoom(room)
        setFormData({
            name: room.name,
            type: room.type,
            price: room.price,
            capacity: room.capacity,
            status: room.status,
            description: room.description,
            image: room.image,
        })
        setOpenEditModal(true)
    }

    // Open delete confirmation dialog
    const handleOpenDeleteDialog = (room) => {
        setCurrentRoom(room)
        setOpenDeleteDialog(true)
    }

    // Close all modals and dialogs
    const handleCloseModals = () => {
        setOpenCreateModal(false)
        setOpenEditModal(false)
        setOpenDeleteDialog(false)
        setCurrentRoom(null)
    }

    return (
        <AdminLayout title="Manage Rooms">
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
                        Room Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Create, view, edit, and delete hostel rooms
                    </Typography>
                </Box>

                {/* Create Room Button */}
                <Tooltip title="Add New Room" placement="left">
                    <Fab
                        color="primary"
                        aria-label="add"
                        onClick={handleOpenCreateModal}
                        sx={{ boxShadow: 3 }}
                    >
                        <AddIcon />
                    </Fab>
                </Tooltip>
            </Box>

            {/* Rooms Grid */}
            <Grid container spacing={3}>
                {rooms.map((room) => (
                    <Grid key={room._id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                        <RoomCard
                            room={room}
                            handleOpenEditModal={handleOpenEditModal}
                            handleOpenDeleteDialog={handleOpenDeleteDialog}
                        />
                    </Grid>
                ))}
            </Grid>

            {/* Create Room Modal */}
            <CreateRoomDialog
                openCreateModal={openCreateModal}
                handleCloseModals={handleCloseModals}
                formData={formData}
                handleInputChange={handleInputChange}
                showNotification={showNotification}
                rooms={rooms}
                setRooms={setRooms}
            />

            {/* Edit Room Modal */}
            <EditRoomDialog
                openEditModal={openEditModal}
                handleCloseModals={handleCloseModals}
                formData={formData}
                handleInputChange={handleInputChange}
                showNotification={showNotification}
                rooms={rooms}
                setRooms={setRooms}
                currentRoom={currentRoom}
            />

            {/* Delete Confirmation Dialog */}
            <DeleteRoomDialog
                openDeleteDialog={openDeleteDialog}
                handleCloseModals={handleCloseModals}
                currentRoom={currentRoom}
                setRooms={setRooms}
                showNotification={showNotification}
                rooms={rooms}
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

export default AdminRooms
