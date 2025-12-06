import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Fab,
    Tooltip,
    Skeleton,
} from '@mui/material'
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as VisibilityIcon,
} from '@mui/icons-material'
import AdminLayout from '../../components/layouts/AdminLayout'
import AddStudentDialog from '../../components/admin/Student/AddStudentDialog'
import EditStudentDialog from '../../components/admin/Student/EditStudentDialog'
import DeleteStudentDialog from '../../components/admin/Student/DeleteStudentDialog'
import ViewStudentDetailsDialog from '../../components/admin/Student/ViewStudentDetailsDialog'
import Notification from '../../components/common/Notification'
import axios from 'axios'

const AdminStudents = () => {
    const [students, setStudents] = useState([])
    const [openAddDialog, setOpenAddDialog] = useState(false)
    const [openEditDialog, setOpenEditDialog] = useState(false)
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
    const [openViewDialog, setOpenViewDialog] = useState(false)
    const [selectedStudent, setSelectedStudent] = useState(null)
    const [loading, setLoading] = useState(true)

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

    // Fetch students
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                // Replace with actual API call
                const response = await axios.get(
                    'http://localhost:5000/api/users',
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem(
                                'token'
                            )}`,
                        },
                    }
                )
                if (response.status === 200) {
                    setStudents(response.data)
                    setLoading(false)
                }
            } catch (error) {
                console.error('Error fetching students:', error)
                setLoading(false)
            }
        }

        fetchStudents()
    }, [])

    const handleOpenAddDialog = () => setOpenAddDialog(true)
    const handleCloseAddDialog = () => setOpenAddDialog(false)

    const handleOpenEditDialog = (student) => {
        setSelectedStudent(student)
        setOpenEditDialog(true)
    }

    const handleCloseEditDialog = () => {
        setSelectedStudent(null)
        setOpenEditDialog(false)
    }

    const handleOpenDeleteDialog = (student) => {
        setSelectedStudent(student)
        setOpenDeleteDialog(true)
    }

    const handleCloseDeleteDialog = () => {
        setSelectedStudent(null)
        setOpenDeleteDialog(false)
    }

    const handleOpenViewDialog = (student) => {
        setSelectedStudent(student)
        setOpenViewDialog(true)
    }

    const handleCloseViewDialog = () => {
        setSelectedStudent(null)
        setOpenViewDialog(false)
    }

    if (loading) {
        return (
            <AdminLayout title="Manage Students">
                <Box sx={{ mb: 3 }}>
                    <Skeleton variant="rectangular" height={60} />
                </Box>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>
                                    <Skeleton variant="text" width={200} />
                                </TableCell>
                                <TableCell>
                                    <Skeleton variant="text" width={200} />
                                </TableCell>
                                <TableCell>
                                    <Skeleton variant="text" width={200} />
                                </TableCell>
                                <TableCell align="right">
                                    <Skeleton variant="text" width={100} />
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {[...Array(3)].map((_, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        <Skeleton variant="text" width={40} />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton variant="text" width={120} />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton variant="text" width={50} />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton variant="text" width={100} />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Skeleton variant="text" width={100} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout title="Student Management">
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 3,
                }}
            >
                <Box>
                    <Typography
                        variant="h4"
                        gutterBottom
                        sx={{
                            fontWeight: 'bold',
                            color: 'secondary.light',
                        }}
                    >
                        Student Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Add, view, edit, and delete students details
                    </Typography>
                </Box>
                <Tooltip title="Add New Student" placement="left">
                    <Fab
                        color="primary"
                        aria-label="add"
                        onClick={handleOpenAddDialog}
                        sx={{ boxShadow: 3 }}
                    >
                        <AddIcon />
                    </Fab>
                </Tooltip>
            </Box>

            <TableContainer
                component={Paper}
                sx={{
                    width: '100%',
                    overflowX: 'auto',
                }}
            >
                <Table sx={{ minWidth: 650 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Student ID</TableCell>
                            <TableCell>Phone No</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {students.map((student) => (
                            <TableRow key={student._id}>
                                <TableCell>{student.name}</TableCell>
                                <TableCell>{student.email}</TableCell>
                                <TableCell>
                                    {student.studentInfo?.studentId}
                                </TableCell>
                                <TableCell>{student.phone}</TableCell>
                                <TableCell
                                    align="right"
                                    sx={{
                                        display: 'flex',
                                    }}
                                >
                                    <Tooltip title="View Details">
                                        <IconButton
                                            color="primary"
                                            onClick={() =>
                                                handleOpenViewDialog(student)
                                            }
                                        >
                                            <VisibilityIcon />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Edit">
                                        <IconButton
                                            color="secondary"
                                            onClick={() =>
                                                handleOpenEditDialog(student)
                                            }
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton
                                            color="error"
                                            onClick={() =>
                                                handleOpenDeleteDialog(student)
                                            }
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Dialogs */}
            <AddStudentDialog
                showNotification={showNotification}
                open={openAddDialog}
                onClose={handleCloseAddDialog}
                onAddStudent={(newStudent) => {
                    setStudents([...students, newStudent])
                    handleCloseAddDialog()
                }}
            />
            {selectedStudent && (
                <>
                    <EditStudentDialog
                        showNotification={showNotification}
                        open={openEditDialog}
                        onClose={handleCloseEditDialog}
                        student={selectedStudent}
                        onUpdateStudent={(updatedStudent) => {
                            setStudents(
                                students.map((s) =>
                                    s._id === updatedStudent._id
                                        ? updatedStudent
                                        : s
                                )
                            )
                            handleCloseEditDialog()
                        }}
                    />
                    <DeleteStudentDialog
                        showNotification={showNotification}
                        open={openDeleteDialog}
                        onClose={handleCloseDeleteDialog}
                        student={selectedStudent}
                        onDeleteStudent={(deletedStudentId) => {
                            setStudents(
                                students.filter(
                                    (s) => s._id !== deletedStudentId
                                )
                            )
                            handleCloseDeleteDialog()
                        }}
                    />
                    <ViewStudentDetailsDialog
                        open={openViewDialog}
                        onClose={handleCloseViewDialog}
                        student={selectedStudent}
                    />
                </>
            )}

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

export default AdminStudents
