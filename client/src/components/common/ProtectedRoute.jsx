// import { Navigate, Outlet, useLocation } from 'react-router-dom'

// const ProtectedRoute = () => {
//     const location = useLocation()
//     const isAuthenticated =
//         localStorage.getItem('token') && localStorage.getItem('userId')
//     const isAuthPage =
//         location.pathname === '/login' || location.pathname === '/register'

//     // if user is authenticated and on auth page, redirect to home
//     if (isAuthenticated && isAuthPage) {
//         return <Navigate to="/" replace />
//     }

//     // if user is not authenticated and on auth page, redirect to login
//     if (!isAuthenticated && !isAuthPage) {
//         return <Navigate to="/login" replace />
//     }

//     // if user is authenticated and not on auth page, render the outlet
//     return <Outlet />
// }

// export default ProtectedRoute

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'

const ProtectedRoute = () => {
    const location = useLocation()
    const { user } = useContext(AuthContext)
    const [loading, setLoading] = useState(true)
    const [userRole, setUserRole] = useState(null)

    const isAuthenticated =
        localStorage.getItem('token') && localStorage.getItem('userId')
    const isAuthPage =
        location.pathname === '/login' || location.pathname === '/register'
    const isAdminPage = location.pathname.startsWith('/admin')

    useEffect(() => {
        const fetchUserRole = async () => {
            try {
                if (isAuthenticated) {
                    // If user context is available, use it
                    if (user) {
                        setUserRole(user.role)
                    } else {
                        // Otherwise fetch user role from localStorage or API
                        const storedRole = localStorage.getItem('userRole')
                        setUserRole(storedRole || 'student') // Default to student if not set
                    }
                }
                setLoading(false)
            } catch (error) {
                console.error('Error fetching user role:', error)
                setLoading(false)
            }
        }

        fetchUserRole()
    }, [isAuthenticated, user])

    if (loading) {
        // You could return a loading spinner here
        return null
    }

    // If user is authenticated and on auth page, redirect based on role
    if (isAuthenticated && isAuthPage) {
        return userRole === 'admin' ? (
            <Navigate to="/admin" replace />
        ) : (
            <Navigate to="/" replace />
        )
    }

    // If user is not authenticated and not on auth page, redirect to login
    if (!isAuthenticated && !isAuthPage) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    // If user is authenticated and trying to access admin pages but is not an admin
    if (isAuthenticated && isAdminPage && userRole !== 'admin') {
        return <Navigate to="/" replace />
    }

    // If user is authenticated and trying to access student routes while being an admin
    if (isAuthenticated && userRole === 'admin' && !isAdminPage) {
        return <Navigate to="/admin" replace />
    }

    // If user is authenticated and on regular pages, render the outlet
    return <Outlet />
}

export default ProtectedRoute
