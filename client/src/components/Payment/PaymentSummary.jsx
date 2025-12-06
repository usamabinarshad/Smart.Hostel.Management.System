import {
    Box,
    Typography,
    Card,
    CardContent,
    Button,
    Divider,
    Stack,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { ArrowDownward as ArrowDownIcon } from '@mui/icons-material'

const PaymentSummary = ({
    upcomingPayments,
    formatDate,
    paymentHistory,
    handleMakePaymentDialogOpen,
}) => {
    const handlePayNow = (upcomingPayment) => {
        handleMakePaymentDialogOpen(upcomingPayment)
    }
    return (
        <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Payment Summary
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <Stack spacing={2}>
                        <Box>
                            <Typography variant="body2" color="text.secondary">
                                Current Balance
                            </Typography>
                            <Typography
                                variant="h5"
                                color={
                                    upcomingPayments.length > 0
                                        ? 'error'
                                        : 'success'
                                }
                            >
                                Rs.{' '}
                                {upcomingPayments.length > 0
                                    ? upcomingPayments[0].amount.toLocaleString()
                                    : '0'}
                            </Typography>
                        </Box>

                        {upcomingPayments.length > 0 && (
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Next Payment Due
                                </Typography>
                                <Typography variant="body1">
                                    {formatDate(upcomingPayments[0].dueDate)}
                                </Typography>
                            </Box>
                        )}

                        <Box>
                            <Typography variant="body2" color="text.secondary">
                                Total Payments (All Time)
                            </Typography>
                            <Typography variant="body1">
                                Rs.{' '}
                                {paymentHistory
                                    .reduce(
                                        (total, payment) =>
                                            total + payment.amount,
                                        0
                                    )
                                    .toLocaleString()}
                            </Typography>
                        </Box>

                        <Button
                            variant="contained"
                            fullWidth
                            startIcon={<ArrowDownIcon />}
                            sx={{
                                mt: 2,
                                borderRadius: 1.5,
                                backgroundColor: '#ff5023',
                                '&:hover': {
                                    backgroundColor: '#e64a20',
                                },
                            }}
                            onClick={() => handlePayNow(upcomingPayments[0])}
                            disabled={upcomingPayments.length === 0}
                        >
                            Make a Payment
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
        </Grid>
    )
}

export default PaymentSummary
