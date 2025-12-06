import React from 'react'
import { Snackbar, Alert } from '@mui/material'

const Notification = ({
    open = false,
    message = '',
    severity = 'success',
    onClose,
    duration = 6000,
    position = { vertical: 'bottom', horizontal: 'center' },
}) => {
    return (
        <Snackbar
            open={open}
            autoHideDuration={duration}
            onClose={onClose}
            anchorOrigin={position}
        >
            <Alert
                onClose={onClose}
                severity={severity}
                variant="filled"
                sx={{ width: '100%' }}
            >
                {message}
            </Alert>
        </Snackbar>
    )
}

export default Notification
