import {
    Card,
    CardContent,
    CardActions,
    CardMedia,
    Typography,
    Chip,
    Box,
    IconButton,
    Tooltip,
} from '@mui/material'
import {
    Hotel as HotelIcon,
    Person as PersonIcon,
    Money as MoneyIcon,
    Description as DescriptionIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material'

const RoomCard = ({ room, handleOpenEditModal, handleOpenDeleteDialog }) => {
    // Get status chip color
    const getStatusColor = (status) => {
        return status === 'Available' ? 'success' : 'error'
    }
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
            }}
        >
            <CardMedia
                component="img"
                height="140"
                image={`http://localhost:5000/images/${room.image}`}
                alt={`Room ${room.name}`}
            />
            <CardContent sx={{ flexGrow: 1 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <Typography variant="h6" component="h2">
                        {room.name}
                    </Typography>
                    <Chip
                        label={room.status}
                        color={getStatusColor(room.status)}
                        size="small"
                    />
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <HotelIcon
                        fontSize="small"
                        sx={{ mr: 1, color: 'text.secondary' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        {room.type}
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
                        Capacity: {room.capacity}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                    }}
                >
                    <MoneyIcon
                        fontSize="small"
                        sx={{ mr: 1, color: 'text.secondary' }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        Rs. {room.price}/semester
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'start',
                        mb: 1,
                    }}
                >
                    <DescriptionIcon
                        fontSize="small"
                        sx={{
                            mr: 1,
                            mt: 0.5,
                            color: 'text.secondary',
                        }}
                    />
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                        }}
                    >
                        {room.description}
                    </Typography>
                </Box>
            </CardContent>

            <CardActions sx={{ justifyContent: 'flex-end', p: 2, pt: 0 }}>
                <Tooltip title="Edit Room">
                    <IconButton
                        size="small"
                        onClick={() => handleOpenEditModal(room)}
                        sx={{ color: 'primary.main' }}
                    >
                        <EditIcon />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Delete Room">
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDeleteDialog(room)}
                        sx={{ color: 'error.main' }}
                    >
                        <DeleteIcon />
                    </IconButton>
                </Tooltip>
            </CardActions>
        </Card>
    )
}

export default RoomCard
