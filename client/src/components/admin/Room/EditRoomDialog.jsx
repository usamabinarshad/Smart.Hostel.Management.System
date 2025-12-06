import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Box,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    InputAdornment,
} from '@mui/material'
import { Upload as UploadIcon } from '@mui/icons-material'
import axios from 'axios'

const EditRoomDialog = ({
    openEditModal,
    handleCloseModals,
    formData,
    handleInputChange,
    showNotification,
    rooms,
    setRooms,
    currentRoom,
}) => {
    // Update existing room
    const handleUpdateRoom = async () => {
        try {
            const updatedRoomData = Object.entries({ ...formData }).reduce(
                (fd, [key, value]) => (fd.append(key, value), fd),
                new FormData()
            )

            const { data: updatedRoom } = await axios.put(
                `http://localhost:5000/api/rooms/${currentRoom._id}`,
                updatedRoomData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            // Update local state with server response
            const updatedRooms = rooms.map((room) =>
                room._id === currentRoom._id ? updatedRoom : room
            )

            setRooms(updatedRooms)
            handleCloseModals()

            // Show success notification
            showNotification('Room updated successfully!', 'success')
        } catch (error) {
            console.error('Error updating room:', error)
            setNotification({
                open: true,
                message: 'Failed to update room.',
                severity: 'error',
            })
        }
    }
    return (
        <Dialog
            open={openEditModal}
            onClose={handleCloseModals}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>Edit Room</DialogTitle>
            <DialogContent>
                <Box component="form" noValidate sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="name"
                                label="Room Name"
                                fullWidth
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <FormControl fullWidth required>
                                <InputLabel>Room Type</InputLabel>
                                <Select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    label="Room Type"
                                >
                                    <MenuItem value="Single">Single</MenuItem>
                                    <MenuItem value="Double">Double</MenuItem>
                                    <MenuItem value="Suite">Suite</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="price"
                                label="Price Per Semester"
                                type="number"
                                fullWidth
                                value={formData.price}
                                onChange={handleInputChange}
                                slotProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            $
                                        </InputAdornment>
                                    ),
                                }}
                                required
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="capacity"
                                label="Capacity"
                                type="number"
                                fullWidth
                                value={formData.capacity}
                                onChange={handleInputChange}
                                required
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <FormControl fullWidth required>
                                <InputLabel>Status</InputLabel>
                                <Select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                    label="Status"
                                >
                                    <MenuItem value="Available">
                                        Available
                                    </MenuItem>
                                    <MenuItem value="Booked">Booked</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                name="description"
                                label="Description"
                                fullWidth
                                multiline
                                rows={3}
                                value={formData.description}
                                onChange={handleInputChange}
                            />
                        </Grid>
                        <Grid
                            size={{ xs: 12 }}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: 2,
                            }}
                        >
                            {formData.image && (
                                <img
                                    width={200}
                                    height={200}
                                    src={
                                        formData.image instanceof File
                                            ? URL.createObjectURL(
                                                  formData.image
                                              )
                                            : `http://localhost:5000/images/${formData.image}`
                                    }
                                    alt="Room"
                                />
                            )}
                            <input
                                accept=".jpeg,.jpg,.png"
                                style={{ display: 'none' }}
                                id="upload-room-image"
                                type="file"
                                required
                                onChange={(e) => {
                                    const file = e.target.files[0]
                                    if (file) {
                                        handleInputChange({
                                            target: {
                                                name: 'image',
                                                value: file,
                                            },
                                        })
                                    }
                                }}
                            />
                            <label htmlFor="upload-room-image">
                                <Button
                                    variant="outlined"
                                    component="span"
                                    fullWidth
                                    startIcon={<UploadIcon />}
                                    color={formData.image ? 'primary' : 'error'}
                                >
                                    Change Room Image
                                </Button>
                            </label>
                        </Grid>
                    </Grid>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleCloseModals} color="inherit">
                    Cancel
                </Button>
                <Button
                    onClick={handleUpdateRoom}
                    variant="contained"
                    color="primary"
                >
                    Update Room
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default EditRoomDialog
