"use client"

import { SidebarProvider } from "@/components/ui/sidebar"
import { ThemeProvider } from "./ThemeProvider"
import { AppSidebar } from "@/components/AppSidebar"
import Header from "@/components/Header"


const Provider = ({ children }) => {
    return (
        <ThemeProvider>
            <SidebarProvider defaultOpen={false} className="flex flex-col">
                <AppSidebar />
                <Header />
                {children}
            </SidebarProvider>
        </ThemeProvider>
    )
}

export default Provider