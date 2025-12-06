import {
    Box,
    Typography,
    Card,
    CardContent,
    Button,
    Divider,
    Paper,
    Stack,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material'

const UpcomingPayments = ({
    upcomingPayments,
    formatDate,
    handleMakePaymentDialogOpen,
}) => {
    const handlePayNow = (upcomingPayment) => {
        handleMakePaymentDialogOpen(upcomingPayment)
    }
    return (
        <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Upcoming Payments
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    {upcomingPayments.length === 0 ? (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                py: 4,
                            }}
                        >
                            <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                            <Typography>No upcoming payments due</Typography>
                        </Box>
                    ) : (
                        <Stack spacing={2}>
                            {upcomingPayments.map((payment, index) => (
                                <Paper
                                    key={index}
                                    sx={{
                                        p: 2,
                                        borderRadius: 1,
                                    }}
                                >
                                    <Grid
                                        container
                                        spacing={2}
                                        alignItems="center"
                                    >
                                        <Grid
                                            size={{
                                                xs: 6,
                                                md: 3,
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Amount
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                fontWeight="medium"
                                            >
                                                Rs.{' '}
                                                {payment.amount.toLocaleString()}
                                            </Typography>
                                        </Grid>
                                        <Grid
                                            size={{
                                                xs: 6,
                                                md: 3,
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Due Date
                                            </Typography>
                                            <Typography variant="body1">
                                                {formatDate(payment.dueDate)}
                                            </Typography>
                                        </Grid>
                                        <Grid
                                            size={{
                                                xs: 12,
                                                md: 4,
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Description
                                            </Typography>
                                            <Typography variant="body1">
                                                {payment.description}
                                            </Typography>
                                        </Grid>
                                        <Grid
                                            size={{
                                                xs: 12,
                                                md: 2,
                                            }}
                                            sx={{
                                                display: 'flex',
                                                justifyContent: {
                                                    xs: 'flex-start',
                                                    md: 'flex-end',
                                                },
                                            }}
                                        >
                                            <Button
                                                variant="contained"
                                                size="small"
                                                sx={{
                                                    borderRadius: 1.5,
                                                    backgroundColor: '#4527a0',
                                                    '&:hover': {
                                                        backgroundColor:
                                                            '#3c2090',
                                                    },
                                                }}
                                                onClick={() =>
                                                    handlePayNow(payment)
                                                }
                                            >
                                                Pay Now
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </Paper>
                            ))}
                        </Stack>
                    )}
                </CardContent>
            </Card>
        </Grid>
    )
}

export default UpcomingPayments
