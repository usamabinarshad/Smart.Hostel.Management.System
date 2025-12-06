import { Box, Container, Paper, Typography } from '@mui/material'
import Grid from '@mui/material/Grid2'
import { paperStyles } from '../../theme/commonStyles'

const AuthLayout = ({
    children,
    title = 'Smart HostelHub',
    subtitle = 'Your complete hostel management solution',
    quote,
}) => {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: 'background.default',
                display: 'flex',
                alignItems: 'center',
            }}
        >
            <Container maxWidth="lg">
                <Paper elevation={6} sx={paperStyles}>
                    <Grid container spacing={2}>
                        <Grid
                            size={{ xs: 12, md: 6 }}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                p: 4,
                                backgroundColor: '#FFF5F2',
                            }}
                        >
                            <Box
                                component="img"
                                src="/icon.png"
                                alt="Smart HostelHub Logo"
                                sx={{ mb: 1, width: '300px' }}
                            />
                            <Typography
                                variant="h4"
                                fontWeight="bold"
                                sx={{
                                    mb: 1,
                                    color: '#ff5023',
                                    textAlign: 'center',
                                }}
                            >
                                {title}
                            </Typography>
                            <Typography
                                variant="h6"
                                textAlign="center"
                                color="text.secondary"
                                sx={{ mb: 4 }}
                            >
                                {subtitle}
                            </Typography>
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: 3,
                                    backgroundColor: 'rgba(255, 80, 35, 0.05)',
                                    border: '1px solid rgba(255, 80, 35, 0.2)',
                                    maxWidth: 450,
                                }}
                            >
                                <Typography
                                    variant="body1"
                                    fontStyle="italic"
                                    textAlign="center"
                                    color="#ff5023"
                                >
                                    {quote}
                                </Typography>
                            </Box>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box sx={{ p: 4 }}>
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
                                    {children.header}
                                </Box>
                                {children.form}
                            </Box>
                        </Grid>
                    </Grid>
                </Paper>
            </Container>
        </Box>
    )
}

export default AuthLayout
