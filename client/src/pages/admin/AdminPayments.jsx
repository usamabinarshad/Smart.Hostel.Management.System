import { useState, useEffect } from 'react'
import { Box, Skeleton, Typography, Tabs, Tab } from '@mui/material'
import Grid from '@mui/material/Grid2'
import AdminLayout from '../../components/layouts/AdminLayout'
import PaymentOverview from '../../components/admin/Payment/PaymentOverview'
import PendingPaymentsCard from '../../components/admin/Payment/PendingPaymentsCard'
import StudentPaymentsList from '../../components/admin/Payment/StudentsPaymentsList'
import axios from 'axios'

const AdminPayments = () => {
    const [tabValue, setTabValue] = useState(0)
    const [paymentData, setPaymentData] = useState({
        upcomingPayments: [],
        paymentHistory: [],
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                setLoading(true)
                // Get all payment history and upcoming payments records
                const response = await axios.get(
                    'http://localhost:5000/api/payments/adminPayments',
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem(
                                'token'
                            )}`,
                        },
                    }
                )

                if (response.status === 200) {
                    setPaymentData({
                        upcomingPayments: response.data.upcomingPayments || [],
                        paymentHistory: response.data.paymentHistory || [],
                    })
                }
            } catch (error) {
                console.error('Error fetching payment data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchPayments()
    }, [])

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue)
    }

    // Transform payment history data for the components
    const transformedPayments = paymentData.paymentHistory.map((payment) => ({
        studentId: payment.referenceNo,
        name: payment.description,
        semester: new Date(payment.date).toLocaleDateString(),
        totalDue: payment.amount,
        paid: payment.status === 'Successful' ? payment.amount : 0,
        balance: payment.status === 'Successful' ? 0 : payment.amount,
        status:
            payment.status === 'Successful'
                ? 'Fully Paid'
                : payment.status === 'Pending'
                ? 'Pending'
                : payment.status === 'Scheduled'
                ? 'Scheduled'
                : 'Failed',
        receiptUrl: payment.receiptUrl,
        paymentId: payment._id,
    }))

    // Transform upcoming payments data
    const pendingPayments = paymentData.upcomingPayments.map((payment) => ({
        studentId: payment._id,
        name: payment.description,
        totalDue: payment.amount,
        paid: 0,
        balance: payment.amount,
        status: payment.status,
        dueDate: new Date(payment.dueDate).toLocaleDateString(),
    }))

    if (loading) {
        return (
            <AdminLayout title="Manage Payments">
                <Box sx={{ mb: 3 }}>
                    <Skeleton variant="rectangular" height={60} />
                </Box>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4].map((item) => (
                        <Grid key={item} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                            <Skeleton variant="rectangular" height={220} />
                            <Skeleton
                                variant="text"
                                height={60}
                                sx={{ mt: 1 }}
                            />
                            <Skeleton variant="text" height={40} />
                            <Skeleton
                                variant="rectangular"
                                height={40}
                                sx={{ mt: 1 }}
                            />
                        </Grid>
                    ))}
                </Grid>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout title="Manage Payments">
            <Box>
                <Typography
                    variant="h4"
                    gutterBottom
                    sx={{ fontWeight: 'bold', color: 'secondary.light' }}
                >
                    Payment Management
                </Typography>
                <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                >
                    Manage and track all payment transactions
                </Typography>

                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    sx={{ mb: 3 }}
                >
                    <Tab label="Payment Overview" />
                    <Tab label="Payment History" />
                    <Tab label="Upcoming Payments" />
                </Tabs>

                {tabValue === 0 && (
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <PaymentOverview
                                payments={transformedPayments}
                                upcomingPayments={pendingPayments}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <PendingPaymentsCard payments={pendingPayments} />
                        </Grid>
                    </Grid>
                )}

                {tabValue === 1 && (
                    <StudentPaymentsList
                        payments={transformedPayments}
                        type="history"
                    />
                )}

                {tabValue === 2 && (
                    <StudentPaymentsList
                        payments={pendingPayments}
                        type="upcoming"
                    />
                )}
            </Box>
        </AdminLayout>
    )
}

export default AdminPayments
