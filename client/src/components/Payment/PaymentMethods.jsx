import { Box, Typography, Card, CardContent, Button, Chip } from '@mui/material'
import Grid from '@mui/material/Grid2'
import {
    CreditCard as CardIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    AccountBalance as BankIcon,
    CancelRounded as CancelRoundedIcon,
} from '@mui/icons-material'
import axios from 'axios'

const PaymentMethods = ({
    showNotification,
    paymentMethods,
    handleAddPaymentMethodDialogOpen,
    refreshPaymentData,
}) => {
    // Handle remove payment method
    const handleRemovePaymentMethod = async (id) => {
        try {
            await axios.delete(
                `http://localhost:5000/api/payments/methods/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            refreshPaymentData()
        } catch (error) {
            console.error('Error removing payment method:', error)
            showNotification(
                error.response?.data?.message ||
                    'Failed to remove payment data. Please contact the admin...',
                'error'
            )
        }
    }

    // Handle setting default payment method
    const handleSetDefault = async (id) => {
        try {
            await axios.put(
                `http://localhost:5000/api/payments/methods/${id}/default`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )
            refreshPaymentData()
        } catch (error) {
            console.error('Error setting default payment method:', error)
            showNotification(
                error.response?.data?.message ||
                    'Error setting default payment method. Please contact the admin...',
                'error'
            )
        }
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                }}
            >
                <Typography variant="h6">Saved Payment Methods</Typography>
                <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    sx={{ borderRadius: 1.5 }}
                    onClick={handleAddPaymentMethodDialogOpen}
                >
                    Add New Method
                </Button>
            </Box>
            {paymentMethods.length === 0 ? (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        py: 4,
                    }}
                >
                    <CancelRoundedIcon color="error" sx={{ mr: 1 }} />
                    <Typography>No payment methods added yet</Typography>
                </Box>
            ) : (
                <Grid container spacing={2}>
                    {paymentMethods.map((method, index) => (
                        <Grid
                            size={{
                                xs: 12,
                                sm: 6,
                                md: 4,
                            }}
                            key={index}
                        >
                            <Card
                                variant="outlined"
                                sx={{
                                    position: 'relative',
                                    height: '100%',
                                    borderColor: method.isDefault
                                        ? '#ff5023'
                                        : 'divider',
                                    borderWidth: method.isDefault ? 2 : 1,
                                }}
                            >
                                {method.isDefault && (
                                    <Chip
                                        label="Default"
                                        size="small"
                                        sx={{
                                            position: 'absolute',
                                            top: 10,
                                            right: 10,
                                            backgroundColor: '#ff5023',
                                            color: 'white',
                                        }}
                                    />
                                )}
                                <CardContent>
                                    <Box
                                        sx={{
                                            mb: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        {method.type === 'credit' ||
                                        method.type === 'debit' ? (
                                            <CardIcon
                                                sx={{
                                                    mr: 1,
                                                    color: '#ff5023',
                                                }}
                                            />
                                        ) : (
                                            <BankIcon
                                                sx={{
                                                    mr: 1,
                                                    color: '#ff5023',
                                                }}
                                            />
                                        )}
                                        <Typography variant="h6">
                                            {method.type
                                                .charAt(0)
                                                .toUpperCase() +
                                                method.type.slice(1)}
                                        </Typography>
                                    </Box>
                                    <Typography variant="body1" gutterBottom>
                                        {method.name}
                                    </Typography>
                                    {(method.type === 'credit' ||
                                        method.type === 'debit') && (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Expires: {method.expiryDate}
                                        </Typography>
                                    )}
                                    {method.type === 'Bank Account' && (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Account Type: {method.type}
                                        </Typography>
                                    )}

                                    <Box
                                        sx={{
                                            mt: 2,
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                        }}
                                    >
                                        <Button
                                            size="small"
                                            color="error"
                                            startIcon={<DeleteIcon />}
                                            onClick={() =>
                                                handleRemovePaymentMethod(
                                                    method._id
                                                )
                                            }
                                        >
                                            Remove
                                        </Button>
                                        {!method.isDefault && (
                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    handleSetDefault(method._id)
                                                }
                                            >
                                                Set Default
                                            </Button>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    )
}

export default PaymentMethods
