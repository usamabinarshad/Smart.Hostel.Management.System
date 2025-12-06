import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    Chip,
    Divider,
    IconButton,
    Avatar,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    VerifiedUser as VerifiedUserIcon,
    Close as CloseIcon,
    InsertDriveFile as InsertDriveFileIcon,
} from '@mui/icons-material'
import axios from 'axios'

const ViewBookingDialog = ({
    formatDate,
    getStatusColor,
    openViewDialog,
    handleCloseDialogs,
    currentBooking,
    handleOpenUpdateDialog,
    showNotification,
    areDocumentsUploaded,
}) => {
    if (!currentBooking) return null

    const handleViewDocument = async (docName) => {
        try {
            const response = await axios.get(
                `http://localhost:5000/api/documents/${currentBooking.user._id}/${docName}`,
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

    return (
        <Dialog
            open={openViewDialog}
            onClose={handleCloseDialogs}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                >
                    <Typography variant="h6">
                        Booking Request Details
                    </Typography>
                    <IconButton onClick={handleCloseDialogs} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={3}>
                    {/* Status and Main Info Section */}
                    <Grid size={{ xs: 12 }} sx={{ mb: 2 }}>
                        <Box
                            display="flex"
                            justifyContent="space-between"
                            flexDirection={{ xs: 'column', sm: 'row' }}
                            alignItems="center"
                        >
                            <Box
                                display="flex"
                                alignItems="center"
                                flexDirection={{ xs: 'column', sm: 'row' }}
                                gap={2}
                            >
                                <Avatar
                                    sx={{
                                        bgcolor: 'primary.main',
                                        width: 56,
                                        height: 56,
                                    }}
                                >
                                    {currentBooking.user.name.charAt(0)}
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" fontWeight="bold">
                                        {currentBooking.user.name}
                                    </Typography>
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                        flexDirection={{
                                            xs: 'column',
                                            sm: 'row',
                                        }}
                                        gap={1}
                                        sx={{
                                            mb: 2,
                                        }}
                                    >
                                        <Chip
                                            label={`Student ID: ${currentBooking.user.studentInfo?.studentId}`}
                                            size="small"
                                            color="primary"
                                        />
                                        <Chip
                                            label={currentBooking.status}
                                            size="small"
                                            color={getStatusColor(
                                                currentBooking.status
                                            )}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                            {currentBooking.status === 'Pending' && (
                                <Box
                                    display="flex"
                                    alignItems="center"
                                    flexDirection={{ xs: 'column', sm: 'row' }}
                                    gap={1}
                                >
                                    <Button
                                        variant="contained"
                                        color="success"
                                        onClick={() => {
                                            handleCloseDialogs()
                                            handleOpenUpdateDialog({
                                                ...currentBooking,
                                                newStatus: 'Confirmed',
                                            })
                                        }}
                                        startIcon={<CheckCircleIcon />}
                                        sx={{ mr: 1 }}
                                        disabled={!areDocumentsUploaded}
                                    >
                                        Approve
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        onClick={() => {
                                            handleCloseDialogs()
                                            handleOpenUpdateDialog({
                                                ...currentBooking,
                                                newStatus: 'Cancelled',
                                            })
                                        }}
                                        startIcon={<CancelIcon />}
                                    >
                                        Reject
                                    </Button>
                                </Box>
                            )}
                            {currentBooking.status === 'Confirmed' && (
                                <Button
                                    variant="contained"
                                    color="error"
                                    onClick={() => {
                                        handleCloseDialogs()
                                        handleOpenUpdateDialog({
                                            ...currentBooking,
                                            newStatus: 'Cancelled',
                                        })
                                    }}
                                    startIcon={<CancelIcon />}
                                >
                                    Cancel Booking
                                </Button>
                            )}
                        </Box>
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Divider />
                    </Grid>

                    {/* Booking Details */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography
                            variant="h6"
                            gutterBottom
                            color="primary.main"
                        >
                            Booking Information
                        </Typography>

                        <Box>
                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                gutterBottom
                            >
                                Room Details:
                            </Typography>
                            <Typography variant="body1" component="p">
                                {currentBooking.room.name} (
                                {currentBooking.room.type})
                            </Typography>

                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                gutterBottom
                            >
                                Price:
                            </Typography>
                            <Typography variant="body1" component="p">
                                Rs. {currentBooking.room.price}/semester
                            </Typography>

                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                gutterBottom
                            >
                                Duration:
                            </Typography>
                            <Typography variant="body1" component="p">
                                From{' '}
                                <b>{formatDate(currentBooking.checkInDate)}</b>{' '}
                                to{' '}
                                <b>{formatDate(currentBooking.checkOutDate)}</b>
                            </Typography>

                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                gutterBottom
                            >
                                Status:
                            </Typography>
                            <Chip
                                label={currentBooking.status}
                                color={getStatusColor(currentBooking.status)}
                            />
                        </Box>
                    </Grid>

                    {/* Student Details */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography
                            variant="h6"
                            gutterBottom
                            color="primary.main"
                        >
                            Student Information
                        </Typography>

                        <Box>
                            <Box
                                display="flex"
                                alignItems="center"
                                sx={{ mb: 1 }}
                            >
                                <EmailIcon
                                    fontSize="small"
                                    sx={{ mr: 1, color: 'text.secondary' }}
                                />
                                <Typography variant="body1">
                                    {currentBooking.user.email}
                                </Typography>
                            </Box>

                            <Box
                                display="flex"
                                alignItems="center"
                                sx={{ mb: 1 }}
                            >
                                <PhoneIcon
                                    fontSize="small"
                                    sx={{ mr: 1, color: 'text.secondary' }}
                                />
                                <Typography variant="body1">
                                    {currentBooking.user.phone ||
                                        'Not provided'}
                                </Typography>
                            </Box>

                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                sx={{ mt: 2 }}
                            >
                                Emergency Contact:
                            </Typography>
                            {currentBooking.user.studentInfo
                                ?.emergencyContact ? (
                                <>
                                    <Typography variant="body2">
                                        <b>Name:</b>{' '}
                                        {
                                            currentBooking.user.studentInfo
                                                ?.emergencyContact.name
                                        }
                                    </Typography>
                                    <Typography variant="body2">
                                        <b>Relation:</b>{' '}
                                        {
                                            currentBooking.user.studentInfo
                                                ?.emergencyContact.relation
                                        }
                                    </Typography>
                                    <Typography variant="body2">
                                        <b>Phone:</b>{' '}
                                        {
                                            currentBooking.user.studentInfo
                                                ?.emergencyContact.phone
                                        }
                                    </Typography>
                                </>
                            ) : (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    No emergency contact information provided
                                </Typography>
                            )}
                        </Box>
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Divider sx={{ my: 3 }} />
                    </Grid>

                    {/* Documents Section */}
                    <Grid size={{ xs: 12 }}>
                        <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
                            <Typography
                                variant="h6"
                                gutterBottom
                                color="primary.main"
                            >
                                Required Documents Information
                            </Typography>
                        </Box>

                        <Grid container spacing={{ xs: 6, md: 2 }}>
                            {currentBooking.user.studentInfo?.documents &&
                            currentBooking.user.studentInfo?.documents.length >
                                0 ? (
                                currentBooking.user.studentInfo?.documents.map(
                                    (doc, index) => (
                                        <Grid
                                            key={index}
                                            size={{ xs: 12, sm: 4 }}
                                        >
                                            <Box
                                                sx={{
                                                    border: '1px solid',
                                                    borderColor: doc.uploaded
                                                        ? 'success.light'
                                                        : 'error.light',
                                                    borderRadius: 2,
                                                    p: 2,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    textAlign: 'center',
                                                    height: '100%',
                                                }}
                                            >
                                                <InsertDriveFileIcon
                                                    fontSize="large"
                                                    color={
                                                        doc.uploaded
                                                            ? 'success'
                                                            : 'error'
                                                    }
                                                    sx={{ mb: 1 }}
                                                />
                                                <Typography
                                                    variant="subtitle1"
                                                    gutterBottom
                                                >
                                                    {doc.name}
                                                </Typography>
                                                <Chip
                                                    label={
                                                        doc.uploaded
                                                            ? 'Uploaded'
                                                            : 'Missing'
                                                    }
                                                    color={
                                                        doc.uploaded
                                                            ? 'success'
                                                            : 'error'
                                                    }
                                                    size="small"
                                                    sx={{ mt: 1 }}
                                                />
                                                {doc.uploaded && doc.date && (
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{ mt: 1 }}
                                                    >
                                                        Uploaded on{' '}
                                                        {formatDate(doc.date)}
                                                    </Typography>
                                                )}

                                                {/* This would be where you'd show document preview or download button */}
                                                {doc.uploaded && (
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        sx={{ mt: 2 }}
                                                        // Replace with actual view document function
                                                        onClick={() =>
                                                            handleViewDocument(
                                                                doc.name
                                                            )
                                                        }
                                                    >
                                                        View Document
                                                    </Button>
                                                )}
                                            </Box>
                                        </Grid>
                                    )
                                )
                            ) : (
                                <Grid size={12}>
                                    <Box
                                        sx={{
                                            border: '1px solid',
                                            borderColor: 'error.light',
                                            borderRadius: 2,
                                            p: 3,
                                            textAlign: 'center',
                                        }}
                                    >
                                        <Typography
                                            variant="body1"
                                            color="error"
                                        >
                                            No documents have been submitted by
                                            the student
                                        </Typography>
                                    </Box>
                                </Grid>
                            )}
                        </Grid>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleCloseDialogs} color="primary">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ViewBookingDialog
