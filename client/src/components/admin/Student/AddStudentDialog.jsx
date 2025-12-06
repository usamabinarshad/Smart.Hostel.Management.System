import { useState } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Typography,
    Box,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import axios from 'axios'

const AddStudentDialog = ({
    open,
    onClose,
    onAddStudent,
    showNotification,
}) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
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
        role: 'student',
    })

    const [errors, setErrors] = useState({})

    // Validation function
    const validateField = (name, value) => {
        let error = ''

        switch (name) {
            case 'name':
                if (!value.trim()) error = 'Name is required'
                else if (value.length < 3)
                    error = 'Name must be at least 3 characters'
                break
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                if (!value.trim()) error = 'Email is required'
                else if (!emailRegex.test(value)) error = 'Invalid email format'
                break
            case 'password':
                if (!value.trim()) error = 'Password is required'
                else if (value.length < 8)
                    error = 'Password must be at least 8 characters'
                break
            case 'phone':
                if (!value.trim()) error = 'Phone number is required'
                else if (!/^03[0-9]{9}$/.test(value))
                    error = 'Invalid phone number format'
                break
            case 'emergencyContact.name':
                if (!value.trim()) error = 'Emergency contact name is required'
                break
            case 'emergencyContact.relation':
                if (!value.trim()) error = 'Relation is required'
                break
            case 'emergencyContact.phone':
                if (!value.trim()) error = 'Emergency contact phone is required'
                else if (!/^03[0-9]{9}$/.test(value))
                    error = 'Invalid phone number format'
                break
            default:
                break
        }

        return error
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        // Handle nested form fields
        if (name.startsWith('emergencyContact.')) {
            const contactField = name.split('.')[1]
            setFormData((prev) => ({
                ...prev,
                studentInfo: {
                    ...prev.studentInfo,
                    emergencyContact: {
                        ...prev.studentInfo.emergencyContact,
                        [contactField]: value,
                    },
                },
            }))
        } else if (name.startsWith('studentInfo.')) {
            const infoField = name.split('.')[1]
            setFormData((prev) => ({
                ...prev,
                studentInfo: {
                    ...prev.studentInfo,
                    [infoField]: value,
                },
            }))
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }))
        }

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const handleBlur = (e) => {
        const { name, value } = e.target
        const error = validateField(name, value)

        if (error) {
            setErrors((prev) => ({ ...prev, [name]: error }))
        }
    }

    const handleSubmit = async () => {
        // Validate all fields before submitting
        let validationErrors = {}
        const fieldsToValidate = [
            'name',
            'email',
            'password',
            'phone',
            'emergencyContact.name',
            'emergencyContact.relation',
            'emergencyContact.phone',
        ]

        fieldsToValidate.forEach((field) => {
            let value
            if (field.startsWith('emergencyContact.')) {
                const contactField = field.split('.')[1]
                value = formData.studentInfo.emergencyContact[contactField]
            } else {
                value = formData[field]
            }

            const error = validateField(field, value)
            if (error) validationErrors[field] = error
        })

        // If errors exist, stop submission
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors)
            return
        }

        try {
            // Generate a student ID if not provided
            if (!formData.studentInfo.studentId) {
                formData.studentInfo.studentId = `ST-${Math.floor(
                    10000000 + Math.random() * 90000000
                )}`
            }

            const { data: newStudent } = await axios.post(
                'http://localhost:5000/api/users/',
                formData,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            if (newStudent) {
                onAddStudent(newStudent)
                showNotification('Student added successfully', 'success')
                onClose() // Close dialog after successful submission
            }
        } catch (error) {
            console.error('Error adding student:', error)
            showNotification(
                error.response?.data?.message || 'Failed to add student',
                'error'
            )
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    {/* Personal Information */}
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label="Full Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors.name}
                            helperText={errors.name}
                            required
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label="Email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors.email}
                            helperText={errors.email}
                            required
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label="Password"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors.password}
                            helperText={errors.password}
                            required
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label="Phone Number"
                            name="phone"
                            type="text"
                            value={formData.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors.phone}
                            helperText={errors.phone}
                            slotProps={{
                                input: {
                                    maxLength: 11,
                                    pattern: '03[0-9]{9}',
                                },
                            }}
                            onInput={(e) => {
                                e.target.value = e.target.value
                                    .replace(/[^0-9]/g, '')
                                    .slice(0, 11)
                                if (!e.target.value.startsWith('03')) {
                                    e.target.value = '03'
                                }
                            }}
                        />
                    </Grid>

                    {/* Student ID */}
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label="Student ID"
                            name="studentInfo.studentId"
                            value={formData.studentInfo?.studentId}
                            onChange={handleChange}
                            helperText="Leave blank to auto-generate"
                        />
                    </Grid>

                    {/* Emergency Contact */}
                    <Grid size={{ xs: 12 }}>
                        <Typography
                            variant="subtitle1"
                            sx={{ fontWeight: '500' }}
                        >
                            Emergency Contact
                        </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            fullWidth
                            label="Emergency Contact Name"
                            name="emergencyContact.name"
                            value={formData.studentInfo?.emergencyContact.name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors['emergencyContact.name']}
                            helperText={errors['emergencyContact.name']}
                            required
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            fullWidth
                            label="Relation"
                            name="emergencyContact.relation"
                            value={
                                formData.studentInfo?.emergencyContact.relation
                            }
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors['emergencyContact.relation']}
                            helperText={errors['emergencyContact.relation']}
                            required
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            fullWidth
                            label="Emergency Contact Phone"
                            name="emergencyContact.phone"
                            value={formData.studentInfo?.emergencyContact.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={!!errors['emergencyContact.phone']}
                            helperText={errors['emergencyContact.phone']}
                            slotProps={{
                                input: {
                                    maxLength: 11,
                                    pattern: '03[0-9]{9}',
                                },
                            }}
                            onInput={(e) => {
                                e.target.value = e.target.value
                                    .replace(/[^0-9]/g, '')
                                    .slice(0, 11)
                                if (!e.target.value.startsWith('03')) {
                                    e.target.value = '03'
                                }
                            }}
                            required
                        />
                    </Grid>

                    {/* Optional: Document Upload Hint */}
                    <Grid size={{ xs: 12 }}>
                        <Box
                            sx={{
                                border: '1px dashed',
                                borderColor: 'grey.300',
                                p: 2,
                                textAlign: 'center',
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Documents like Student ID Card, Proof of
                                Address, and University Enrollment Proof can be
                                uploaded later.
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="secondary">
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    color="primary"
                    variant="contained"
                >
                    Add
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default AddStudentDialog
