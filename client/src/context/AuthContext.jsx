// import { createContext, useState, useEffect } from 'react'
// import axios from 'axios'

// export const AuthContext = createContext()

// const AuthProvider = ({ children }) => {
//     const [user, setUser] = useState(null)
//     const [loading, setLoading] = useState(true)

//     const fetchUser = async () => {
//         setLoading(true)
//         try {
//             const token = localStorage.getItem('token')
//             const userId = localStorage.getItem('userId')

//             if (!token || !userId) {
//                 setUser(null)
//                 setLoading(false)
//                 return
//             }

//             // Set default Authorization header for all requests
//             // axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

//             const res = await axios.get(
//                 `http://localhost:5000/api/users/${userId}`,
//                 {
//                     headers: { Authorization: `Bearer ${token}` },
//                 }
//             )

//             if (res.data) {
//                 setUser(res.data)
//             } else {
//                 // Handle case where API returns success but no data
//                 setUser(null)
//                 localStorage.removeItem('token')
//                 localStorage.removeItem('userId')
//             }
//         } catch (error) {
//             console.error('Error fetching user:', error)
//             setUser(null)

//             // Clean up local storage if the token is invalid
//             if (
//                 error.response?.status === 401 ||
//                 error.response?.status === 403
//             ) {
//                 localStorage.removeItem('token')
//                 localStorage.removeItem('userId')
//             }
//         } finally {
//             setLoading(false)
//         }
//     }

//     useEffect(() => {
//         fetchUser()

//         // Add event listener to handle storage changes from other tabs
//         window.addEventListener('storage', (event) => {
//             if (event.key === 'token' || event.key === 'userId') {
//                 fetchUser()
//             }
//         })

//         return () => {
//             window.removeEventListener('storage', fetchUser)
//         }
//     }, [])

//     const logout = () => {
//         localStorage.removeItem('token')
//         localStorage.removeItem('userId')

//         // delete axios.defaults.headers.common['Authorization']
//         setUser(null)
//     }

//     return (
//         <AuthContext.Provider
//             value={{ user, setUser, loading, logout, fetchUser }}
//         >
//             {children}
//         </AuthContext.Provider>
//     )
// }

// export default AuthProvider

import { createContext, useState, useEffect } from 'react'
import axios from 'axios'

export const AuthContext = createContext()

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchUser = async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('token')
            const userId = localStorage.getItem('userId')

            if (!token || !userId) {
                setUser(null)
                setLoading(false)
                return
            }

            const res = await axios.get(
                `http://localhost:5000/api/users/${userId}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            )

            if (res.data) {
                setUser(res.data)
                // Store user role in localStorage for quick access
                localStorage.setItem('userRole', res.data.role)
            } else {
                // Handle case where API returns success but no data
                setUser(null)
                localStorage.removeItem('token')
                localStorage.removeItem('userId')
                localStorage.removeItem('userRole')
            }
        } catch (error) {
            console.error('Error fetching user:', error)
            setUser(null)

            // Clean up local storage if the token is invalid
            if (
                error.response?.status === 401 ||
                error.response?.status === 403
            ) {
                localStorage.removeItem('token')
                localStorage.removeItem('userId')
                localStorage.removeItem('userRole')
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUser()

        // Add event listener to handle storage changes from other tabs
        window.addEventListener('storage', (event) => {
            if (event.key === 'token' || event.key === 'userId') {
                fetchUser()
            }
        })

        return () => {
            window.removeEventListener('storage', fetchUser)
        }
    }, [])

    // Register a new user
    const register = async (userData) => {
        try {
            const response = await axios.post(
                'http://localhost:5000/api/auth/register',
                userData
            )
            return response.data
        } catch (error) {
            throw error.response?.data || { message: 'Registration failed' }
        }
    }

    // Login user
    const login = async (email, password) => {
        try {
            const response = await axios.post(
                'http://localhost:5000/api/auth/login',
                { email, password }
            )

            // Store token and userId in localStorage
            localStorage.setItem('token', response.data.token)
            localStorage.setItem('userId', response.data.user._id)
            localStorage.setItem('userRole', response.data.user.role)

            setUser(response.data.user)
            return { success: true, user: response.data.user }
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed',
            }
        }
    }

    // Logout user
    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('userRole')
        setUser(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                logout,
                login,
                register,
                fetchUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
