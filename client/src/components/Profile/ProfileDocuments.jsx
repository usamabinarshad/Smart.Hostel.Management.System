import { useState } from 'react'
import {
    Box,
    Typography,
    Card,
    CardContent,
    Chip,
    Button,
    IconButton,
    Tooltip,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Description as DocumentIcon,
    Upload as UploadIcon,
    Download as DownloadIcon,
} from '@mui/icons-material'
import axios from 'axios'
import Notification from '../common/Notification'

const ProfileDocuments = ({ studentData, setStudentData, editMode }) => {
    const [loading, setLoading] = useState({})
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

    const handleFileUpload = async (documentName, event) => {
        // Get the file from the input element
        const file = event.target.files[0]
        if (!file) return

        try {
            setLoading({ ...loading, [documentName]: true })
            // Create FormData for file upload
            const formData = new FormData()
            formData.append('document', file)
            formData.append('documentType', documentName)

            // Upload the file to the server
            const token = localStorage.getItem('token')
            const response = await axios.post(
                'http://localhost:5000/api/documents/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            if (response.status === 200) {
                showNotification('Document uploaded successfully', 'success')

                // Update local state with the response data from server
                const updatedDocuments = [...studentData.studentInfo.documents]
                const docIndex = updatedDocuments.findIndex(
                    (doc) => doc.name === documentName
                )

                if (docIndex !== -1) {
                    updatedDocuments[docIndex] = response.data.document
                } else {
                    updatedDocuments.push(response.data.document)
                }

                setStudentData({
                    ...studentData,
                    studentInfo: {
                        ...studentData.studentInfo,
                        documents: updatedDocuments,
                    },
                })
            }
        } catch (err) {
            console.error('Upload error:', err)
            showNotification(
                err.response?.data?.message ||
                    'Failed to upload document, please contact the admin!',
                'error'
            )
        } finally {
            setLoading({ ...loading, [documentName]: false })
        }
    }

    const handleDownload = async (documentName) => {
        try {
            setLoading({ ...loading, [`download_${documentName}`]: true })

            const token = localStorage.getItem('token')

            // Using axios to get the file as a blob
            const response = await axios.get(
                `http://localhost:5000/api/documents/download/${documentName}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: 'blob',
                }
            )

            // Create a download link and trigger it
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url

            // Try to determine file extension from response content type
            const contentType = response.headers['content-type']
            let extension = 'pdf' // Default

            if (contentType) {
                if (contentType.includes('image/jpeg')) extension = 'jpg'
                else if (contentType.includes('image/png')) extension = 'png'
                else if (contentType.includes('application/pdf'))
                    extension = 'pdf'
            }

            link.setAttribute('download', `${documentName}.${extension}`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        } catch (err) {
            console.error('Download error:', err)
            showNotification(
                err.response?.data?.message ||
                    'Failed to download document, please contact the admin!',
                'error'
            )
        } finally {
            setLoading({ ...loading, [`download_${documentName}`]: false })
        }
    }

    const handleFileChange = (documentName, event) => {
        handleFileUpload(documentName, event)
        // Reset the file input after upload
        event.target.value = ''
    }

    return (
        <Box p={3}>
            <Typography component="p" variant="body2" color="textSecondary">
                Upload required documents for your hostel stay. All documents
                must be in PDF, JPG, JPEG, or PNG format.
            </Typography>

            <Grid container spacing={3} padding={2}>
                {[
                    { name: 'Student ID Card', uploaded: false, date: null },
                    { name: 'Proof of Address', uploaded: false, date: null },
                    {
                        name: 'University Enrollment Proof',
                        uploaded: false,
                        date: null,
                    },
                ].map((doc, index) => {
                    // Find matching document from studentData if it exists
                    const userDoc = studentData.studentInfo.documents.find(
                        (d) => d.name === doc.name
                    )
                    if (userDoc) {
                        doc.uploaded = userDoc.uploaded
                        doc.date = userDoc.date
                    }
                    const isLoading =
                        loading[doc.name] || loading[`download_${doc.name}`]

                    return (
                        <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        {doc.name}
                                    </Typography>

                                    {doc.uploaded ? (
                                        <>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent:
                                                        'space-between',
                                                    mb: 2,
                                                }}
                                            >
                                                <Chip
                                                    label="Uploaded"
                                                    color="primary"
                                                    icon={<DocumentIcon />}
                                                    sx={{ mr: 1 }}
                                                />

                                                <Tooltip title="Download document">
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() =>
                                                            handleDownload(
                                                                doc.name
                                                            )
                                                        }
                                                        disabled={isLoading}
                                                        size="small"
                                                    >
                                                        <DownloadIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>

                                            <Typography
                                                variant="body2"
                                                color="textSecondary"
                                            >
                                                Uploaded on:{' '}
                                                {new Date(doc.date)
                                                    .toISOString()
                                                    .split('T')[0]
                                                    .split('-')
                                                    .reverse()
                                                    .join('/')}
                                            </Typography>

                                            <input
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                style={{ display: 'none' }}
                                                id={`upload-file-${index}`}
                                                type="file"
                                                onChange={(e) =>
                                                    handleFileChange(
                                                        doc.name,
                                                        e
                                                    )
                                                }
                                                disabled={
                                                    !editMode || isLoading
                                                }
                                            />
                                            <label
                                                htmlFor={`upload-file-${index}`}
                                            >
                                                <Button
                                                    variant="outlined"
                                                    startIcon={<UploadIcon />}
                                                    fullWidth
                                                    sx={{ mt: 2 }}
                                                    disabled={
                                                        !editMode || isLoading
                                                    }
                                                    component="span"
                                                >
                                                    {isLoading
                                                        ? 'Processing...'
                                                        : 'Replace'}
                                                </Button>
                                            </label>
                                        </>
                                    ) : (
                                        <>
                                            <Chip
                                                label="Required"
                                                color="error"
                                                variant="outlined"
                                                sx={{ mb: 2 }}
                                            />
                                            <input
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                style={{ display: 'none' }}
                                                id={`upload-file-${index}`}
                                                type="file"
                                                onChange={(e) =>
                                                    handleFileChange(
                                                        doc.name,
                                                        e
                                                    )
                                                }
                                                disabled={
                                                    !editMode || isLoading
                                                }
                                            />
                                            <label
                                                htmlFor={`upload-file-${index}`}
                                            >
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    startIcon={<UploadIcon />}
                                                    fullWidth
                                                    component="span"
                                                    disabled={
                                                        !editMode || isLoading
                                                    }
                                                >
                                                    {isLoading
                                                        ? 'Uploading...'
                                                        : 'Upload'}
                                                </Button>
                                            </label>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    )
                })}
            </Grid>

            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />
        </Box>
    )
}

export default ProfileDocuments
