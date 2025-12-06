import React from 'react'
import {
    Box,
    Typography,
    Card,
    CardContent,
    Chip,
    Stack,
    Tooltip,
} from '@mui/material'
import { AccessTime as TimeIcon } from '@mui/icons-material'

const PendingPaymentsCard = ({ payments }) => {
    // Sort payments by due date (closest first)
    const sortedPayments = [...payments].sort((a, b) => {
        return new Date(a.dueDate) - new Date(b.dueDate)
    })

    return (
        <Card
            sx={{
                width: '100%',
                maxWidth: {
                    xs: '100%', // Full width on extra small screens
                    sm: '480px', // Fixed width on small screens
                    md: '560px', // Slightly wider on medium screens
                    lg: '600px', // Maximum width on large screens
                },
                margin: 'auto', // Center the card
            }}
        >
            <CardContent>
                <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                        fontSize: {
                            xs: '1rem', // Smaller on extra small screens
                            sm: '1.25rem', // Normal size on small and above
                        },
                    }}
                >
                    Upcoming Payments
                </Typography>
                <Stack
                    spacing={2}
                    sx={{
                        maxHeight: {
                            xs: '300px', // Limited height on small screens
                            sm: '400px', // Slightly more on small screens
                            md: '450px', // More space on medium screens
                        },
                        overflowY: 'auto', // Scrollable if content is long
                    }}
                >
                    {sortedPayments.map((payment) => (
                        <Box
                            key={payment.studentId}
                            sx={{
                                display: 'flex',
                                flexDirection: {
                                    xs: 'column', // Stacked on extra small screens
                                    sm: 'row', // Inline on small and above
                                },
                                justifyContent: 'space-between',
                                alignItems: {
                                    xs: 'flex-start', // Left-aligned on small screens
                                    sm: 'center', // Centered on small and above
                                },
                                gap: {
                                    xs: 1, // Small gap on extra small screens
                                    sm: 2, // Larger gap on small and above
                                },
                                padding: {
                                    xs: 1, // Some padding on extra small screens
                                    sm: 1, // No padding on small and above
                                },
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 1,
                            }}
                        >
                            <Box>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        fontSize: {
                                            xs: '0.875rem', // Smaller text on extra small screens
                                            sm: '1rem', // Normal size on small and above
                                        },
                                        width: {
                                            xs: '100%', // Full width on extra small screens
                                            sm: 'auto', // Auto width on small and above
                                        },
                                        fontWeight: 'medium',
                                    }}
                                >
                                    {payment.name}
                                </Typography>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        mt: 0.5,
                                        color: 'text.secondary',
                                    }}
                                >
                                    <TimeIcon
                                        sx={{ fontSize: '0.875rem', mr: 0.5 }}
                                    />
                                    <Typography variant="caption">
                                        Due: {payment.dueDate}
                                    </Typography>
                                </Box>
                            </Box>
                            <Tooltip title={payment.status}>
                                <Chip
                                    label={`Rs. ${payment.balance.toLocaleString()}`}
                                    color={
                                        payment.status === 'Overdue'
                                            ? 'error'
                                            : 'warning'
                                    }
                                    size="small"
                                    sx={{
                                        width: {
                                            xs: '100%', // Full width on extra small screens
                                            sm: 'auto', // Auto width on small and above
                                        },
                                    }}
                                />
                            </Tooltip>
                        </Box>
                    ))}
                </Stack>
                {sortedPayments.length === 0 && (
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            textAlign: 'center',
                            padding: 2,
                            fontSize: {
                                xs: '0.75rem', // Smaller on extra small screens
                                sm: '0.875rem', // Normal size on small and above
                            },
                        }}
                    >
                        No upcoming payments
                    </Typography>
                )}
            </CardContent>
        </Card>
    )
}

export default PendingPaymentsCard
