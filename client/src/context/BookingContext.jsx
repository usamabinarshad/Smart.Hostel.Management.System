import { createContext, useState, useEffect, useContext } from 'react'
import axios from 'axios'

const BookingContext = createContext()

const BookingProvider = ({ children }) => {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)

    // Get all bookings of currently logged in user
    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token')
            if (!token) return

            const response = await axios.get(
                'http://localhost:5000/api/bookings/my-bookings',
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            )

            setBookings(response.data)
            setLoading(false)
        } catch (error) {
            console.error('Error fetching bookings:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBookings()
    }, [])

    return (
        <BookingContext.Provider
            value={{ bookings, loading, setLoading, setBookings, fetchBookings }}
        >
            {children}
        </BookingContext.Provider>
    )
}

export const useBookings = () => useContext(BookingContext)
export default BookingProvider
