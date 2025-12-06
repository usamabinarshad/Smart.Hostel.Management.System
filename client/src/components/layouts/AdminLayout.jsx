import { useContext, useState } from 'react'
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemIcon,
    ListItemText,
    Container,
    useMediaQuery,
} from '@mui/material'
import {
    Menu as MenuIcon,
    ChevronLeft as ChevronLeftIcon,
    Dashboard as DashboardIcon,
    Hotel as HotelIcon,
    Bookmark as BookmarkIcon,
    Payment as PaymentIcon,
    Person as PersonIcon,
    Logout as LogoutIcon,
    PeopleAlt as PeopleIcon,
    Settings as SettingsIcon,
} from '@mui/icons-material'
import { Link, useLocation } from 'react-router-dom'
import { theme } from '../../theme/theme'
import { AuthContext } from '../../context/AuthContext'

const drawerWidth = 240

// Admin-specific menu items
const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
    { text: 'Rooms', icon: <HotelIcon />, path: '/admin/rooms' },
    { text: 'Bookings', icon: <BookmarkIcon />, path: '/admin/bookings' },
    { text: 'Payments', icon: <PaymentIcon />, path: '/admin/payments' },
    { text: 'Students', icon: <PeopleIcon />, path: '/admin/students' },
    { text: 'Profile', icon: <PersonIcon />, path: '/admin/profile' },
    { text: 'Logout', icon: <LogoutIcon />, path: '/login' },
]

function AdminLayout({ children, title }) {
    const { logout } = useContext(AuthContext)
    // Detect screen size
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'))
    const isLaptop = useMediaQuery(theme.breakpoints.between('md', 'lg'))
    const isDesktop = useMediaQuery(theme.breakpoints.up('lg'))

    const location = useLocation()
    const [open, setOpen] = useState(!isMobile) // Keep open for larger screens, closed for mobile

    const handleDrawerOpen = () => {
        setOpen(true)
    }
    const handleDrawerClose = () => {
        setOpen(false)
    }

    const handleLogout = () => {
        logout()
        // Clear any additional localStorage items if needed
        localStorage.removeItem('userRole')
    }

    return (
        <Box sx={{ display: 'flex' }}>
            {/* AppBar - Responsive Behavior */}
            <AppBar
                position="fixed"
                sx={{
                    background: theme.palette.background.light,
                    zIndex: theme.zIndex.drawer + 1,
                    width: isMobile ? '100%' : `calc(100% - ${drawerWidth}px)`,
                    visibility: isMobile && open ? 'hidden' : 'visible',
                    marginLeft: open ? `${drawerWidth}px` : 0,
                    transition: theme.transitions.create(['width', 'margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.enteringScreen,
                    }),
                }}
            >
                <Toolbar>
                    {/* Show menu button on smaller screens */}
                    {isMobile && (
                        <IconButton
                            color="inherit"
                            aria-label="open drawer"
                            onClick={handleDrawerOpen}
                            edge="start"
                            sx={{
                                marginRight: 2,
                            }}
                        >
                            <MenuIcon />
                        </IconButton>
                    )}

                    <Typography
                        variant={isMobile ? 'h6' : 'h5'}
                        noWrap
                        component="div"
                        color={theme.palette.primary.main}
                        sx={{ fontWeight: '500', flexGrow: 1 }}
                    >
                        {title || 'Admin Panel'}
                    </Typography>
                </Toolbar>
            </AppBar>

            {/* Drawer - Responsive Behavior */}
            <Drawer
                variant={isMobile ? 'temporary' : 'permanent'}
                open={open}
                onClose={handleDrawerClose}
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        backgroundColor: theme.palette.background.paper,
                        borderRight: '1px solid rgba(0, 0, 0, 0.12)',
                    },
                }}
            >
                {/* Sidebar Header */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: theme.spacing(0, 1),
                        mt: 1,
                        justifyContent: 'space-between',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                        <Box
                            component="img"
                            src="/icon.png"
                            alt="Smart HostelHub Logo"
                            sx={{ height: 40, mr: 1 }}
                        />
                        <Typography
                            variant="subtitle1"
                            color="primary.main"
                            fontWeight="bold"
                        >
                            HostelHub Admin
                        </Typography>
                    </Box>
                    {/* Hide close button on larger screens */}
                    {isMobile && (
                        <IconButton onClick={handleDrawerClose}>
                            <ChevronLeftIcon />
                        </IconButton>
                    )}
                </Box>
                <Divider />

                {/* Sidebar Menu */}
                <List>
                    {menuItems.map((item, index) => (
                        <ListItem
                            key={index}
                            component={Link}
                            to={item.path}
                            selected={location.pathname === item.path}
                            onClick={() => {
                                if (item.text === 'Logout') {
                                    handleLogout()
                                }
                                if (isMobile) {
                                    handleDrawerClose()
                                }
                            }}
                            sx={{
                                '&.Mui-selected': {
                                    backgroundColor: 'rgba(255, 80, 35, 0.08)',
                                    borderRight: '3px solid #ff5023',
                                    '& .MuiListItemIcon-root': {
                                        color: 'primary.main',
                                    },
                                    '& .MuiListItemText-primary': {
                                        color: 'primary.main',
                                        fontWeight: 'bold',
                                    },
                                },
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 80, 35, 0.04)',
                                },
                            }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItem>
                    ))}
                </List>
            </Drawer>

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: isMobile ? 2 : 3,
                    backgroundColor: 'background.default',
                    minHeight: '100vh',
                    transition: theme.transitions.create(['margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.enteringScreen,
                    }),
                }}
            >
                {/* Keeps spacing below AppBar */}
                <Box sx={{ ...theme.mixins.toolbar }} />
                <Container maxWidth="xl">{children}</Container>
            </Box>
        </Box>
    )
}

export default AdminLayout
