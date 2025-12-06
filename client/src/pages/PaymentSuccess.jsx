// import { useEffect, useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import Notification from '../components/common/Notification'

// const PaymentSuccess = () => {
//     const navigate = useNavigate()
//     const [notification, setNotification] = useState({
//         open: false,
//         message: '',
//         severity: 'success',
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
//         showNotification('Payment successful! Thank you.', 'success')

//         // Optional: Redirect after a delay
//         const timer = setTimeout(() => {
//             navigate('/payments')
//         }, 3000)

//         return () => clearTimeout(timer)
//     }, [])

//     return (
//         <div className="payment-result">
//             <h2>✅ Payment Successful!</h2>
//             <p>Thank you for your payment. You will be redirected shortly...</p>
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

// export default PaymentSuccess

import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
    Box,
    Container,
    Typography,
    Paper,
    Button,
    CircularProgress,
    Chip,
} from '@mui/material'
import { CheckCircle, ArrowBack } from '@mui/icons-material'
import Notification from '../components/common/Notification'
import axios from 'axios'

const PaymentSuccess = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [loading, setLoading] = useState(true)
    const [paymentDetails, setPaymentDetails] = useState(null)
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success',
    })

    // Extract session_id from URL if available
    const searchParams = new URLSearchParams(location.search)
    const sessionId = searchParams.get('session_id')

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
        // const verifyPayment = async () => {
        //     try {
        //         if (sessionId) {
        //             // Verify the payment with backend
        //             const response = await axios.get(
        //                 `/api/payment/verify-payment?session_id=${sessionId}`,
        //                 {
        //                     headers: {
        //                         Authorization: `Bearer ${localStorage.getItem(
        //                             'token'
        //                         )}`,
        //                     },
        //                 }
        //             )

        //             setPaymentDetails(response.data)
        //             showNotification(
        //                 'Payment confirmed! Your transaction was successful.',
        //                 'success'
        //             )
        //         } else {
        //             // If no session ID, just show general success
        //             showNotification(
        //                 'Payment successful! Thank you.',
        //                 'success'
        //             )
        //         }
        //     } catch (error) {
        //         console.error('Error verifying payment:', error)
        //         showNotification(
        //             'Payment received, but verification encountered an issue.',
        //             'warning'
        //         )
        //     } finally {
        //         setLoading(false)
        //     }
        // }

        const verifyPayment = async () => {
            try {
                if (sessionId) {
                    const response = await axios.get(
                        `http://localhost:5000/api/payments/verify-payment?session_id=${sessionId}`,
                        {
                            headers: {
                                Authorization: `Bearer ${localStorage.getItem(
                                    'token'
                                )}`,
                            },
                        }
                    )

                    setPaymentDetails(response.data)
                    showNotification(
                        'Payment confirmed! Your transaction was successful.',
                        'success'
                    )
                } else {
                    // If no session ID, just show general success
                    showNotification(
                        'Payment successful! Thank you.',
                        'success'
                    )
                }
            } catch (error) {
                console.error('Error verifying payment:', error)
                showNotification(
                    'Payment received, but verification encountered an issue.',
                    'warning'
                )
            } finally {
                setLoading(false)
            }
        }

        verifyPayment()
    }, [sessionId, navigate])

    const handleReturnToPayments = () => {
        navigate('/payments')
    }

    return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 2,
                    borderTop: '5px solid #4caf50',
                }}
            >
                <CheckCircle
                    sx={{
                        fontSize: 64,
                        color: '#4caf50',
                        mb: 2,
                    }}
                />

                <Typography variant="h4" gutterBottom fontWeight="bold">
                    Payment Successful!
                </Typography>

                <Typography variant="body1" paragraph color="text.secondary">
                    Thank you for your payment. Your transaction has been
                    completed successfully.
                </Typography>

                {loading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            my: 3,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : paymentDetails ? (
                    <Box
                        sx={{
                            my: 3,
                            p: 2,
                            backgroundColor: 'rgba(76, 175, 80, 0.1)',
                            borderRadius: 1,
                        }}
                    >
                        <Typography variant="subtitle1" gutterBottom>
                            Transaction Reference:{' '}
                            <strong>{paymentDetails.referenceId}</strong>
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                            Amount Paid:{' '}
                            <strong>
                                Rs. {paymentDetails.amount?.toLocaleString()}
                            </strong>
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                            Payment Method:{' '}
                            <strong>{paymentDetails.paymentMethod}</strong>
                        </Typography>
                        <Typography variant="body2">
                            Date:{' '}
                            <strong>
                                {new Date(
                                    paymentDetails.createdAt
                                ).toLocaleDateString()}
                            </strong>
                        </Typography>
                        <Chip
                            label="Paid"
                            color="success"
                            size="small"
                            sx={{ mt: 2 }}
                        />
                    </Box>
                ) : null}

                <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<ArrowBack />}
                    onClick={handleReturnToPayments}
                    sx={{ borderRadius: 1.5, mt: 2 }}
                >
                    Return to Payments
                </Button>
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

export default PaymentSuccess
