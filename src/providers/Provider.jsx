"use client"

import Header from "@/components/Header"
import ThemeProvider from "./ThemeProvider"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/AppSidebar"
import userContext from "@/context/userContext"
import { userLoginContext } from "@/context/userLoginContext"

import { useEffect, useState } from "react"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { useRouter } from "next/navigation"
import { useConvex } from "convex/react"
import { api } from "../../convex/_generated/api"
import { MessageContext } from "@/context/MessageContext"
import { ChatHistoryContext } from "@/context/ChatHistoryContext"

const Provider = ({ children }) => {
    const router = useRouter();
    const convex = useConvex();
    const [userDetail, setUserDetail] = useState();
    const [messages, setMessages] = useState([{ role: "user", content: "vaibhav shinde", name: "bio" }]);
    const [chatHistory, setChatHistory] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);

    useEffect(() => {
        isAuthenticated()
    }, [])

    const isAuthenticated = async () => {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user) {
            setUserDetail(null);
            router.push("/");
        }

        const result = await convex.query(api.users.getUser, { email: user.email });
        if (result == undefined) {
            setUserDetail(null);
            router.push("/");
        } else {
            setUserDetail(result)
        }
    }
    return (

        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
            <ThemeProvider>
                <userContext.Provider value={{ userDetail, setUserDetail }}>
                    <ChatHistoryContext.Provider value={{ chatHistory, setChatHistory }}>
                        <MessageContext.Provider value={{ messages, setMessages }}>
                            <SidebarProvider defaultOpen={false} className="flex flex-col">
                                <userLoginContext.Provider value={{ openDialog, setOpenDialog }}>
                                    <Header />
                                    <AppSidebar />
                                    {children}
                                </userLoginContext.Provider>
                            </SidebarProvider>
                        </MessageContext.Provider>
                    </ChatHistoryContext.Provider>
                </userContext.Provider>
            </ThemeProvider>
        </GoogleOAuthProvider>
    )
}

export default Provider