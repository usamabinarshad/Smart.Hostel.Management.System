import { useState } from 'react'
import {
    Paper,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Chip,
    Button,
    TablePagination,
    useMediaQuery,
    useTheme,
    Box,
    Typography,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material'
import {
    Receipt as ReceiptIcon,
    Visibility as ViewIcon,
    CheckCircle as SuccessIcon,
    PendingActions as PendingIcon,
    Error as ErrorIcon,
    Schedule as ScheduleIcon,
} from '@mui/icons-material'
import axios from 'axios'

const StudentPaymentsList = ({ payments, type = 'history' }) => {
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [openReceipt, setOpenReceipt] = useState(false)
    const [selectedPayment, setSelectedPayment] = useState(null)

    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

    const handleChangePage = (event, newPage) => {
        setPage(newPage)
    }

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10))
        setPage(0)
    }

    const handleViewReceipt = async (paymentId) => {
        try {
            // Only fetch receipt if we're viewing payment history
            if (type === 'history') {
                const response = await axios.get(
                    `http://localhost:5000/api/payments/receipt/${paymentId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem(
                                'token'
                            )}`,
                        },
                    }
                )
                setSelectedPayment(response.data)
            } else {
                // For upcoming payments, just show the payment details
                const payment = payments.find((p) => p.studentId === paymentId)
                setSelectedPayment(payment)
            }
            setOpenReceipt(true)
        } catch (error) {
            console.error('Error fetching receipt:', error)
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Fully Paid':
            case 'Successful':
            case 'Paid':
                return <SuccessIcon fontSize="small" color="success" />
            case 'Pending':
            case 'Partially Paid':
                return <PendingIcon fontSize="small" color="warning" />
            case 'Scheduled':
                return <ScheduleIcon fontSize="small" color="info" />
            case 'Failed':
            case 'Overdue':
                return <ErrorIcon fontSize="small" color="error" />
            default:
                return <PendingIcon fontSize="small" color="action" />
        }
    }

    const renderMobileView = (payment) => (
        <TableRow key={payment.studentId}>
            <TableCell>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {getStatusIcon(payment.status)}
                        <Typography
                            variant="subtitle2"
                            sx={{ ml: 1, fontWeight: 'medium' }}
                        >
                            {payment.name}
                        </Typography>
                    </Box>

                    <Typography variant="body2" color="text.secondary">
                        Ref: {payment.studentId.substring(0, 10)}...
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                        Date: {payment.semester}
                    </Typography>

                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            mt: 1,
                        }}
                    >
                        <Typography variant="body2">
                            Amount: Rs. {payment.totalDue.toLocaleString()}
                        </Typography>
                        <Chip
                            label={payment.status}
                            color={
                                payment.status === 'Fully Paid' ||
                                payment.status === 'Successful' ||
                                payment.status === 'Paid'
                                    ? 'success'
                                    : payment.status === 'Partially Paid' ||
                                      payment.status === 'Pending'
                                    ? 'warning'
                                    : payment.status === 'Scheduled'
                                    ? 'info'
                                    : 'error'
                            }
                            size="small"
                        />
                    </Box>

                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={
                            type === 'history' ? <ReceiptIcon /> : <ViewIcon />
                        }
                        fullWidth
                        sx={{ mt: 1 }}
                        onClick={() =>
                            handleViewReceipt(
                                payment.paymentId || payment.studentId
                            )
                        }
                    >
                        {type === 'history' ? 'View Receipt' : 'View Details'}
                    </Button>
                </Box>
            </TableCell>
        </TableRow>
    )

    const renderHistoryTableHead = () => (
        <TableHead>
            <TableRow>
                <TableCell>Reference ID</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Actions</TableCell>
            </TableRow>
        </TableHead>
    )

    const renderUpcomingTableHead = () => (
        <TableHead>
            <TableRow>
                <TableCell>Description</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Actions</TableCell>
            </TableRow>
        </TableHead>
    )

    const renderHistoryDesktopView = (payment) => (
        <TableRow hover key={payment.studentId}>
            <TableCell>{payment.studentId}</TableCell>
            <TableCell>{payment.name}</TableCell>
            <TableCell>{payment.semester}</TableCell>
            <TableCell>Rs. {payment.totalDue.toLocaleString()}</TableCell>
            <TableCell align="center">
                <Chip
                    icon={getStatusIcon(payment.status)}
                    label={payment.status}
                    color={
                        payment.status === 'Fully Paid' ||
                        payment.status === 'Successful'
                            ? 'success'
                            : payment.status === 'Partially Paid' ||
                              payment.status === 'Pending'
                            ? 'warning'
                            : payment.status === 'Scheduled'
                            ? 'info'
                            : 'error'
                    }
                    size="small"
                />
            </TableCell>
            <TableCell align="center">
                <Tooltip title="View Receipt">
                    <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleViewReceipt(payment.paymentId)}
                    >
                        <ReceiptIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </TableCell>
        </TableRow>
    )

    const renderUpcomingDesktopView = (payment) => (
        <TableRow hover key={payment.studentId}>
            <TableCell>{payment.name}</TableCell>
            <TableCell>{payment.dueDate}</TableCell>
            <TableCell>Rs. {payment.totalDue.toLocaleString()}</TableCell>
            <TableCell align="center">
                <Chip
                    icon={getStatusIcon(payment.status)}
                    label={payment.status}
                    color={
                        payment.status === 'Paid'
                            ? 'success'
                            : payment.status === 'Overdue'
                            ? 'error'
                            : 'warning'
                    }
                    size="small"
                />
            </TableCell>
            <TableCell align="center">
                <Tooltip title="View Details">
                    <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleViewReceipt(payment.studentId)}
                    >
                        <ViewIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </TableCell>
        </TableRow>
    )

    return (
        <>
            <Paper
                sx={{
                    width: '100%',
                    overflow: 'auto',
                    boxShadow: isMobile ? 'none' : 1,
                }}
            >
                <TableContainer
                    sx={{
                        maxHeight: {
                            xs: 'calc(100vh - 250px)',
                            sm: 'calc(100vh - 300px)',
                        },
                    }}
                >
                    <Table
                        stickyHeader
                        aria-label={`${
                            type === 'history'
                                ? 'payment history'
                                : 'upcoming payments'
                        } table`}
                        sx={{
                            minWidth: isMobile ? 300 : 'auto',
                            '& .MuiTableCell-root': {
                                padding: isMobile ? '8px' : '16px',
                                fontSize: isMobile ? '0.75rem' : '0.875rem',
                            },
                        }}
                    >
                        {!isMobile &&
                            (type === 'history'
                                ? renderHistoryTableHead()
                                : renderUpcomingTableHead())}
                        <TableBody>
                            {payments
                                .slice(
                                    page * rowsPerPage,
                                    page * rowsPerPage + rowsPerPage
                                )
                                .map((payment) =>
                                    isMobile
                                        ? renderMobileView(payment)
                                        : type === 'history'
                                        ? renderHistoryDesktopView(payment)
                                        : renderUpcomingDesktopView(payment)
                                )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    sx={{
                        '& .MuiTablePagination-toolbar': {
                            flexWrap: 'wrap',
                            justifyContent: 'center',
                        },
                    }}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={payments.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>

            {/* Receipt/Details Dialog */}
            <Dialog
                open={openReceipt}
                onClose={() => setOpenReceipt(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    {type === 'history' ? 'Payment Receipt' : 'Payment Details'}
                </DialogTitle>
                <DialogContent dividers>
                    {selectedPayment && (
                        <Box>
                            {type === 'history' ? (
                                <>
                                    <Typography variant="h6" gutterBottom>
                                        {selectedPayment.payment?.description ||
                                            'Payment Receipt'}
                                    </Typography>

                                    <Box sx={{ mb: 2 }}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Transaction ID:{' '}
                                            {selectedPayment.payment
                                                ?.transactionId || 'N/A'}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Payment Date:{' '}
                                            {selectedPayment.payment?.date ||
                                                'N/A'}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Payment Method:{' '}
                                            {selectedPayment.payment?.method ||
                                                'N/A'}
                                        </Typography>
                                    </Box>

                                    <Typography variant="subtitle1">
                                        Payment Details
                                    </Typography>
                                    <Box sx={{ mt: 1, mb: 2 }}>
                                        {selectedPayment.items?.map(
                                            (item, index) => (
                                                <Box
                                                    key={index}
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        py: 0.5,
                                                        borderBottom:
                                                            index !==
                                                            selectedPayment
                                                                .items.length -
                                                                1
                                                                ? '1px solid'
                                                                : 'none',
                                                        borderColor: 'divider',
                                                    }}
                                                >
                                                    <Typography variant="body2">
                                                        {item.description}
                                                    </Typography>
                                                    <Typography variant="body2">
                                                        Rs.{' '}
                                                        {item.amount.toLocaleString()}
                                                    </Typography>
                                                </Box>
                                            )
                                        )}

                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                mt: 1,
                                                pt: 1,
                                                borderTop: '2px solid',
                                                borderColor: 'divider',
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            <Typography variant="subtitle2">
                                                Total
                                            </Typography>
                                            <Typography variant="subtitle2">
                                                Rs.{' '}
                                                {selectedPayment.payment?.total.toLocaleString() ||
                                                    '0'}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{ mt: 3, textAlign: 'center' }}>
                                        <Chip
                                            icon={getStatusIcon(
                                                selectedPayment.payment?.status
                                            )}
                                            label={
                                                selectedPayment.payment
                                                    ?.status || 'Unknown'
                                            }
                                            color={
                                                selectedPayment.payment
                                                    ?.status === 'Successful' ||
                                                selectedPayment.payment
                                                    ?.status === 'Fully Paid'
                                                    ? 'success'
                                                    : selectedPayment.payment
                                                          ?.status ===
                                                          'Pending' ||
                                                      selectedPayment.payment
                                                          ?.status ===
                                                          'Partially Paid'
                                                    ? 'warning'
                                                    : 'error'
                                            }
                                        />
                                    </Box>
                                </>
                            ) : (
                                <>
                                    <Typography variant="h6" gutterBottom>
                                        {selectedPayment.name ||
                                            'Payment Details'}
                                    </Typography>

                                    <Box sx={{ mb: 3 }}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Due Date:{' '}
                                            {selectedPayment.dueDate || 'N/A'}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Student ID:{' '}
                                            {selectedPayment.studentId || 'N/A'}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Semester:{' '}
                                            {selectedPayment.semester || 'N/A'}
                                        </Typography>
                                    </Box>

                                    <Typography variant="subtitle1">
                                        Fee Breakdown
                                    </Typography>
                                    <Box sx={{ mt: 1, mb: 2 }}>
                                        {selectedPayment.items?.map(
                                            (item, index) => (
                                                <Box
                                                    key={index}
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        py: 0.5,
                                                        borderBottom:
                                                            index !==
                                                            selectedPayment
                                                                .items?.length -
                                                                1
                                                                ? '1px solid'
                                                                : 'none',
                                                        borderColor: 'divider',
                                                    }}
                                                >
                                                    <Typography variant="body2">
                                                        {item.description}
                                                    </Typography>
                                                    <Typography variant="body2">
                                                        Rs.{' '}
                                                        {item.amount.toLocaleString()}
                                                    </Typography>
                                                </Box>
                                            )
                                        )}

                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                mt: 1,
                                                pt: 1,
                                                borderTop: '2px solid',
                                                borderColor: 'divider',
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            <Typography variant="subtitle2">
                                                Total Due
                                            </Typography>
                                            <Typography variant="subtitle2">
                                                Rs.{' '}
                                                {selectedPayment.totalDue.toLocaleString() ||
                                                    '0'}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{ mt: 3, textAlign: 'center' }}>
                                        <Chip
                                            icon={getStatusIcon(
                                                selectedPayment.status
                                            )}
                                            label={
                                                selectedPayment.status ||
                                                'Unknown'
                                            }
                                            color={
                                                selectedPayment.status ===
                                                'Paid'
                                                    ? 'success'
                                                    : selectedPayment.status ===
                                                      'Overdue'
                                                    ? 'error'
                                                    : 'warning'
                                            }
                                        />
                                    </Box>
                                </>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenReceipt(false)}>Close</Button>
                    {type === 'history' &&
                        selectedPayment?.payment?.status === 'Successful' && (
                            <Button
                                variant="contained"
                                startIcon={<ReceiptIcon />}
                                onClick={() => {
                                    // Download receipt functionality could be added here
                                    console.log(
                                        'Download receipt for:',
                                        selectedPayment
                                    )
                                    // Example implementation could be:
                                    // window.open(`/api/payment/download-receipt/${selectedPayment.payment.transactionId}`, '_blank');
                                }}
                            >
                                Download Receipt
                            </Button>
                        )}
                    {type !== 'history' &&
                        selectedPayment?.status !== 'Paid' && (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => {
                                    // Payment functionality could be added here
                                    console.log('Pay now for:', selectedPayment)
                                    setOpenReceipt(false)
                                    // Example implementation could redirect to payment page:
                                    // window.location.href = `/student/payment/${selectedPayment.studentId}`;
                                }}
                            >
                                Pay Now
                            </Button>
                        )}
                </DialogActions>
            </Dialog>
        </>
    )
}

export default StudentPaymentsList
