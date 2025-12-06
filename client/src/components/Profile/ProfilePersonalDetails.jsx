import { Box, TextField, Typography, Divider } from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Email as EmailIcon,
    Phone as PhoneIcon,
    School as SchoolIcon,
    ContactPhone as EmergencyIcon,
} from '@mui/icons-material'

const ProfilePersonalDetails = ({
    studentData,
    setStudentData,
    editMode,
    handleInputChange,
}) => {
    const handleEmergencyContactChange = (field, value) => {
        setStudentData({
            ...studentData,
            studentInfo: {
                ...studentData.studentInfo,
                emergencyContact: {
                    ...studentData.studentInfo.emergencyContact,
                    [field]: value,
                },
            },
        })
    }

    const handleStudentIdChange = (field, value) => {
        setStudentData({
            ...studentData,
            studentInfo: {
                ...studentData.studentInfo,
                [field]: value,
            },
        })
    }

    return (
        <Box p={3}>
            <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label="Full Name"
                        fullWidth
                        variant="outlined"
                        value={studentData.name}
                        onChange={(e) =>
                            handleInputChange('name', e.target.value)
                        }
                        disabled={!editMode}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label="Email"
                        fullWidth
                        variant="outlined"
                        value={studentData.email}
                        onChange={(e) =>
                            handleInputChange('email', e.target.value)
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
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label="Phone Number"
                        fullWidth
                        variant="outlined"
                        value={studentData.phone}
                        onChange={(e) => {
                            handleInputChange(
                                'phone',
                                e.target.value.replace(/\D/g, '').length > 11
                                    ? e.target.value
                                          .replace(/\D/g, '')
                                          .slice(0, 11)
                                    : e.target.value.replace(/\D/g, '')
                            )
                        }}
                        disabled={!editMode}
                        slotProps={{
                            input: {
                                inputMode: 'numeric',
                                pattern: '[0-9]*',
                                maxLength: 11,
                            },
                            startAdornment: (
                                <PhoneIcon
                                    color="primary"
                                    style={{ marginRight: 8 }}
                                />
                            ),
                        }}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label="Student ID"
                        fullWidth
                        variant="outlined"
                        value={studentData.studentInfo?.studentId}
                        onChange={(e) =>
                            handleStudentIdChange('studentId', e.target.value)
                        }
                        disabled={!editMode}
                        slotProps={{
                            startAdornment: (
                                <SchoolIcon
                                    color="primary"
                                    style={{ marginRight: 8 }}
                                />
                            ),
                        }}
                    />
                </Grid>

                <Grid size={{ xs: 12 }}>
                    <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                        Emergency Contact
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                        label="Name"
                        fullWidth
                        variant="outlined"
                        value={studentData.studentInfo?.emergencyContact.name}
                        onChange={(e) =>
                            handleEmergencyContactChange('name', e.target.value)
                        }
                        disabled={!editMode}
                        slotProps={{
                            startAdornment: (
                                <EmergencyIcon
                                    color="primary"
                                    style={{ marginRight: 8 }}
                                />
                            ),
                        }}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                        label="Relation"
                        fullWidth
                        variant="outlined"
                        value={
                            studentData.studentInfo?.emergencyContact.relation
                        }
                        onChange={(e) =>
                            handleEmergencyContactChange(
                                'relation',
                                e.target.value
                            )
                        }
                        disabled={!editMode}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                        label="Phone Number"
                        fullWidth
                        variant="outlined"
                        value={studentData.studentInfo?.emergencyContact.phone}
                        onChange={(e) =>
                            handleEmergencyContactChange(
                                'phone',
                                e.target.value.replace(/\D/g, '').length > 11
                                    ? e.target.value
                                          .replace(/\D/g, '')
                                          .slice(0, 11)
                                    : e.target.value.replace(/\D/g, '')
                            )
                        }
                        disabled={!editMode}
                    />
                </Grid>
            </Grid>
        </Box>
    )
}

export default ProfilePersonalDetails
