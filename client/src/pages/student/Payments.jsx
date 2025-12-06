import { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import {
    Box,
    Typography,
    LinearProgress,
    Paper,
    Tabs,
    Tab,
    Container,
    Alert,
    Snackbar,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    CreditCard as CardIcon,
    History as HistoryIcon,
} from '@mui/icons-material'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import PaymentSummary from '../../components/Payment/PaymentSummary'
import UpcomingPayments from '../../components/Payment/UpcomingPayments'
import PaymentMethods from '../../components/Payment/PaymentMethods'
import PaymentHistory from '../../components/Payment/PaymentHistory'
import AddPaymentMethodDialog from '../../components/Payment/AddPaymentMethodDialog'
import MakePaymentDialog from '../../components/Payment/MakePaymentDialog'
import Notification from '../../components/common/Notification'
import axios from 'axios'

const Payments = () => {
    const location = useLocation()
    const [paymentMethods, setPaymentMethods] = useState([])
    const [paymentHistory, setPaymentHistory] = useState([])
    const [upcomingPayments, setUpcomingPayments] = useState([])
    const [loading, setLoading] = useState(false)
    const [tabValue, setTabValue] = useState(0)
    const [addPaymentMethodDialogOpen, setAddPaymentMethodDialogOpen] =
        useState(false)
    const [makePaymentDialogOpen, setMakePaymentDialogOpen] = useState(false)
    const [paymentAmount, setPaymentAmount] = useState('')
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('')
    const [showScheduleOptions, setShowScheduleOptions] = useState(false)
    const [selectedUpcomingPayment, setSelectedUpcomingPayment] = useState(null)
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

    // Format date
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' }
        return new Date(dateString).toLocaleDateString(undefined, options)
    }

    // Fetch payment data from the backend
    const fetchPaymentData = useCallback(async () => {
        setLoading(true)

        try {
            // Fetch payment methods
            const methodsResponse = await axios.get(
                'http://localhost:5000/api/payments/methods',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            if (methodsResponse.status === 200) {
                setPaymentMethods(methodsResponse.data)
            }

            // Fetch payment history
            const historyResponse = await axios.get(
                'http://localhost:5000/api/payments/history',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            if (historyResponse.status === 200) {
                setPaymentHistory(historyResponse.data)
            }

            // Fetch upcoming payments
            const upcomingResponse = await axios.get(
                'http://localhost:5000/api/payments/upcoming',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            if (upcomingResponse.status === 200) {
                // Only show payments that are not yet paid
                const activePayments = upcomingResponse.data.filter(
                    (payment) =>
                        payment.status === 'Upcoming' ||
                        payment.status === 'Overdue'
                )

                setUpcomingPayments(activePayments)
            }
        } catch (error) {
            console.error('Error fetching payment data:', err)
            showNotification(
                error.response?.data?.message ||
                    'Failed to load payment data. Please try again later.',
                'error'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchPaymentData()

        // Check if we should open the payment dialog (from redirect)
        if (location.state?.openPaymentDialog) {
            handleMakePaymentDialogOpen()
        }
    }, [fetchPaymentData, location.state])

    // Handle tab change
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue)
    }

    // Handle addPaymentMethodDialog open/close
    const handleAddPaymentMethodDialogOpen = () => {
        setAddPaymentMethodDialogOpen(true)
    }

    const handleAddPaymentMethodDialogClose = () => {
        setAddPaymentMethodDialogOpen(false)
    }

    const handleMakePaymentDialogOpen = (upcomingPayment = null) => {
        setMakePaymentDialogOpen(true)

        // If an upcoming payment was passed in, use it
        if (upcomingPayment) {
            setSelectedUpcomingPayment(upcomingPayment)
            setPaymentAmount(upcomingPayment.amount.toString())
        } else {
            // Otherwise use the first upcoming payment or empty
            setSelectedUpcomingPayment(upcomingPayments[0] || null)
            setPaymentAmount(upcomingPayments[0]?.amount.toString() || '')
        }

        // Select a default payment method
        setSelectedPaymentMethod(
            paymentMethods.find((pm) => pm.isDefault)?._id ||
                paymentMethods[0]?._id ||
                ''
        )
    }

    const handleMakePaymentDialogClose = () => {
        setMakePaymentDialogOpen(false)
        setPaymentAmount('')
        setSelectedPaymentMethod('')
        setShowScheduleOptions(false)
        setSelectedUpcomingPayment(null)
    }

    return (
        <DashboardLayout title="Manage Payments">
            <Container maxWidth="xl">
                <Box sx={{ px: 2 }}>
                    <Typography
                        variant="h4"
                        align="center"
                        gutterBottom
                        sx={{ fontWeight: 'bold', color: 'secondary.light' }}
                    >
                        Payments
                    </Typography>

                    {loading && <LinearProgress sx={{ mb: 3 }} />}

                    <Grid container spacing={3}>
                        {/* Payment Summary Card */}
                        <PaymentSummary
                            upcomingPayments={upcomingPayments}
                            formatDate={formatDate}
                            paymentHistory={paymentHistory}
                            handleMakePaymentDialogOpen={
                                handleMakePaymentDialogOpen
                            }
                        />

                        {/* Upcoming Payments Card */}
                        <UpcomingPayments
                            upcomingPayments={upcomingPayments}
                            formatDate={formatDate}
                            handleMakePaymentDialogOpen={
                                handleMakePaymentDialogOpen
                            }
                        />

                        {/* Payment Methods & History Tabs */}
                        <Grid size={{ xs: 12 }}>
                            <Paper sx={{ borderRadius: 2 }}>
                                <Tabs
                                    value={tabValue}
                                    onChange={handleTabChange}
                                    variant="fullWidth"
                                    sx={{
                                        borderBottom: 1,
                                        borderColor: 'divider',
                                        mb: 2,
                                    }}
                                >
                                    <Tab
                                        icon={<CardIcon />}
                                        label="Payment Methods"
                                        iconPosition="start"
                                    />
                                    <Tab
                                        icon={<HistoryIcon />}
                                        label="Payment History"
                                        iconPosition="start"
                                    />
                                </Tabs>

                                {/* Payment Methods Tab Content */}
                                {tabValue === 0 && (
                                    <PaymentMethods
                                        showNotification={showNotification}
                                        paymentMethods={paymentMethods}
                                        handleAddPaymentMethodDialogOpen={
                                            handleAddPaymentMethodDialogOpen
                                        }
                                        refreshPaymentData={fetchPaymentData}
                                    />
                                )}

                                {/* Payment History Tab Content */}
                                {tabValue === 1 && (
                                    <PaymentHistory
                                        paymentHistory={paymentHistory}
                                        formatDate={formatDate}
                                    />
                                )}
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* Add Payment Method Dialog */}
                    <AddPaymentMethodDialog
                        showNotification={showNotification}
                        open={addPaymentMethodDialogOpen}
                        handleClose={handleAddPaymentMethodDialogClose}
                        refreshPaymentData={fetchPaymentData}
                    />

                    {/* Make Payment Dialog */}
                    <MakePaymentDialog
                        setLoading={setLoading}
                        paymentHistory={paymentHistory}
                        makePaymentDialogOpen={makePaymentDialogOpen}
                        handleMakePaymentDialogClose={
                            handleMakePaymentDialogClose
                        }
                        paymentAmount={paymentAmount}
                        paymentMethods={paymentMethods}
                        selectedPaymentMethod={selectedPaymentMethod}
                        showScheduleOptions={showScheduleOptions}
                        selectedUpcomingPayment={selectedUpcomingPayment}
                        setPaymentHistory={setPaymentHistory}
                        setMakePaymentDialogOpen={setMakePaymentDialogOpen}
                        setPaymentAmount={setPaymentAmount}
                        setSelectedPaymentMethod={setSelectedPaymentMethod}
                        setShowScheduleOptions={setShowScheduleOptions}
                        showNotification={showNotification}
                    />
                </Box>
            </Container>
            {/* Notification component */}
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={handleCloseNotification}
            />
        </DashboardLayout>
    )
}

export default Payments
