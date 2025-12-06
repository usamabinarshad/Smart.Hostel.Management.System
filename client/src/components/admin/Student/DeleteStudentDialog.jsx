import React from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material'
import axios from 'axios'

const DeleteStudentDialog = ({
    open,
    onClose,
    student,
    onDeleteStudent,
    showNotification,
}) => {
    const handleDelete = async () => {
        try {
            const response = await axios.delete(
                `http://localhost:5000/api/users/${student._id}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            if (response.status === 200) {
                showNotification(
                    'Student record deleted successfully',
                    'success'
                )
                onDeleteStudent(student._id)
            }
        } catch (error) {
            console.error('Error deleting student:', error)
            showNotification(
                error.response?.data?.message ||
                    'Failed to delete student record',
                'error'
            )
        }
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby="delete-student-dialog-title"
            aria-describedby="delete-student-dialog-description"
        >
            <DialogTitle id="delete-student-dialog-title">
                Delete Student
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="delete-student-dialog-description">
                    Are you sure to delete the student
                    <strong> {student.name}</strong>?
                </DialogContentText>
                <DialogContentText sx={{ mt: 2, color: 'error.main' }}>
                    This action cannot be undone. All associated bookings and
                    information will be permanently removed.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="secondary">
                    Cancel
                </Button>
                <Button
                    onClick={handleDelete}
                    color="error"
                    variant="contained"
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default DeleteStudentDialog
