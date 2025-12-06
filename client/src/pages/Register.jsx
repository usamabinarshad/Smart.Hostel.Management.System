import { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import AuthLayout from '../components/layouts/AuthLayout'
import {
    TextField,
    MenuItem,
    Button,
    Typography,
    InputAdornment,
    Box,
    IconButton,
    Avatar,
    CircularProgress,
} from '@mui/material'
import { Visibility, VisibilityOff, PersonAdd } from '@mui/icons-material'
import { formInputStyles, buttonStyles } from '../theme/commonStyles'
import Notification from '../components/common/Notification'

function Register() {
    const { register } = useContext(AuthContext)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: '',
    })

    const [errors, setErrors] = useState({})
    const [showPassword, setShowPassword] = useState(false)
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success',
    })
    const navigate = useNavigate()

    // Validation function
    const validateField = (name, value) => {
        let error = ''

        if (name === 'name') {
            if (!value.trim()) error = 'Name is required'
            else if (value.length < 3)
                error = 'Name must be at least 3 characters'
        }

        if (name === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!value.trim()) error = 'Email is required'
            else if (!emailRegex.test(value)) error = 'Invalid email format'
        }

        if (name === 'password') {
            if (!value.trim()) error = 'Password is required'
            else if (value.length < 8)
                error = 'Password must be at least 8 characters'
        }

        if (name === 'role') {
            if (!value.trim()) error = 'Role is required'
        }

        return error
    }

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    // Validate Field on Blur (when moving to the next field)
    const handleBlur = (e) => {
        const { name, value } = e.target
        setErrors({ ...errors, [name]: validateField(name, value) })
    }

    // Toggle password visibility
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword)
    }

    // Close notification
    const handleCloseNotification = () => {
        setNotification({ ...notification, open: false })
    }

    // Handle Submit
    const handleSubmit = async (e) => {
        e.preventDefault()

        // Validate all fields before submitting
        let validationErrors = {}
        Object.keys(formData).forEach((key) => {
            const error = validateField(key, formData[key])
            if (error) validationErrors[key] = error
        })

        // If errors exist, stop submission
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors)
            return
        }

        setLoading(true)

        try {
            // Use register function from AuthContext
            await register(formData)

            setNotification({
                open: true,
                message: 'Registration successful! Redirecting to login...',
                severity: 'success',
            })
            setTimeout(() => navigate('/login'), 2000)
        } catch (error) {
            console.error(error.response?.data || error)
            setNotification({
                open: true,
                message:
                    error.response?.data?.message ||
                    'Registration failed. Please try again.',
                severity: 'error',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <AuthLayout quote="Find your perfect accommodation, make bookings, and manage payments all in one place">
                {{
                    header: (
                        <>
                            <Avatar
                                sx={{
                                    m: '0 auto',
                                    bgcolor: 'primary.main',
                                    width: 50,
                                    height: 50,
                                }}
                            >
                                <PersonAdd fontSize="large" />
                            </Avatar>
                            <Typography
                                variant="h5"
                                sx={{
                                    my: 1,
                                    color: 'primary.dark',
                                }}
                            >
                                Sign Up
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Join Smart HostelHub to access hostel services
                            </Typography>
                        </>
                    ),
                    form: (
                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth
                                label="Full Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={!!errors.name}
                                helperText={errors.name}
                                margin="normal"
                                slotProps={{
                                    input: {
                                        sx: formInputStyles,
                                    },
                                }}
                            />
                            <TextField
                                fullWidth
                                label="Email Address"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={!!errors.email}
                                helperText={errors.email}
                                margin="normal"
                                slotProps={{
                                    input: {
                                        sx: formInputStyles,
                                    },
                                }}
                            />
                            <TextField
                                fullWidth
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={!!errors.password}
                                helperText={errors.password}
                                margin="normal"
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={
                                                        togglePasswordVisibility
                                                    }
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
                            />

                            <TextField
                                fullWidth
                                select
                                label="Account Type"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                error={!!errors.role}
                                helperText={errors.role}
                                margin="normal"
                                slotProps={{
                                    input: {
                                        sx: formInputStyles,
                                    },
                                }}
                            >
                                <MenuItem value="admin">Admin</MenuItem>
                                <MenuItem value="student">Student</MenuItem>
                            </TextField>

                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                disabled={loading}
                                sx={{
                                    ...buttonStyles,
                                    height: 40,
                                    my: 2,
                                    backgroundColor: 'primary.main',
                                    '&:hover': {
                                        backgroundColor: 'primary.dark',
                                    },
                                }}
                            >
                                {loading ? (
                                    <CircularProgress
                                        size={24}
                                        color="inherit"
                                    />
                                ) : (
                                    'Create Account'
                                )}
                            </Button>

                            <Box sx={{ mt: 3, textAlign: 'center' }}>
                                <Typography variant="body2">
                                    Already have an account?{' '}
                                    <Link
                                        to="/login"
                                        style={{
                                            textDecoration: 'none',
                                        }}
                                    >
                                        <Typography
                                            component="span"
                                            color="primary.main"
                                            fontWeight="medium"
                                            sx={{
                                                transition: 'color 0.2s ease',
                                                '&:hover': {
                                                    color: 'primary.dark',
                                                    textDecoration: 'underline',
                                                },
                                            }}
                                        >
                                            Sign in
                                        </Typography>
                                    </Link>
                                </Typography>
                            </Box>
                        </form>
                    ),
                }}
            </AuthLayout>

            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />
        </>
    )
}

export default Register
