import {
    Box,
    Typography,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
    Divider,
    CardMedia,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    CalendarMonth as CalendarIcon,
    Receipt as ReceiptIcon,
    Download as DownloadIcon,
    LocalOffer as TagIcon,
} from '@mui/icons-material'

const BookingHistory = ({booking, formatDate, handleDownloadReceipt}) => {
    return (
        <Grid size={{ xs: 12, md: 8, lg: 4 }} key={booking._id}>
            <Card
                sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    transition: 'transform 0.2s',
                    '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 4,
                    },
                }}
            >
                <CardMedia
                    component="img"
                    sx={{
                        height: 160,
                        objectFit: 'cover',
                    }}
                    image={`http://localhost:5000/images/${booking.room.image}`}
                    alt={booking.room.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            mb: 1.5,
                        }}
                    >
                        <Typography variant="h6" component="h2">
                            {booking.room.name}
                        </Typography>
                        <Chip
                            label={booking.status}
                            size="small"
                            sx={{
                                backgroundColor:
                                    booking.status === 'Completed'
                                        ? '#2196f3'
                                        : booking.status === 'Cancelled'
                                        ? '#f44336'
                                        : '#ff9800',
                                color: 'white',
                            }}
                        />
                    </Box>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                    >
                        {booking.room.type}
                        {/* -{' '} {booking.semester} */}
                    </Typography>

                    <Box sx={{ mt: 1.5 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                mb: 0.5,
                            }}
                        >
                            <CalendarIcon
                                fontSize="small"
                                sx={{
                                    mr: 0.5,
                                    color: '#ff5023',
                                }}
                            />
                            <Typography variant="body2">
                                {formatDate(booking.checkInDate)} -{' '}
                                {formatDate(booking.checkOutDate)}
                            </Typography>
                        </Box>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <ReceiptIcon
                                fontSize="small"
                                sx={{
                                    mr: 0.5,
                                    color: '#ff5023',
                                }}
                            />
                            <Typography variant="body2">
                                Rs. {booking.room.price.toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                </CardContent>
                <Divider />
                <CardActions
                    sx={{
                        px: 2,
                        py: 1.5,
                        justifyContent: 'space-between',
                        flexDirection: {
                            lg: 'column',
                            xl: 'row',
                        },
                        gap: 1,
                    }}
                >
                    <Chip
                        icon={<TagIcon fontSize="small" />}
                        label={`Booked: ${formatDate(booking.checkInDate)}`}
                        size="small"
                        variant="outlined"
                    />
                    {/* <Button
                        variant="outlined"
                        size="small"
                        startIcon={<DownloadIcon />}
                        sx={{
                            borderRadius: 1.5,
                        }}
                        onClick={() => handleDownloadReceipt(booking._id)}
                    >
                        Receipt
                    </Button> */}
                </CardActions>
            </Card>
        </Grid>
    )
}

export default BookingHistory
