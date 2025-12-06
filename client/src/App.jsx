import { ThemeProvider } from '@mui/material'
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from 'react-router-dom'
import { theme } from './theme/theme'
import Login from './pages/Login'
import Register from './pages/Register'

// Student Routes
import Dashboard from './pages/student/Dashboard'
import Rooms from './pages/student/Rooms'
import Bookings from './pages/student/Bookings'
import Payments from './pages/student/Payments'
import Profile from './pages/student/Profile'
import AuthProvider from './context/AuthContext'
import BookingProvider from './context/BookingContext'
import ProtectedRoute from './components/common/ProtectedRoute'

// Admin Routes
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminRooms from './pages/admin/AdminRooms'
import AdminBookings from './pages/admin/AdminBookings'
import AdminPayments from './pages/admin/AdminPayments'
import PaymentSuccess from './pages/PaymentSuccess'
import PaymentCancel from './pages/PaymentCancel'
import AdminStudents from './pages/admin/AdminStudents'
import AdminProfile from './pages/admin/AdminProfile'

import './App.css'

function App() {
    return (
        <ThemeProvider theme={theme}>
            <AuthProvider>
                <BookingProvider>
                    <Router>
                        <Routes>
                            {/* Protected Routes */}
                            <Route element={<ProtectedRoute />}>
                                {/* Auth Routes */}
                                <Route>
                                    <Route path="/login" element={<Login />} />
                                    <Route
                                        path="/register"
                                        element={<Register />}
                                    />
                                </Route>

                                {/* Student Routes */}
                                <Route>
                                    <Route path="/" element={<Dashboard />} />
                                    <Route path="/rooms" element={<Rooms />} />
                                    <Route
                                        path="/bookings"
                                        element={<Bookings />}
                                    />
                                    <Route
                                        path="/payments"
                                        element={<Payments />}
                                    />
                                    <Route
                                        path="/profile"
                                        element={<Profile />}
                                    />
                                    <Route
                                        path="/payment-success"
                                        element={<PaymentSuccess />}
                                    />
                                    <Route
                                        path="/payment-cancel"
                                        element={<PaymentCancel />}
                                    />
                                </Route>

                                {/* Admin Routes*/}
                                <Route
                                    path="/admin"
                                    element={<AdminDashboard />}
                                />

                                <Route
                                    path="/admin/rooms"
                                    element={<AdminRooms />}
                                />

                                <Route
                                    path="/admin/bookings"
                                    element={<AdminBookings />}
                                />

                                <Route
                                    path="/admin/payments"
                                    element={<AdminPayments />}
                                />

                                <Route
                                    path="/admin/students"
                                    element={<AdminStudents />}
                                />

                                <Route
                                    path="/admin/profile"
                                    element={<AdminProfile />}
                                />
                                {/* Fallback Route */}
                                <Route path="*" element={<Navigate to="/" />} />
                            </Route>
                        </Routes>
                    </Router>
                </BookingProvider>
            </AuthProvider>
        </ThemeProvider>
    )
}

export default App
