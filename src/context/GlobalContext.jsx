"use client"
import { getProjectByProjectId, getProjectsByUserId } from "@/lib/apiCalls";
import { useSession } from "next-auth/react";
import { createContext, useContext, useEffect, useState } from "react";

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
    const { data: session } = useSession();
    const [sideBar, setSideBar] = useState(false);
    const [userDetails, setUserDetails] = useState({ name: "vaibhva shinde" });
    const [projects, setProjects] = useState([]);
    const [selectProject, setSelectProject] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const toggleSidebar = () => {
        setSideBar(!sideBar);
    }

    const getAllProjects = async () => {

        const result = await getProjectsByUserId(session?.user.id);
        if (result.data.success) {
            setProjects(result.data.projects)
        }
    }

    useEffect(() => {
        if (session?.user.id) {
            getAllProjects();
        }
    }, [session?.user])


    useEffect(() => {
        if (selectProject?.messages) {
            const lastMessage = selectProject.messages[selectProject.messages.length - 1];
        }
    }, [selectProject])

    return (
        <GlobalContext.Provider value={{
            sideBar,
            toggleSidebar,
            userDetails,
            setUserDetails,
            projects,
            setProjects,
            selectProject,
            setSelectProject,
            isLoading,
            setIsLoading,
        }}>
            {children}
        </GlobalContext.Provider>
    )
}

export const useGlobalContext = () => useContext(GlobalContext);