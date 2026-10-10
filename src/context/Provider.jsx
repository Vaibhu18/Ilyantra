import React from 'react'
import { ThemeProvider } from './ThemeProvider'
import { GlobalProvider } from './GlobalContext'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'
import SignInModal from '@/components/SignInModal'

const Provider = ({ children }) => {
    return (
        <ThemeProvider>
            <GlobalProvider>
                <div className="flex h-dvh flex-col">
                    <Header />
                    <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
                </div>
                <Sidebar />
                <SignInModal />
            </GlobalProvider>
        </ThemeProvider>
    )
}

export default Provider
