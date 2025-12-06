// import { useEffect, useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import Notification from '../components/common/Notification'

// const PaymentCancel = () => {
//     const navigate = useNavigate()
//     const [notification, setNotification] = useState({
//         open: false,
//         message: '',
//         severity: 'error',
//     })

//     // Show notification
//     const showNotification = (message, severity) => {
//         setNotification({
//             open: true,
//             message,
//             severity,
//         })
//     }

//     // Close notification
//     const handleCloseNotification = () => {
//         setNotification({ ...notification, open: false })
//     }

//     useEffect(() => {
//         showNotification('Payment was cancelled!', 'error')

//         // Optional: Redirect after a delay
//         const timer = setTimeout(() => {
//             navigate('/payments')
//         }, 3000)

//         return () => clearTimeout(timer)
//     }, [])

//     return (
//         <div className="payment-result">
//             <h2>❌ Payment was cancelled.</h2>
//             <p>Please try again later.</p>
//             {/* Notification component */}
//             <Notification
//                 open={notification.open}
//                 message={notification.message}
//                 severity={notification.severity}
//                 onClose={handleCloseNotification}
//             />
//         </div>
//     )
// }

// export default PaymentCancel

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Box,
    Container,
    Typography,
    Paper,
    Button,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
} from '@mui/material'
import {
    Cancel as CancelIcon,
    ArrowBack,
    CreditCard,
    Info,
    ContactSupport,
} from '@mui/icons-material'
import Notification from '../components/common/Notification'

const PaymentCancel = () => {
    const navigate = useNavigate()
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'error',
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

    useEffect(() => {
        showNotification('Payment was cancelled. No charges were made.', 'info')

        // Optional: Redirect after a delay
        const timer = setTimeout(() => {
            navigate('/payments')
        }, 10000)

        return () => clearTimeout(timer)
    }, [navigate])

    const handleReturnToPayments = () => {
        navigate('/payments')
    }

    const handleTryAgain = () => {
        navigate('/payments', { state: { openPaymentDialog: true } })
    }

    return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 2,
                    borderTop: '5px solid #f44336',
                }}
            >
                <CancelIcon
                    sx={{
                        fontSize: 64,
                        color: '#f44336',
                        mb: 2,
                    }}
                />

                <Typography variant="h4" gutterBottom fontWeight="bold">
                    Payment Cancelled
                </Typography>

                <Typography variant="body1" paragraph color="text.secondary">
                    Your payment was cancelled and no charges were made to your
                    account.
                </Typography>

                <Box sx={{ my: 4, textAlign: 'left' }}>
                    <Typography
                        variant="subtitle1"
                        gutterBottom
                        fontWeight="medium"
                    >
                        Common reasons for payment cancellation:
                    </Typography>

                    <List disablePadding>
                        <ListItem>
                            <ListItemIcon>
                                <CreditCard color="action" />
                            </ListItemIcon>
                            <ListItemText
                                primary="Payment information issues"
                                secondary="The card details might have been entered incorrectly or the card may have expired."
                            />
                        </ListItem>

                        <ListItem>
                            <ListItemIcon>
                                <Info color="action" />
                            </ListItemIcon>
                            <ListItemText
                                primary="Intentional cancellation"
                                secondary="You may have chosen to cancel the payment process."
                            />
                        </ListItem>

                        <ListItem>
                            <ListItemIcon>
                                <ContactSupport color="action" />
                            </ListItemIcon>
                            <ListItemText
                                primary="Technical issues"
                                secondary="There might have been a temporary issue with the payment gateway."
                            />
                        </ListItem>
                    </List>
                </Box>

                <Typography variant="body2" paragraph color="text.secondary">
                    You will be redirected to the payments page shortly. If you
                    wish to try again, please click the button below.
                </Typography>

                <Box
                    sx={{
                        mt: 3,
                        display: 'flex',
                        justifyContent: 'center',
                        gap: 2,
                    }}
                >
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<ArrowBack />}
                        onClick={handleReturnToPayments}
                        sx={{ borderRadius: 1.5 }}
                    >
                        Return to Payments
                    </Button>

                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleTryAgain}
                        sx={{
                            borderRadius: 1.5,
                            backgroundColor: '#ff5023',
                            '&:hover': {
                                backgroundColor: '#e64a20',
                            },
                        }}
                    >
                        Try Again
                    </Button>
                </Box>
            </Paper>

            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />
        </Container>
    )
}

export default PaymentCancel
