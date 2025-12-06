import { useState } from 'react'
import {
    Box,
    Typography,
    Card,
    CardContent,
    CardMedia,
    Button,
    Chip,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import BookRoomDialog from '../Booking/BookRoomDialog'

const RoomCardListView = ({ room, handleRoomClick, showNotification }) => {
    const [bookingDialogOpen, setBookingDialogOpen] = useState(false)
    const handleOpenBookingDialog = () => {
        setBookingDialogOpen(true)
    }

    const handleCloseBookingDialog = () => {
        setBookingDialogOpen(false)
    }
    return (
        <Card
            sx={{
                mb: 2,
                borderRadius: 2,
                transition: 'transform 0.2s',
                '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: 3,
                },
            }}
        >
            <Grid
                container
                sx={{
                    gap: { lg: 8, xl: 0 },
                }}
            >
                <Grid size={{ lg: 3 }}>
                    <CardMedia
                        component="img"
                        sx={{
                            height: 200,
                            width: 300,
                            objectFit: 'cover',
                        }}
                        image={`http://localhost:5000/images/${room.image}`}
                        alt={room.name}
                    />
                </Grid>
                <Grid size={{ lg: 8 }}>
                    <CardContent sx={{ ml: 1 }}>
                        <Box
                            sx={{ cursor: 'pointer' }}
                            onClick={() => handleRoomClick(room)}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    // width: '100%',
                                    mb: 1,
                                }}
                            >
                                <Box>
                                    <Typography variant="h6" component="h2">
                                        {room.name}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        gutterBottom
                                    >
                                        {room.type} • {room.capacity}{' '}
                                        {room.capacity === 1
                                            ? 'Person'
                                            : 'People'}
                                    </Typography>
                                </Box>
                                <Typography
                                    variant="h6"
                                    color="primary"
                                    sx={{
                                        color: '#ff5023',
                                    }}
                                >
                                    Rs.{room.price.toLocaleString()}/semester
                                </Typography>
                            </Box>
                            <Typography variant="body2" component="p">
                                {room.description}
                            </Typography>
                        </Box>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                            }}
                        >
                            <Chip
                                label={room.status}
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
                            {room.status === 'Available' ? (
                                <Button
                                    variant="contained"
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
                                    disabled
                                    sx={{
                                        borderRadius: 1.5,
                                        backgroundColor: 'rgba(0,0,0,0.12)',
                                    }}
                                >
                                    Not Available
                                </Button>
                            )}
                        </Box>
                    </CardContent>
                </Grid>
            </Grid>

            {/* Book Room Dialog */}
            <BookRoomDialog
                room={room}
                open={bookingDialogOpen}
                onClose={handleCloseBookingDialog}
                showNotification={showNotification}
            />
        </Card>
    )
}

export default RoomCardListView
