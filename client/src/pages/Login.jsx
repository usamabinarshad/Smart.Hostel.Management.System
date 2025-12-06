// import { useContext, useState } from 'react'
// import axios from 'axios'
// import { useNavigate, Link } from 'react-router-dom'
// import { AuthContext } from '../context/AuthContext'
// import { useBookings } from '../context/BookingContext'
// import AuthLayout from '../components/layouts/AuthLayout'
// import {
//     TextField,
//     Button,
//     Typography,
//     InputAdornment,
//     Box,
//     IconButton,
//     Avatar,
// } from '@mui/material'
// import {
//     Visibility,
//     VisibilityOff,
//     Login as LoginIcon,
// } from '@mui/icons-material'
// import { formInputStyles, buttonStyles } from '../theme/commonStyles'
// import Notification from '../components/common/Notification'

// function Login() {
//     const navigate = useNavigate()

//     const { setUser } = useContext(AuthContext)
//     const { fetchBookings } = useBookings()
//     const [formData, setFormData] = useState({ email: '', password: '' })
//     const [errors, setErrors] = useState({})
//     const [showPassword, setShowPassword] = useState(false)
//     const [notification, setNotification] = useState({
//         open: false,
//         message: '',
//         severity: 'success',
//     })

//     // Validation function
//     const validateField = (name, value) => {
//         let error = ''

//         if (name === 'email') {
//             const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
//             if (!value.trim()) error = 'Email is required'
//             else if (!emailRegex.test(value)) error = 'Invalid email format'
//         }

//         if (name === 'password') {
//             if (!value.trim()) error = 'Password is required'
//             else if (value.length < 8)
//                 error = 'Password must be at least 8 characters'
//         }

//         return error
//     }

//     // Handle Input Change
//     const handleChange = (e) => {
//         setFormData({ ...formData, [e.target.name]: e.target.value })
//     }

//     // Validate Field on Blur
//     const handleBlur = (e) => {
//         const { name, value } = e.target
//         setErrors({ ...errors, [name]: validateField(name, value) })
//     }

//     // Toggle password visibility
//     const togglePasswordVisibility = () => {
//         setShowPassword(!showPassword)
//     }

//     // Close notification
//     const handleCloseNotification = () => {
//         setNotification({ ...notification, open: false })
//     }

//     // Handle Submit
//     const handleSubmit = async (e) => {
//         e.preventDefault()

//         // Validate all fields before submitting
//         let validationErrors = {}
//         Object.keys(formData).forEach((key) => {
//             const error = validateField(key, formData[key])
//             if (error) validationErrors[key] = error
//         })

//         // If errors exist, stop submission
//         if (Object.keys(validationErrors).length > 0) {
//             setErrors(validationErrors)
//             return
//         }

//         try {
//             const { data } = await axios.post(
//                 'http://localhost:5000/api/auth/login',
//                 formData
//             )
//             // Store token and user ID
//             localStorage.setItem('token', data.token)
//             localStorage.setItem('userId', data.user._id)

//             // Set user in context
//             setUser(data.user)

//             // Set bookings in context
//             fetchBookings()

//             setNotification({
//                 open: true,
//                 message: 'Login successful! Redirecting to homepage...',
//                 severity: 'success',
//             })

//             setTimeout(() => navigate('/'), 1500)
//         } catch (error) {
//             console.error(error.response?.data || error)
//             setNotification({
//                 open: true,
//                 message:
//                     error.response?.data?.message ||
//                     'Login failed. Please check your credentials.',
//                 severity: 'error',
//             })
//         }
//     }

//     return (
//         <>
//             <AuthLayout quote="Access your hostel information, manage reservations, and stay connected with your accommodation needs">
//                 {{
//                     header: (
//                         <>
//                             <Avatar
//                                 sx={{
//                                     m: '0 auto',
//                                     bgcolor: 'primary.main',
//                                     width: 50,
//                                     height: 50,
//                                 }}
//                             >
//                                 <LoginIcon fontSize="large" />
//                             </Avatar>
//                             <Typography
//                                 variant="h5"
//                                 sx={{
//                                     my: 1,
//                                     color: 'primary.dark',
//                                 }}
//                             >
//                                 Sign In
//                             </Typography>
//                             <Typography variant="body2" color="text.secondary">
//                                 Welcome back to Smart HostelHub
//                             </Typography>
//                         </>
//                     ),
//                     form: (
//                         <form onSubmit={handleSubmit}>
//                             <TextField
//                                 fullWidth
//                                 label="Email Address"
//                                 name="email"
//                                 value={formData.email}
//                                 onChange={handleChange}
//                                 onBlur={handleBlur}
//                                 error={!!errors.email}
//                                 helperText={errors.email}
//                                 margin="normal"
//                                 slotProps={{
//                                     input: {
//                                         sx: formInputStyles,
//                                     },
//                                 }}
//                             />
//                             <TextField
//                                 fullWidth
//                                 label="Password"
//                                 type={showPassword ? 'text' : 'password'}
//                                 name="password"
//                                 value={formData.password}
//                                 onChange={handleChange}
//                                 onBlur={handleBlur}
//                                 error={!!errors.password}
//                                 helperText={errors.password}
//                                 margin="normal"
//                                 slotProps={{
//                                     input: {
//                                         endAdornment: (
//                                             <InputAdornment position="end">
//                                                 <IconButton
//                                                     onClick={
//                                                         togglePasswordVisibility
//                                                     }
//                                                     edge="end"
//                                                 >
//                                                     {showPassword ? (
//                                                         <VisibilityOff />
//                                                     ) : (
//                                                         <Visibility />
//                                                     )}
//                                                 </IconButton>
//                                             </InputAdornment>
//                                         ),
//                                         sx: formInputStyles,
//                                     },
//                                 }}
//                             />

//                             <Box sx={{ textAlign: 'right', mt: 1 }}>
//                                 <Typography
//                                     variant="body2"
//                                     color="primary.main"
//                                     sx={{
//                                         cursor: 'pointer',
//                                         transition: 'color 0.2s ease',
//                                         '&:hover': {
//                                             color: 'primary.dark',
//                                             textDecoration: 'underline',
//                                         },
//                                     }}
//                                 >
//                                     Forgot Password?
//                                 </Typography>
//                             </Box>

//                             <Button
//                                 type="submit"
//                                 variant="contained"
//                                 fullWidth
//                                 sx={{
//                                     ...buttonStyles,
//                                     height: 40,
//                                     my: 2,
//                                     backgroundColor: 'primary.main',
//                                     '&:hover': {
//                                         backgroundColor: 'primary.dark',
//                                     },
//                                 }}
//                             >
//                                 Sign In
//                             </Button>

//                             <Box sx={{ mt: 3, textAlign: 'center' }}>
//                                 <Typography variant="body2">
//                                     Don't have an account?{' '}
//                                     <Link
//                                         to="/register"
//                                         style={{
//                                             textDecoration: 'none',
//                                         }}
//                                     >
//                                         <Typography
//                                             component="span"
//                                             color="primary.main"
//                                             fontWeight="medium"
//                                             sx={{
//                                                 transition: 'color 0.2s ease',
//                                                 '&:hover': {
//                                                     color: 'primary.dark',
//                                                     textDecoration: 'underline',
//                                                 },
//                                             }}
//                                         >
//                                             Sign up
//                                         </Typography>
//                                     </Link>
//                                 </Typography>
//                             </Box>
//                         </form>
//                     ),
//                 }}
//             </AuthLayout>

//             {/* Notification component */}
//             <Notification
//                 open={notification.open}
//                 message={notification.message}
//                 severity={notification.severity}
//                 onClose={handleCloseNotification}
//             />
//         </>
//     )
// }

// export default Login

import { useContext, useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { useBookings } from '../context/BookingContext'
import AuthLayout from '../components/layouts/AuthLayout'
import {
    TextField,
    Button,
    Typography,
    InputAdornment,
    Box,
    IconButton,
    Avatar,
    CircularProgress,
} from '@mui/material'
import {
    Visibility,
    VisibilityOff,
    Login as LoginIcon,
} from '@mui/icons-material'
import { formInputStyles, buttonStyles } from '../theme/commonStyles'
import Notification from '../components/common/Notification'

function Login() {
    const navigate = useNavigate()
    const { login, user } = useContext(AuthContext)
    const { fetchBookings } = useBookings()

    const [formData, setFormData] = useState({ email: '', password: '' })
    const [errors, setErrors] = useState({})
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success',
    })

    // Redirect if user is already logged in
    useEffect(() => {
        if (user) {
            user.role === 'admin' ? navigate('/admin') : navigate('/')
        }
    }, [user, navigate])

    // Validation function
    const validateField = (name, value) => {
        let error = ''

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

        return error
    }

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    // Validate Field on Blur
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
            const result = await login(formData.email, formData.password)

            if (result.success) {
                // Fetch bookings after successful login
                fetchBookings()

                setNotification({
                    open: true,
                    message: 'Login successful! Redirecting...',
                    severity: 'success',
                })

                // Redirect based on user role
                setTimeout(() => {
                    result.user.role === 'admin'
                        ? navigate('/admin')
                        : navigate('/')
                }, 1500)
            } else {
                setNotification({
                    open: true,
                    message:
                        result.message ||
                        'Login failed. Please check your credentials.',
                    severity: 'error',
                })
            }
        } catch (error) {
            console.error(error)
            setNotification({
                open: true,
                message: 'Login failed. Please try again.',
                severity: 'error',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <AuthLayout quote="Access your hostel information, manage reservations, and stay connected with your accommodation needs">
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
                                <LoginIcon fontSize="large" />
                            </Avatar>
                            <Typography
                                variant="h5"
                                sx={{
                                    my: 1,
                                    color: 'primary.dark',
                                }}
                            >
                                Sign In
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Welcome back to Smart HostelHub
                            </Typography>
                        </>
                    ),
                    form: (
                        <form onSubmit={handleSubmit}>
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

                            <Box sx={{ textAlign: 'right', mt: 1 }}>
                                <Typography
                                    variant="body2"
                                    color="primary.main"
                                    sx={{
                                        cursor: 'pointer',
                                        transition: 'color 0.2s ease',
                                        '&:hover': {
                                            color: 'primary.dark',
                                            textDecoration: 'underline',
                                        },
                                    }}
                                >
                                    Forgot Password?
                                </Typography>
                            </Box>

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
                                    'Sign In'
                                )}
                            </Button>

                            <Box sx={{ mt: 3, textAlign: 'center' }}>
                                <Typography variant="body2">
                                    Don't have an account?{' '}
                                    <Link
                                        to="/register"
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
                                            Sign up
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

export default Login
