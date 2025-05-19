"use client"

import { SidebarProvider } from "@/components/ui/sidebar"
import { ThemeProvider } from "./ThemeProvider"
import { AppSidebar } from "@/components/AppSidebar"
import Header from "@/components/Header"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { getAllProjectsByUserId, getUserByEmail } from "@/config/apiCalls"
import userContext from "@/context/userContext"


const Provider = ({ children }) => {
    const { data: session } = useSession();
    const [userInfo, setUserInfo] = useState(null)
    const [projects, setProjects] = useState([])
    const [selectedProject, setSelectedProject] = useState(null);

    const getUserDetails = async () => {
        const result = await getUserByEmail(session?.user.email);
        if (result.data.success) {
            setUserInfo(result.data.user)
        }
    }

    useEffect(() => {
        session?.user && getUserDetails();
    }, [session?.user])

    const getAllProjects = async () => {
        const result = await getAllProjectsByUserId(userInfo?._id);
        setProjects(result.data.projects)
    }

    useEffect(() => {
        userInfo?._id && getAllProjects();
    }, [session?.user && userInfo?._id])

    return (
        <ThemeProvider>
            <userContext.Provider value={{ userInfo, setUserInfo, projects, setProjects, selectedProject, setSelectedProject }}>
                <SidebarProvider defaultOpen={false} className="flex flex-col">
                    <AppSidebar />
                    <Header />
                    {children}
                </SidebarProvider>
            </userContext.Provider>
        </ThemeProvider>
    )
}

export default Provider