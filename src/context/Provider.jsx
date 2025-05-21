import React from 'react'
import { ThemeProvider } from './ThemeProvider'
import { GlobalProvider } from './GlobalContext'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'

const Provider = ({ children }) => {
    return (
        <ThemeProvider>
            <GlobalProvider>
                <Header />
                {children}
                <Sidebar />
            </GlobalProvider>
        </ThemeProvider>
    )
}

export default Provider