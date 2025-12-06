import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material'
import axios from 'axios'

const DeleteRoomDialog = ({
    openDeleteDialog,
    handleCloseModals,
    rooms,
    setRooms,
    currentRoom,
    showNotification,
}) => {
    // Delete room
    const handleDeleteRoom = async () => {
        try {
            const response = await axios.delete(
                `http://localhost:5000/api/rooms/${currentRoom._id}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            // For demo, update the local state
            if (response.status === 200) {
                const filteredRooms = rooms.filter(
                    (room) => room._id !== currentRoom._id
                )
                setRooms(filteredRooms)
                handleCloseModals()
                showNotification('Room deleted successfully!', 'success')
            }
        } catch (error) {
            console.error('Error deleting room:', error)
            showNotification('Failed to delete room.', 'error')
        }
    }
    return (
        <Dialog open={openDeleteDialog} onClose={handleCloseModals}>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    Are you sure you want to delete Room {currentRoom?.name}?
                    This action cannot be undone.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleCloseModals} color="primary">
                    Cancel
                </Button>
                <Button
                    onClick={handleDeleteRoom}
                    color="error"
                    variant="contained"
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default DeleteRoomDialog
