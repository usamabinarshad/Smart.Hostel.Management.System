import React, { useState, useEffect } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Typography,
    Card,
    CardContent,
    Divider,
    Box,
    Chip,
    IconButton,
    Tooltip,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Close as CloseIcon,
    Room as RoomIcon,
    Person as PersonIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    School as SchoolIcon,
    Description as DocumentIcon,
    Visibility as VisibilityIcon,
} from '@mui/icons-material'

import axios from 'axios'

const ViewStudentDetailsDialog = ({ open, onClose, student }) => {
    const [studentBookings, setStudentBookings] = useState([])
    const [loading, setLoading] = useState({})

    useEffect(() => {
        const fetchStudentBookings = async () => {
            if (student) {
                try {
                    // Replace with actual API call
                    const response = await axios.get(
                        `http://localhost:5000/api/bookings`,
                        {
                            headers: {
                                Authorization: `Bearer ${localStorage.getItem(
                                    'token'
                                )}`,
                            },
                        }
                    )
                    if (response.status === 200) {
                        setStudentBookings(
                            response.data.filter(
                                (booking) => booking.user._id === student._id
                            )
                        )
                    }
                } catch (error) {
                    console.error('Error fetching student bookings:', error)
                }
            }
        }

        fetchStudentBookings()
    }, [student])

    const handleDownload = async (documentName) => {
        try {
            const response = await axios.get(
                `http://localhost:5000/api/documents/${student._id}/${documentName}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                    responseType: 'blob',
                }
            )

            // Create URL for blob and open in new tab
            const url = window.URL.createObjectURL(response.data)
            window.open(url, '_blank')

            // Clean up the URL object
            window.URL.revokeObjectURL(url)
        } catch (err) {
            console.error('Download error:', err)
            showNotification('Failed to download document', 'error')
        }
    }

    if (!student) return null

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                >
                    <Typography variant="h6" color="primary">
                        Student Profile
                    </Typography>
                    <Tooltip title="Close">
                        <IconButton onClick={onClose}>
                            <CloseIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={3}>
                    {/* Personal Information */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Card variant="outlined">
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    color="primary"
                                    gutterBottom
                                >
                                    <PersonIcon
                                        sx={{ verticalAlign: 'middle', mr: 1 }}
                                    />
                                    Personal Information
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="body1">
                                            <strong>Name:</strong>{' '}
                                            {student.name}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="body1">
                                            <EmailIcon
                                                sx={{
                                                    verticalAlign: 'middle',
                                                    mr: 1,
                                                }}
                                            />
                                            {student.email}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="body1">
                                            <PhoneIcon
                                                sx={{
                                                    verticalAlign: 'middle',
                                                    mr: 1,
                                                }}
                                            />
                                            {student.phone || 'Not Provided'}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="body1">
                                            <SchoolIcon
                                                sx={{
                                                    verticalAlign: 'middle',
                                                    mr: 1,
                                                }}
                                            />
                                            {student.studentInfo?.studentId}
                                        </Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="body1">
                                            <strong>Emergency Contact:</strong>{' '}
                                            {
                                                student.studentInfo
                                                    ?.emergencyContact.name
                                            }{' '}
                                            (
                                            {
                                                student.studentInfo
                                                    ?.emergencyContact.relation
                                            }
                                            ) -{' '}
                                            {
                                                student.studentInfo
                                                    ?.emergencyContact.phone
                                            }
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Documents Section */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Card variant="outlined">
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    color="primary"
                                    gutterBottom
                                >
                                    Documents Details
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                <Grid container spacing={2}>
                                    {[
                                        'Student ID Card',
                                        'Proof of Address',
                                        'University Enrollment Proof',
                                    ].map((docName, index) => {
                                        const userDoc =
                                            student.studentInfo?.documents.find(
                                                (d) => d.name === docName
                                            )
                                        const isLoading =
                                            loading[`download_${docName}`]

                                        return (
                                            <Grid key={index} size={{ xs: 12 }}>
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent:
                                                            'space-between',
                                                        mb: 1,
                                                    }}
                                                >
                                                    <Typography variant="body1">
                                                        {docName}
                                                    </Typography>
                                                    {userDoc?.uploaded ? (
                                                        <>
                                                            <Box
                                                                sx={{
                                                                    display:
                                                                        'flex',
                                                                    alignItems:
                                                                        'center',
                                                                }}
                                                            >
                                                                <Chip
                                                                    label="Uploaded"
                                                                    color="primary"
                                                                    icon={
                                                                        <DocumentIcon />
                                                                    }
                                                                    size="small"
                                                                    sx={{
                                                                        mr: 1,
                                                                    }}
                                                                />
                                                                <Tooltip title="Download document">
                                                                    <IconButton
                                                                        color="primary"
                                                                        onClick={() =>
                                                                            handleDownload(
                                                                                docName
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            isLoading
                                                                        }
                                                                        size="small"
                                                                    >
                                                                        <VisibilityIcon />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </Box>
                                                        </>
                                                    ) : (
                                                        <Chip
                                                            label="Not Uploaded"
                                                            color="error"
                                                            variant="outlined"
                                                            size="small"
                                                        />
                                                    )}
                                                </Box>
                                                {userDoc?.uploaded && (
                                                    <Typography
                                                        variant="body2"
                                                        color="textSecondary"
                                                    >
                                                        Uploaded on:{' '}
                                                        {new Date(userDoc.date)
                                                            .toISOString()
                                                            .split('T')[0]
                                                            .split('-')
                                                            .reverse()
                                                            .join('/')}
                                                    </Typography>
                                                )}
                                            </Grid>
                                        )
                                    })}
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Bookings */}
                    <Grid size={{ xs: 12 }}>
                        <Typography variant="h6" color="primary" gutterBottom>
                            <RoomIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Bookings History
                        </Typography>
                        <Grid container spacing={2}>
                            {studentBookings.length === 0 ? (
                                <Grid size={{ xs: 12 }}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        No bookings found
                                    </Typography>
                                </Grid>
                            ) : (
                                studentBookings.map((booking) => (
                                    <Grid
                                        size={{ xs: 12, sm: 6 }}
                                        key={booking._id}
                                    >
                                        <Card variant="outlined">
                                            <CardContent>
                                                <Box
                                                    display="flex"
                                                    justifyContent="space-between"
                                                >
                                                    <Typography variant="subtitle1">
                                                        Room {booking.room.name}
                                                    </Typography>
                                                    <Chip
                                                        label={booking.status}
                                                        color={
                                                            booking.status ===
                                                            'Approved'
                                                                ? 'success'
                                                                : booking.status ===
                                                                  'Pending'
                                                                ? 'warning'
                                                                : 'error'
                                                        }
                                                        size="small"
                                                    />
                                                </Box>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Check-in:{' '}
                                                    {new Date(
                                                        booking.checkInDate
                                                    ).toLocaleDateString()}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Check-out:{' '}
                                                    {new Date(
                                                        booking.checkOutDate
                                                    ).toLocaleDateString()}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))
                            )}
                        </Grid>
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    )
}

export default ViewStudentDetailsDialog
