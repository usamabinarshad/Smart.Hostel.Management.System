import { useState } from 'react'
import {
    Box,
    Typography,
    CardMedia,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { People as PeopleIcon } from '@mui/icons-material'
import BookRoomDialog from '../Booking/BookRoomDialog'

const RoomDetailDialog = ({ room, open, onClose, showNotification }) => {
    const [bookingDialogOpen, setBookingDialogOpen] = useState(false)
    const handleOpenBookingDialog = () => {
        setBookingDialogOpen(true)
    }

    const handleCloseBookingDialog = () => {
        setBookingDialogOpen(false)
    }
    if (!room) return null

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Typography
                        variant="h5"
                        sx={{ fontSize: { xs: '1.2rem', sm: 'larger' } }}
                    >
                        {room.name} Details
                    </Typography>
                    <Chip
                        label={room.status}
                        color={
                            room.status === 'Available' ? 'success' : 'error'
                        }
                    />
                </Box>
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={3} sx={{ display: 'flex' }}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <CardMedia
                            component="img"
                            image={`http://localhost:5000/images/${room.image}`}
                            alt={room.name}
                            sx={{
                                height: { xs: 150, sm: 250 },
                                borderRadius: 2,
                                objectFit: 'cover',
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography
                            variant="h6"
                            gutterBottom
                            sx={{ fontSize: { xs: '1.2rem', sm: 'larger' } }}
                        >
                            {room.type} Room
                        </Typography>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                mb: 2,
                            }}
                        >
                            <Typography
                                variant="h5"
                                color="primary"
                                sx={{
                                    fontWeight: 'bold',
                                    fontSize: { xs: '1.2rem', sm: 'medium' },
                                }}
                            >
                                Rs.{room.price}
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    ml: 1,
                                    fontSize: { xs: '0.8rem', sm: 'medium' },
                                }}
                            >
                                per semester
                            </Typography>
                        </Box>
                        <Typography
                            variant="body1"
                            component="p"
                            sx={{ fontSize: { xs: '0.8rem', sm: 'medium' } }}
                        >
                            {room.description}
                        </Typography>

                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                mb: 2,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <PeopleIcon
                                    fontSize="small"
                                    sx={{
                                        mr: 0.5,
                                        fontSize: {
                                            xs: '0.8rem',
                                            sm: 'medium',
                                        },
                                    }}
                                />
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontSize: {
                                            xs: '0.6rem',
                                            sm: 'medium',
                                        },
                                    }}
                                >
                                    {room.capacity}{' '}
                                    {room.capacity > 1 ? 'people' : 'person'}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 0 }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    sx={{
                        fontSize: { xs: 'x-small', sm: 'small', md: 'medium' },
                    }}
                >
                    Close
                </Button>
                {room.status === 'Available' && (
                    <Button
                        variant="contained"
                        color="primary"
                        sx={{
                            fontSize: {
                                xs: 'x-small',
                                sm: 'small',
                                md: 'medium',
                            },
                        }}
                        onClick={handleOpenBookingDialog}
                    >
                        Book Now
                    </Button>
                )}
            </DialogActions>

            {/* Book Room Dialog */}
            <BookRoomDialog
                room={room}
                open={bookingDialogOpen}
                onClose={handleCloseBookingDialog}
                showNotification={showNotification}
            />
        </Dialog>
    )
}

export default RoomDetailDialog
