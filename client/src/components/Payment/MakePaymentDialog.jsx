import { useState } from 'react'
import {
    Button,
    Stack,
    TextField,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Alert,
    InputAdornment,
    Collapse,
    CircularProgress,
} from '@mui/material'
import {
    Close as CloseIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
} from '@mui/icons-material'
import axios from 'axios'

const MakePaymentDialog = ({
    setLoading,
    paymentHistory,
    makePaymentDialogOpen,
    handleMakePaymentDialogClose,
    paymentAmount,
    paymentMethods,
    selectedPaymentMethod,
    showScheduleOptions,
    selectedUpcomingPayment,
    setPaymentHistory,
    setMakePaymentDialogOpen,
    setPaymentAmount,
    setSelectedPaymentMethod,
    setShowScheduleOptions,
    showNotification,
}) => {
    const [processing, setProcessing] = useState(false)
    const [scheduleDate, setScheduleDate] = useState(
        new Date().toISOString().split('T')[0]
    )

    // Handle new payment submission
    const handleSubmitPayment = async () => {
        if (showScheduleOptions) {
            handleSchedulePayment()
            return
        }

        setProcessing(true)
        setLoading(true)

        try {
            // Get the selected payment method details
            const selectedMethod = paymentMethods.find(
                (pm) => pm._id === selectedPaymentMethod
            )

            const paymentData = {
                amount: parseFloat(paymentAmount),
                itemName: selectedUpcomingPayment
                    ? selectedUpcomingPayment.description
                    : 'Hostel Fee Payment',
                paymentMethodName: selectedMethod?.name || 'Default Method',
                paymentMethodId: selectedPaymentMethod,
            }

            // If we have a selected upcoming payment, include its ID
            if (selectedUpcomingPayment && selectedUpcomingPayment._id) {
                paymentData.upcomingPaymentId = selectedUpcomingPayment._id
            }

            const res = await axios.post(
                'http://localhost:5000/api/payments/create-checkout-session',
                paymentData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            // Redirect to the Stripe checkout page
            window.location.href = res.data.url
        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                    'An error occurred during payment processing. Please try again later.',
                'error'
            )
            console.error(
                'Payment error:',
                error.response?.data || error.message
            )
        } finally {
            setProcessing(false)
            setLoading(false)
        }
    }

    // Handle scheduled payment
    const handleSchedulePayment = async () => {
        setProcessing(true)
        setLoading(true)
        try {
            // Get the selected payment method details
            const selectedMethod = paymentMethods.find(
                (pm) => pm.id === selectedPaymentMethod
            )

            const res = await axios.post(
                'http://localhost:5000/api/payments/schedule-payment',
                {
                    amount: paymentAmount,
                    itemName: 'Scheduled Hostel Fee Payment',
                    scheduledDate: scheduleDate,
                    paymentMethodName: selectedMethod?.name || 'Default Method',
                    paymentMethodId: selectedPaymentMethod,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            // Add scheduled payment to local payment history
            const newScheduledPayment = {
                id: `scheduled-${Date.now()}`,
                amount: Number(paymentAmount),
                date: scheduleDate,
                status: 'Scheduled',
                method: selectedMethod?.name || 'Unknown Method',
                description: 'Scheduled Payment',
                referenceNo:
                    res.data.referenceId ||
                    `SCH${Math.floor(Math.random() * 9000000) + 1000000}`,
            }

            setPaymentHistory([newScheduledPayment, ...paymentHistory])

            showNotification('Payment successfully scheduled!', 'success')
            setTimeout(() => {
                handleCloseNotification()
                setMakePaymentDialogOpen(false)
            }, 2000)
        } catch (error) {
            showNotification(
                error.response?.data?.message ||
                    'An error occurred while scheduling your payment. Please try again later.',
                'error'
            )
            console.error(
                'Scheduling error:',
                error.response?.data || error.message
            )
        } finally {
            setProcessing(false)
            setLoading(false)
        }
    }

    return (
        <Dialog
            open={makePaymentDialogOpen}
            onClose={handleMakePaymentDialogClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                Make a Payment
                <IconButton
                    aria-label="close"
                    onClick={handleMakePaymentDialogClose}
                    sx={{ position: 'absolute', right: 8, top: 8 }}
                    disabled={processing}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    <TextField
                        label="Amount"
                        fullWidth
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    Rs.
                                </InputAdornment>
                            ),
                        }}
                        disabled={processing}
                    />

                    <TextField
                        select
                        label="Payment Method"
                        fullWidth
                        value={selectedPaymentMethod}
                        onChange={(e) =>
                            setSelectedPaymentMethod(e.target.value)
                        }
                        disabled={processing}
                    >
                        {paymentMethods.map((method, index) => (
                            <MenuItem key={index} value={method._id}>
                                {method.name}{' '}
                                {method.isDefault ? '(Default)' : ''}
                            </MenuItem>
                        ))}
                    </TextField>

                    <Button
                        startIcon={
                            showScheduleOptions ? (
                                <ExpandLessIcon />
                            ) : (
                                <ExpandMoreIcon />
                            )
                        }
                        onClick={() =>
                            setShowScheduleOptions(!showScheduleOptions)
                        }
                        sx={{ alignSelf: 'flex-start' }}
                        disabled={processing}
                    >
                        {showScheduleOptions
                            ? 'Hide Schedule Options'
                            : 'Schedule for Later'}
                    </Button>

                    <Collapse in={showScheduleOptions}>
                        <Stack spacing={2}>
                            <TextField
                                label="Payment Date"
                                type="date"
                                fullWidth
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                value={scheduleDate}
                                onChange={(e) =>
                                    setScheduleDate(e.target.value)
                                }
                                disabled={processing}
                                inputProps={{
                                    min: new Date().toISOString().split('T')[0],
                                }}
                            />
                            <Alert severity="info">
                                Scheduled payments will be processed
                                automatically on the selected date.
                            </Alert>
                        </Stack>
                    </Collapse>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button
                    onClick={handleMakePaymentDialogClose}
                    variant="outlined"
                    sx={{ borderRadius: 1.5 }}
                    disabled={processing}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    sx={{
                        borderRadius: 1.5,
                        backgroundColor: '#ff5023',
                        '&:hover': {
                            backgroundColor: '#e64a20',
                        },
                    }}
                    onClick={handleSubmitPayment}
                    disabled={
                        !paymentAmount || !selectedPaymentMethod || processing
                    }
                    startIcon={
                        processing && (
                            <CircularProgress size={20} color="inherit" />
                        )
                    }
                >
                    {processing
                        ? 'Processing...'
                        : showScheduleOptions
                        ? 'Schedule Payment'
                        : 'Pay Now'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default MakePaymentDialog
