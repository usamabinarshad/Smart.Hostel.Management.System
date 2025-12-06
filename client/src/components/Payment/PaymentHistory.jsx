import { useState } from 'react'
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    IconButton,
    Chip,
} from '@mui/material'
import {
    Download as DownloadIcon,
    CancelRounded as CancelRoundedIcon,
} from '@mui/icons-material'

const PaymentHistory = ({ paymentHistory, formatDate }) => {
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(5)

    // Handle pagination
    const handleChangePage = (event, newPage) => {
        setPage(newPage)
    }

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10))
        setPage(0)
    }

    const handleDownloadReceipt = (id) => {
        console.log(`Downloading receipt for payment: ${id}`)
    }
    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
                Payment History
            </Typography>

            {paymentHistory.length === 0 ? (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        py: 4,
                    }}
                >
                    <CancelRoundedIcon color="error" sx={{ mr: 1 }} />
                    <Typography>No payment history yet</Typography>
                </Box>
            ) : (
                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{ mt: 2 }}
                >
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead>
                            <TableRow
                                sx={{
                                    backgroundColor: '#f5f5f5',
                                }}
                            >
                                <TableCell>Date</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell>Payment Method</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Receipt</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paymentHistory
                                .slice(
                                    page * rowsPerPage,
                                    page * rowsPerPage + rowsPerPage
                                )
                                .map((payment, index) => (
                                    <TableRow key={index} hover>
                                        <TableCell>
                                            {formatDate(payment.date)}
                                        </TableCell>
                                        <TableCell>
                                            {payment.description}
                                        </TableCell>
                                        <TableCell>
                                            Rs.{' '}
                                            {payment.amount.toLocaleString()}
                                        </TableCell>
                                        <TableCell>{payment.method}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={payment.status}
                                                size="small"
                                                sx={{
                                                    backgroundColor:
                                                        payment.status ===
                                                        'Successful'
                                                            ? '#4caf50'
                                                            : payment.status ===
                                                              'Failed'
                                                            ? '#f44336'
                                                            : payment.status ===
                                                              'Pending'
                                                            ? '#ff9800'
                                                            : '#2196f3',
                                                    color: 'white',
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton
                                                size="small"
                                                onClick={() =>
                                                    handleDownloadReceipt(
                                                        payment._id
                                                    )
                                                }
                                                title="Download Receipt"
                                            >
                                                <DownloadIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={paymentHistory.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </TableContainer>
            )}
        </Box>
    )
}

export default PaymentHistory
