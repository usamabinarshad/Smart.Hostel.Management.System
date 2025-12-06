import { useContext, useEffect, useState } from 'react'
import {
    Box,
    Container,
    Paper,
    Typography,
    Button,
    Tabs,
    Tab,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    TextField,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Save as SaveIcon,
    Edit as EditIcon,
    Person as PersonIcon,
    Settings as SettingsIcon,
    Password as PasswordIcon,
    Email as EmailIcon,
} from '@mui/icons-material'

import AdminLayout from '../../components/layouts/AdminLayout'
import { AuthContext } from '../../context/AuthContext'
import Notification from '../../components/common/Notification'
import ChangePasswordDialog from '../../components/Profile/ChangePasswordDialog'
import axios from 'axios'

const AdminProfile = () => {
    const { user } = useContext(AuthContext)
    const [tabValue, setTabValue] = useState(0)
    const [editMode, setEditMode] = useState(false)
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

    const [adminData, setAdminData] = useState({
        name: '',
        email: '',
    })

    useEffect(() => {
        if (user) {
            setAdminData({
                name: user.name || '',
                email: user.email || '',
            })
        }
    }, [user])

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue)
    }

    const handleEditToggle = async () => {
        if (editMode) {
            // Save update information to database
            try {
                await axios
                    .put(
                        `http://localhost:5000/api/users/${user._id}`,
                        adminData,
                        {
                            headers: {
                                Authorization: `Bearer ${localStorage.getItem(
                                    'token'
                                )}`,
                            },
                        }
                    )
                    .then((response) => {
                        if (response.status === 200) {
                            showNotification(
                                'Profile updated successfully',
                                'success'
                            )
                            setEditMode(false)
                        }
                    })
            } catch (error) {
                showNotification(
                    error.response?.data?.message ||
                        'An error occurred while updating profile!',
                    'error'
                )
                console.error(error.response?.data)
            }
        }
        setEditMode(!editMode)
    }

    const handleInputChange = (field, value) => {
        setAdminData({
            ...adminData,
            [field]: value,
        })
    }

    const [changePasswordDialogOpen, setChangePasswordDialogOpen] =
        useState(false)

    const handleOpenChangePasswordDialog = () => {
        setChangePasswordDialogOpen(true)
    }

    const handleCloseChangePasswordDialog = () => {
        setChangePasswordDialogOpen(false)
    }

    return (
        <AdminLayout title="Profile">
            <Container maxWidth="lg">
                <Paper elevation={3} sx={{ mb: 4, overflow: 'hidden' }}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: { xs: 2 },
                            p: 3,
                            backgroundColor: '#f5f5f5',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PersonIcon
                                sx={{ fontSize: 40, color: '#ff5023', mr: 1 }}
                            />
                            <Typography
                                variant="h4"
                                align="center"
                                sx={{
                                    fontWeight: 'bold',
                                    color: 'secondary.light',
                                    fontSize: { xs: 'large' },
                                }}
                            >
                                My Profile
                            </Typography>
                        </Box>
                        <Button
                            variant={editMode ? 'contained' : 'outlined'}
                            color={editMode ? 'success' : 'primary'}
                            startIcon={editMode ? <SaveIcon /> : <EditIcon />}
                            onClick={handleEditToggle}
                        >
                            {editMode ? 'Save Changes' : 'Edit Profile'}
                        </Button>
                    </Box>

                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs
                            value={tabValue}
                            onChange={handleTabChange}
                            variant="fullWidth"
                            textColor="primary"
                            indicatorColor="primary"
                        >
                            <Tab
                                icon={<PersonIcon />}
                                label="Personal Details"
                            />
                            <Tab
                                icon={<SettingsIcon />}
                                label="Account Settings"
                            />
                        </Tabs>
                    </Box>

                    {tabValue === 0 && (
                        <Box p={3}>
                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        label="Name"
                                        fullWidth
                                        variant="outlined"
                                        value={adminData.name}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'name',
                                                e.target.value
                                            )
                                        }
                                        disabled={!editMode}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        label="Email"
                                        fullWidth
                                        variant="outlined"
                                        value={adminData.email}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'email',
                                                e.target.value
                                            )
                                        }
                                        disabled={!editMode}
                                        slotProps={{
                                            startAdornment: (
                                                <EmailIcon
                                                    color="primary"
                                                    style={{ marginRight: 8 }}
                                                />
                                            ),
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    )}
                    {tabValue === 1 && (
                        <Box p={3}>
                            <List>
                                <ListItem>
                                    <ListItemIcon>
                                        <PasswordIcon />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary="Password"
                                        secondary="Click button to change password"
                                    />
                                    <Button
                                        variant="outlined"
                                        startIcon={<EditIcon />}
                                        disabled={!editMode}
                                        onClick={handleOpenChangePasswordDialog}
                                    >
                                        Change Password
                                    </Button>
                                </ListItem>
                            </List>
                        </Box>
                    )}
                </Paper>
            </Container>

            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />

            {/* Change Password Dialog */}
            <ChangePasswordDialog
                open={changePasswordDialogOpen}
                onClose={handleCloseChangePasswordDialog}
                showNotification={showNotification}
            />
        </AdminLayout>
    )
}

export default AdminProfile
