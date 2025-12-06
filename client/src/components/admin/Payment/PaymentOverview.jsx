import React from 'react'
import { Box, Typography, Card, CardContent } from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    Payment as MoneyIcon,
    Timeline as TimelineIcon,
    NotificationImportant as PendingIcon,
} from '@mui/icons-material'

const PaymentOverview = ({ payments, upcomingPayments }) => {
    // Calculate totals from real payment data
    const totalTransactions = payments.length
    const totalPaid = payments
        .filter((payment) => payment.status === 'Fully Paid')
        .reduce((sum, payment) => sum + payment.paid, 0)

    const totalPending = payments
        .filter((payment) => payment.status !== 'Fully Paid')
        .reduce((sum, payment) => sum + payment.totalDue, 0)

    const totalUpcoming = upcomingPayments.reduce(
        (sum, payment) => sum + payment.totalDue,
        0
    )

    return (
        <Card
            sx={{
                width: '100%',
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': {
                    boxShadow: 3,
                },
            }}
        >
            <CardContent>
                <Typography
                    variant="h6"
                    sx={{
                        mb: { xs: 2, sm: 3 },
                        fontSize: { xs: '1.2rem', sm: '1.5rem' },
                    }}
                >
                    Payment Overview
                </Typography>

                <Grid
                    container
                    spacing={{ xs: 2, sm: 3 }}
                    justifyContent="center"
                    alignItems="center"
                >
                    {/* Total Paid */}
                    <Grid
                        size={{ xs: 12, sm: 4 }}
                        sx={{
                            textAlign: { xs: 'center', sm: 'left' },
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: 'center',
                                justifyContent: {
                                    xs: 'center',
                                    sm: 'flex-start',
                                },
                            }}
                        >
                            <TimelineIcon
                                color="success"
                                sx={{
                                    mr: { xs: 0, sm: 1 },
                                    mb: { xs: 1, sm: 0 },
                                    fontSize: { xs: '1.5rem', sm: '2rem' },
                                }}
                            />
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        textAlign: { xs: 'center', sm: 'left' },
                                        fontSize: {
                                            xs: '0.8rem',
                                            sm: '0.9rem',
                                        },
                                    }}
                                >
                                    Total Paid
                                </Typography>
                                <Typography
                                    variant="h5"
                                    color="success.main"
                                    sx={{
                                        fontSize: {
                                            xs: '1.2rem',
                                            sm: '1.5rem',
                                        },
                                        textAlign: { xs: 'center', sm: 'left' },
                                    }}
                                >
                                    Rs. {totalPaid.toLocaleString()}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Total Pending */}
                    <Grid
                        size={{ xs: 12, sm: 4 }}
                        sx={{
                            textAlign: { xs: 'center', sm: 'left' },
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: 'center',
                                justifyContent: {
                                    xs: 'center',
                                    sm: 'flex-start',
                                },
                            }}
                        >
                            <MoneyIcon
                                color="warning"
                                sx={{
                                    mr: { xs: 0, sm: 1 },
                                    mb: { xs: 1, sm: 0 },
                                    fontSize: { xs: '1.5rem', sm: '2rem' },
                                }}
                            />
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        textAlign: { xs: 'center', sm: 'left' },
                                        fontSize: {
                                            xs: '0.8rem',
                                            sm: '0.9rem',
                                        },
                                    }}
                                >
                                    Pending Payments
                                </Typography>
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontSize: {
                                            xs: '1.2rem',
                                            sm: '1.5rem',
                                        },
                                        textAlign: { xs: 'center', sm: 'left' },
                                        color: 'warning.main',
                                    }}
                                >
                                    Rs. {totalPending.toLocaleString()}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Total Upcoming */}
                    <Grid
                        size={{ xs: 12, sm: 4 }}
                        sx={{
                            textAlign: { xs: 'center', sm: 'left' },
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: 'center',
                                justifyContent: {
                                    xs: 'center',
                                    sm: 'flex-start',
                                },
                            }}
                        >
                            <PendingIcon
                                color="info"
                                sx={{
                                    mr: { xs: 0, sm: 1 },
                                    mb: { xs: 1, sm: 0 },
                                    fontSize: { xs: '1.5rem', sm: '2rem' },
                                }}
                            />
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        textAlign: { xs: 'center', sm: 'left' },
                                        fontSize: {
                                            xs: '0.8rem',
                                            sm: '0.9rem',
                                        },
                                    }}
                                >
                                    Upcoming Due
                                </Typography>
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontSize: {
                                            xs: '1.2rem',
                                            sm: '1.5rem',
                                        },
                                        textAlign: { xs: 'center', sm: 'left' },
                                        color: 'info.main',
                                    }}
                                >
                                    Rs. {totalUpcoming.toLocaleString()}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Additional section showing total transactions */}
                    <Grid
                        size={{ xs: 12 }}
                        sx={{
                            textAlign: 'center',
                            mt: 2,
                            pt: 2,
                            borderTop: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            Total Transactions
                        </Typography>
                        <Typography
                            variant="h6"
                            sx={{
                                color: 'primary.main',
                                fontWeight: 'bold',
                            }}
                        >
                            {totalTransactions}
                        </Typography>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}

export default PaymentOverview
