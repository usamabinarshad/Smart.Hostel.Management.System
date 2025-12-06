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
    FormControlLabel,
    Checkbox,
    Alert,
    CircularProgress,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { Close as CloseIcon } from '@mui/icons-material'
import axios from 'axios'

const AddPaymentMethodDialog = ({
    showNotification,
    open,
    handleClose,
    refreshPaymentData,
}) => {
    // State variables for form
    const [paymentType, setPaymentType] = useState('')
    const [cardNumber, setCardNumber] = useState('')
    const [expiryDate, setExpiryDate] = useState('')
    const [cvv, setCvv] = useState('')
    const [nameOnCard, setNameOnCard] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [accountHolderName, setAccountHolderName] = useState('')
    const [accountType, setAccountType] = useState('savings')
    const [bankName, setBankName] = useState('')
    const [isDefault, setIsDefault] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Reset form
    const resetForm = () => {
        setPaymentType('')
        setCardNumber('')
        setExpiryDate('')
        setCvv('')
        setNameOnCard('')
        setAccountNumber('')
        setAccountHolderName('')
        setAccountType('savings')
        setBankName('')
        setIsDefault(false)
        setError(null)
    }

    // Handle close with reset
    const handleDialogClose = () => {
        resetForm()
        handleClose()
    }

    // Handle submit
    const handleSubmit = async () => {
        setLoading(true)
        setError(null)

        try {
            // Validate inputs based on payment type
            if (!paymentType) {
                throw new Error('Please select a payment method type')
            }

            if (paymentType === 'credit' || paymentType === 'debit') {
                if (!cardNumber || !expiryDate || !cvv || !nameOnCard) {
                    throw new Error('Please fill in all card details')
                }
            } else if (paymentType === 'bank') {
                if (
                    !accountNumber ||
                    !accountHolderName ||
                    !accountType ||
                    !bankName
                ) {
                    throw new Error('Please fill in all bank account details')
                }
            }

            // Prepare data for API based on payment type
            const paymentMethodData = {
                type: paymentType,
                isDefault: isDefault,
            }

            if (paymentType === 'credit' || paymentType === 'debit') {
                paymentMethodData.cardNumber = cardNumber
                paymentMethodData.expiryDate = expiryDate
                paymentMethodData.nameOnCard = nameOnCard
                // CVV is not stored for security reasons
            } else if (paymentType === 'bank') {
                paymentMethodData.accountNumber = accountNumber
                paymentMethodData.accountHolderName = accountHolderName
                paymentMethodData.accountType = accountType
                paymentMethodData.bankName = bankName
            }

            // Make API call to add payment method
            await axios.post(
                'http://localhost:5000/api/payments/methods',
                paymentMethodData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            'token'
                        )}`,
                    },
                }
            )

            // Close dialog and refresh data
            handleDialogClose()
            refreshPaymentData()
        } catch (error) {
            console.error('Error adding payment method:', error)
            showNotification(
                error.response?.data?.message ||
                    error.message ||
                    'Failed to add payment method',
                'error'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onClose={handleDialogClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                Add Payment Method
                <IconButton
                    aria-label="close"
                    onClick={handleDialogClose}
                    sx={{ position: 'absolute', right: 8, top: 8 }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Stack spacing={3} sx={{ mt: 1 }}>
                    <TextField
                        select
                        label="Payment Method Type"
                        fullWidth
                        value={paymentType}
                        onChange={(e) => setPaymentType(e.target.value)}
                    >
                        <MenuItem value="credit">Credit Card</MenuItem>
                        <MenuItem value="debit">Debit Card</MenuItem>
                        <MenuItem value="bank">Bank Account</MenuItem>
                    </TextField>

                    {(paymentType === 'credit' || paymentType === 'debit') && (
                        <>
                            <TextField
                                label="Card Number"
                                fullWidth
                                placeholder="XXXX XXXX XXXX XXXX"
                                value={cardNumber}
                                onChange={(e) =>
                                    setCardNumber(
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .replace(/(\d{4})(?=\d)/g, '$1 ')
                                    )
                                }
                                slotProps={{ htmlInput: { maxLength: 19 } }}
                                required
                            />
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        label="Expiry Date"
                                        fullWidth
                                        placeholder="MM/YY"
                                        value={expiryDate}
                                        onChange={(e) =>
                                            setExpiryDate(e.target.value)
                                        }
                                        slotProps={{
                                            htmlInput: { maxLength: 5 },
                                        }}
                                        required
                                    />
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <TextField
                                        label="CVV"
                                        fullWidth
                                        placeholder="XXX"
                                        value={cvv}
                                        onChange={(e) => setCvv(e.target.value)}
                                        slotProps={{
                                            htmlInput: { maxLength: 3 },
                                        }}
                                        type="password"
                                        required
                                    />
                                </Grid>
                            </Grid>
                            <TextField
                                label="Name on Card"
                                fullWidth
                                value={nameOnCard}
                                onChange={(e) => setNameOnCard(e.target.value)}
                                required
                            />
                        </>
                    )}

                    {paymentType === 'bank' && (
                        <>
                            <TextField
                                label="Bank Name"
                                fullWidth
                                value={bankName}
                                onChange={(e) => setBankName(e.target.value)}
                                required
                            />
                            <TextField
                                label="Account Number"
                                fullWidth
                                value={accountNumber}
                                onChange={(e) =>
                                    setAccountNumber(e.target.value)
                                }
                                required
                            />
                            <TextField
                                label="Account Holder Name"
                                fullWidth
                                value={accountHolderName}
                                onChange={(e) =>
                                    setAccountHolderName(e.target.value)
                                }
                                required
                            />
                            <TextField
                                select
                                label="Account Type"
                                fullWidth
                                value={accountType}
                                onChange={(e) => setAccountType(e.target.value)}
                                required
                            >
                                <MenuItem value="savings">Savings</MenuItem>
                                <MenuItem value="current">Current</MenuItem>
                            </TextField>
                        </>
                    )}

                    {paymentType && (
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={isDefault}
                                    onChange={(e) =>
                                        setIsDefault(e.target.checked)
                                    }
                                />
                            }
                            label="Set as default payment method"
                        />
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button
                    onClick={handleDialogClose}
                    variant="outlined"
                    sx={{ borderRadius: 1.5 }}
                    disabled={loading}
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
                    onClick={handleSubmit}
                    disabled={!paymentType || loading}
                    startIcon={
                        loading && (
                            <CircularProgress size={20} color="inherit" />
                        )
                    }
                >
                    {loading ? 'Adding...' : 'Add Payment Method'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default AddPaymentMethodDialog
