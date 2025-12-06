import { useState } from 'react'
import {
    Box,
    Typography,
    Card,
    CardContent,
    CardMedia,
    CardActions,
    Button,
    Chip,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { People as PeopleIcon } from '@mui/icons-material'
import BookRoomDialog from '../Booking/BookRoomDialog'

const RoomCardGridView = ({ room, handleRoomClick, showNotification }) => {
    const [bookingDialogOpen, setBookingDialogOpen] = useState(false)
    const handleOpenBookingDialog = () => {
        setBookingDialogOpen(true)
    }

    const handleCloseBookingDialog = () => {
        setBookingDialogOpen(false)
    }
    return (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={room._id}>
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
                <Box
                    sx={{ cursor: 'pointer' }}
                    onClick={() => handleRoomClick(room)}
                >
                    <CardMedia
                        component="img"
                        sx={{
                            height: 160,
                            position: 'relative',
                            objectFit: 'cover',
                        }}
                        image={`http://localhost:5000/images/${room.image}`}
                        alt={room.name}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexDirection: {
                                    xs: 'row',
                                    sm: 'column',
                                    lg: 'row',
                                },
                                mb: 1,
                            }}
                        >
                            <Typography variant="h6" component="h2">
                                {room.name}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <PeopleIcon fontSize="small" sx={{ mr: 0.5 }} />
                                <Typography variant="body2">
                                    {room.capacity}
                                </Typography>
                            </Box>
                        </Box>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                        >
                            {room.type}
                        </Typography>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1.5 }}
                        >
                            {room.description.substring(0, 90)}
                            {room.description.length > 90 ? '...' : ''}
                        </Typography>
                        <Box
                            sx={{
                                mt: 2,
                                display: 'flex',
                                alignItems: 'center',
                                flexDirection: {
                                    xs: 'row',
                                    sm: 'column',
                                    lg: 'row',
                                },
                                gap: { sm: 1 },
                            }}
                        >
                            <Chip
                                label={`Rs.${room.price.toLocaleString()}/semester`}
                                size="small"
                                sx={{
                                    backgroundColor: '#ff5023',
                                    color: 'white',
                                }}
                            />
                            <Chip
                                label={room.status}
                                size="small"
                                sx={{
                                    backgroundColor:
                                        room.status === 'Available'
                                            ? '#4caf50'
                                            : room.status === 'Booked'
                                            ? '#f44336'
                                            : '#ff9800',
                                    color: 'white',
                                }}
                            />
                        </Box>
                    </CardContent>
                </Box>

                <CardActions sx={{ px: 2 }}>
                    {room.status === 'Available' ? (
                        <Button
                            variant="contained"
                            fullWidth
                            sx={{
                                borderRadius: 1.5,
                                backgroundColor: '#4527a0',
                            }}
                            onClick={handleOpenBookingDialog}
                        >
                            Book Now
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            fullWidth
                            disabled
                            sx={{
                                borderRadius: 1.5,
                                backgroundColor: 'rgba(0,0,0,0.12)',
                            }}
                        >
                            Not Available
                        </Button>
                    )}
                </CardActions>
            </Card>

            {/* Book Room Dialog */}
            <BookRoomDialog
                room={room}
                open={bookingDialogOpen}
                onClose={handleCloseBookingDialog}
                showNotification={showNotification}
            />
        </Grid>
    )
}

export default RoomCardGridView
