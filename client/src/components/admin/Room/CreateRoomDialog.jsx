import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    InputAdornment,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { Upload as UploadIcon } from '@mui/icons-material'
import axios from 'axios'
const CreateRoomDialog = ({
    openCreateModal,
    handleCloseModals,
    formData,
    handleInputChange,
    showNotification,
    rooms,
    setRooms,
}) => {
    // Create new room
    const handleCreateRoom = async () => {
        if (
            !formData.name ||
            !formData.type ||
            !formData.price ||
            !formData.capacity ||
            !formData.description ||
            !formData.image
        ) {
            showNotification('All fields are required', 'error')
            return
        }
        const newRoomData = Object.entries({ ...formData }).reduce(
            (fd, [key, value]) => (fd.append(key, value), fd),
            new FormData()
        )
        try {
            const { data: newRoom } = await axios.post(
                'http://localhost:5000/api/rooms',
                newRoomData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            setRooms([...rooms, newRoom])
            handleCloseModals()

            // Show success notification
            showNotification('Room created successfully!', 'success')
        } catch (error) {
            console.error('Error creating room:', error)
            showNotification('Failed to create room.', 'error')
        }
    }
    return (
        <Dialog
            open={openCreateModal}
            onClose={handleCloseModals}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>Create New Room</DialogTitle>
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
                                    htmlInput: { min: 0 },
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
                                required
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
                                        formData.image instanceof File &&
                                        URL.createObjectURL(formData.image)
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
                                    {formData.image
                                        ? 'Change Room Image'
                                        : 'Upload Room Image (Required)'}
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
                    onClick={handleCreateRoom}
                    variant="contained"
                    color="primary"
                >
                    Create Room
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default CreateRoomDialog
