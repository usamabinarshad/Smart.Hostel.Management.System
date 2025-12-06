import { createTheme } from '@mui/material'

export const theme = createTheme({
    palette: {
        primary: {
            main: '#ff5023', // Orange
            light: '#ff7751',
            dark: '#c3401c',
        },
        secondary: {
            main: '#424242', // Dark gray
            light: '#6d6d6d',
            dark: '#1b1b1b',
        },
        background: {
            default: '#f9f9f9',
            paper: '#ffffff',
            light: '#ebebeb',
        },
        text: {
            primary: '#333333',
            secondary: '#757575',
        },
    },
    typography: {
        fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    },
    shape: {
        borderRadius: 8,
    },
})
