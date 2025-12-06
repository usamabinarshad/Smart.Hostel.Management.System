import { useState } from 'react'
import {
    Box,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Divider,
    FormControl,
    Select,
    MenuItem,
    Switch,
    FormControlLabel,
    Button,
} from '@mui/material'
import {
    Password as PasswordIcon,
    Edit as EditIcon,
    Language as LanguageIcon,
    Notifications as NotificationIcon,
} from '@mui/icons-material'
import ChangePasswordDialog from './ChangePasswordDialog'

const ProfileAccountSettings = ({
    studentData,
    editMode,
    handleInputChange,
    showNotification,
}) => {
    const [changePasswordDialogOpen, setChangePasswordDialogOpen] =
        useState(false)

    const handleOpenChangePasswordDialog = () => {
        setChangePasswordDialogOpen(true)
    }

    const handleCloseChangePasswordDialog = () => {
        setChangePasswordDialogOpen(false)
    }
    return (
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

                <Divider sx={{ my: 2 }} />

                {/* <ListItem>
                    <ListItemIcon>
                        <NotificationIcon />
                    </ListItemIcon>
                    <ListItemText primary="Notification Preferences" />
                </ListItem>

                <ListItem>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={
                                    studentData.accountSettings
                                        .emailNotifications
                                }
                                onChange={(e) =>
                                    handleInputChange(
                                        'accountSettings',
                                        'emailNotifications',
                                        e.target.checked
                                    )
                                }
                                disabled={!editMode}
                            />
                        }
                        label="Email Notifications"
                    />
                </ListItem>

                <ListItem>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={
                                    studentData.accountSettings.smsNotifications
                                }
                                onChange={(e) =>
                                    handleInputChange(
                                        'accountSettings',
                                        'smsNotifications',
                                        e.target.checked
                                    )
                                }
                                disabled={!editMode}
                            />
                        }
                        label="SMS Notifications"
                    />
                </ListItem>

                <Divider sx={{ my: 2 }} /> */}

                {/* <ListItem>
                    <ListItemIcon>
                        <LanguageIcon />
                    </ListItemIcon>
                    <ListItemText primary="Language Settings" />
                    <FormControl
                        variant="outlined"
                        sx={{ minWidth: 200 }}
                        disabled={!editMode}
                    >
                        <Select
                            value={studentData.accountSettings.language}
                            onChange={(e) =>
                                handleInputChange(
                                    'accountSettings',
                                    'language',
                                    e.target.value
                                )
                            }
                            displayEmpty
                        >
                            <MenuItem value="English">English</MenuItem>
                            <MenuItem value="Spanish">Spanish</MenuItem>
                            <MenuItem value="French">French</MenuItem>
                            <MenuItem value="German">German</MenuItem>
                            <MenuItem value="Chinese">Chinese</MenuItem>
                        </Select>
                    </FormControl>
                </ListItem> */}
            </List>

            {/* Change Password Dialog */}
            <ChangePasswordDialog
                open={changePasswordDialogOpen}
                onClose={handleCloseChangePasswordDialog}
                showNotification={showNotification}
            />
        </Box>
    )
}

export default ProfileAccountSettings
