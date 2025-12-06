import { useContext, useEffect, useState } from 'react'
import {
    Box,
    Container,
    Paper,
    Typography,
    Button,
    Alert,
    Tabs,
    Tab,
} from '@mui/material'
import {
    Save as SaveIcon,
    Edit as EditIcon,
    Person as PersonIcon,
    Settings as SettingsIcon,
    Description as DocumentIcon,
} from '@mui/icons-material'

import DashboardLayout from '../../components/layouts/DashboardLayout'
import { AuthContext } from '../../context/AuthContext'
import ProfilePersonalDetails from '../../components/Profile/ProfilePersonalDetails'
import ProfileAccountSettings from '../../components/Profile/ProfileAccountSettings'
import ProfileDocuments from '../../components/Profile/ProfileDocuments'
import Notification from '../../components/common/Notification'
import axios from 'axios'

const Profile = () => {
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

    const [studentData, setStudentData] = useState({
        name: '',
        email: '',
        phone: '',
        studentInfo: {
            studentId: '',
            emergencyContact: {
                name: '',
                relation: '',
                phone: '',
            },
            documents: [],
        },
    })

    useEffect(() => {
        if (user) {
            setStudentData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                studentInfo: {
                    studentId: user.studentInfo?.studentId || '',
                    emergencyContact: {
                        name: user.studentInfo?.emergencyContact.name || '',
                        relation:
                            user.studentInfo?.emergencyContact.relation || '',
                        phone: user.studentInfo?.emergencyContact.phone || '',
                    },
                    documents: user.studentInfo?.documents || [],
                },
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
                        studentData,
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
                        'An error occurred while updating profile, please contact the admin...',
                    'error'
                )
                console.error(error.response?.data)
            }
        }
        setEditMode(!editMode)
    }

    const handleInputChange = (field, value) => {
        setStudentData({
            ...studentData,
            [field]: value,
        })
    }

    return (
        <DashboardLayout title="Profile">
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
                            <Tab icon={<DocumentIcon />} label="Documents" />
                        </Tabs>
                    </Box>

                    {tabValue === 0 && (
                        <ProfilePersonalDetails
                            user={user}
                            editMode={editMode}
                            studentData={studentData}
                            setStudentData={setStudentData}
                            handleInputChange={handleInputChange}
                        />
                    )}
                    {tabValue === 1 && (
                        <ProfileAccountSettings
                            studentData={studentData}
                            editMode={editMode}
                            handleInputChange={handleInputChange}
                            showNotification={showNotification}
                        />
                    )}
                    {tabValue === 2 && (
                        <ProfileDocuments
                            studentData={studentData}
                            setStudentData={setStudentData}
                            editMode={editMode}
                        />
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
        </DashboardLayout>
    )
}

export default Profile
