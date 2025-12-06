import {
    Card,
    CardContent,
    CardActions,
    Typography,
    Chip,
    Box,
    IconButton,
    Tooltip,
    Avatar,
} from '@mui/material'
import {
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Visibility as VisibilityIcon,
    Event as EventIcon,
    EventAvailable as EventAvailableIcon,
    Person as PersonIcon,
    Home as HomeIcon,
    VerifiedUser as VerifiedUserIcon,
} from '@mui/icons-material'

const BookingCard = ({
    getStatusColor,
    getStatusIcon,
    formatDate,
    booking,
    handleOpenViewDialog,
    handleOpenUpdateDialog,
    areDocumentsUploaded,
}) => {
    return (
        <Card
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 2,
                borderRadius: 2,
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: 4,
                },
                border:
                    booking.status === 'Pending' && areDocumentsUploaded
                        ? '1px solid #4caf50'
                        : 'none',
            }}
        >
            <CardContent sx={{ flexGrow: 1 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                            sx={{
                                bgcolor: 'primary.main',
                                width: 40,
                                height: 40,
                                mr: 1,
                            }}
                        >
                            {booking.user.name.charAt(0)}
                        </Avatar>
                        <Typography
                            variant="h6"
                            component="h2"
                            sx={{ fontWeight: 'medium' }}
                        >
                            {booking.user.name}
                        </Typography>
                    </Box>
                    <Chip
                        label={booking.status}
                        color={getStatusColor(booking.status)}
                        size="small"
                        icon={getStatusIcon(booking.status)}
                    />
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <HomeIcon
                        fontSize="small"
                        sx={{ mr: 1, color: 'text.secondary' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        Room: {booking.room.name} ({booking.room.type})
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <EventIcon
                        fontSize="small"
                        sx={{ mr: 1, color: 'text.secondary' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        Check In: {formatDate(booking.checkInDate)}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <EventAvailableIcon
                        fontSize="small"
                        sx={{ mr: 1, color: 'text.secondary' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        Check Out: {formatDate(booking.checkOutDate)}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <PersonIcon
                        fontSize="small"
                        sx={{ mr: 1, color: 'text.secondary' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        Student ID:{' '}
                        {booking.user.studentInfo?.studentId || 'N/A'}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    <VerifiedUserIcon
                        fontSize="small"
                        sx={{
                            mr: 1,
                            color: areDocumentsUploaded
                                ? 'success.main'
                                : 'error.main',
                        }}
                    />
                    <Typography
                        variant="body2"
                        color={
                            areDocumentsUploaded ? 'success.main' : 'error.main'
                        }
                        fontWeight="medium"
                    >
                        {areDocumentsUploaded
                            ? 'All documents submitted'
                            : 'Missing documents'}
                    </Typography>
                </Box>
            </CardContent>

            <CardActions sx={{ justifyContent: 'space-between', p: 2, pt: 0 }}>
                <Tooltip title="View Details">
                    <IconButton
                        size="small"
                        onClick={() => handleOpenViewDialog(booking)}
                        sx={{ color: 'info.main' }}
                    >
                        <VisibilityIcon />
                    </IconButton>
                </Tooltip>
                <Box>
                    {booking.status === 'Pending' && (
                        <>
                            <Tooltip title="Approve Booking">
                                <IconButton
                                    size="small"
                                    onClick={() =>
                                        handleOpenUpdateDialog({
                                            ...booking,
                                            newStatus: 'Confirmed',
                                        })
                                    }
                                    sx={{
                                        color: 'success.main',
                                        opacity: areDocumentsUploaded ? 1 : 0.5,
                                    }}
                                    disabled={!areDocumentsUploaded}
                                >
                                    <CheckCircleIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject Booking">
                                <IconButton
                                    size="small"
                                    onClick={() =>
                                        handleOpenUpdateDialog({
                                            ...booking,
                                            newStatus: 'Cancelled',
                                        })
                                    }
                                    sx={{ color: 'error.main' }}
                                >
                                    <CancelIcon />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                    {booking.status === 'Confirmed' && (
                        <Tooltip title="Cancel Booking">
                            <IconButton
                                size="small"
                                onClick={() =>
                                    handleOpenUpdateDialog({
                                        ...booking,
                                        newStatus: 'Cancelled',
                                    })
                                }
                                sx={{ color: 'error.main' }}
                            >
                                <CancelIcon />
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>
            </CardActions>
        </Card>
    )
}

export default BookingCard
