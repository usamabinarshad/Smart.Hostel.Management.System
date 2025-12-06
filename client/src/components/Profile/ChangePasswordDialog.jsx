import { useState } from 'react'
import {
    Box,
    TextField,
    Button,
    Typography,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
    InputAdornment,
    IconButton,
} from '@mui/material'
import {
    Visibility,
    VisibilityOff,
    Password as PasswordIcon,
} from '@mui/icons-material'
import { formInputStyles } from '../../theme/commonStyles'
import axios from 'axios'

const ChangePasswordDialog = ({ open, onClose, showNotification }) => {
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const handleOnClose = () => {
        setError('')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        onClose()
    }

    // Toggle password visibility
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword)
    }

    const handleChangePassword = async () => {
        const token = localStorage.getItem('token')
        if (!token) return

        // Validate password requirements
        const requiredFields = {
            currentPassword: 'Current Password',
            newPassword: 'New Password',
            confirmPassword: 'Confirm Password',
        }

        for (const [field, label] of Object.entries(requiredFields)) {
            if (!eval(field).trim()) {
                setError(`${label} is required`)
                return
            }
        }

        if (newPassword.length < 8)
            setError('New password must be at least 8 characters long')

        if (newPassword !== confirmPassword) {
            setError('New password and confirm password do not match')
            return
        }

        setError('') // Clear error if valid
        setLoading(true)

        // Update password in database
        try {
            const response = await axios.put(
                'http://localhost:5000/api/auth/change-password',
                {
                    currentPassword,
                    newPassword,
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            )

            setLoading(false)
            showNotification('Password updated successfully!', 'success')
            handleOnClose()
        } catch (error) {
            setLoading(false)
            if (error.response?.status === 400) {
                setError(error.response.data.message)
            } else {
                showNotification(
                    error.response?.data?.message ||
                        'An error occurred while updating password, please contact the admin!',
                    'error'
                )
            }
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PasswordIcon color="primary" />
                    <Typography
                        variant="h5"
                        sx={{ fontSize: { xs: '1.2rem', sm: 'larger' } }}
                    >
                        Change Password
                    </Typography>
                </Box>
            </DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ marginBottom: 2, mt: 1 }}>
                        {error}
                    </Alert>
                )}

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        mt: 3,
                    }}
                >
                    <TextField
                        fullWidth
                        label="Current Password"
                        type={showPassword ? 'text' : 'password'}
                        name="currentPassword"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        slotProps={{
                            inputLabel: { shrink: true },
                            input: {
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={togglePasswordVisibility}
                                            edge="end"
                                        >
                                            {showPassword ? (
                                                <VisibilityOff />
                                            ) : (
                                                <Visibility />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                sx: formInputStyles,
                            },
                        }}
                        required
                    />
                    <TextField
                        fullWidth
                        label="New Password"
                        type={showPassword ? 'text' : 'password'}
                        name="newPassword"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        slotProps={{
                            inputLabel: { shrink: true },
                            input: {
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={togglePasswordVisibility}
                                            edge="end"
                                        >
                                            {showPassword ? (
                                                <VisibilityOff />
                                            ) : (
                                                <Visibility />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                sx: formInputStyles,
                            },
                        }}
                        required
                    />
                    <TextField
                        fullWidth
                        label="Confirm Password"
                        type={showPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        slotProps={{
                            inputLabel: { shrink: true },
                            input: {
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={togglePasswordVisibility}
                                            edge="end"
                                        >
                                            {showPassword ? (
                                                <VisibilityOff />
                                            ) : (
                                                <Visibility />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                sx: formInputStyles,
                            },
                        }}
                        required
                    />
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button
                    onClick={handleOnClose}
                    variant="outlined"
                    sx={{
                        fontSize: { xs: 'x-small', sm: 'small', md: 'medium' },
                    }}
                    disabled={loading}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleChangePassword}
                    sx={{
                        fontSize: { xs: 'x-small', sm: 'small', md: 'medium' },
                    }}
                    disabled={loading}
                >
                    {loading ? (
                        <CircularProgress size={24} color="inherit" />
                    ) : (
                        'Change'
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ChangePasswordDialog
