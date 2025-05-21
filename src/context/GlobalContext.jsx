"use client"
import { createContext, useContext, useState } from "react";

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
    const [sideBar, setSideBar] = useState(true);
    const [userDetails, setUserDetails] = useState({ name: "vaibhva shinde" });
    const [projects, setProjects] = useState([]);
    const [selectProject, setSelectProject] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const toggleSidebar = () => {
        setSideBar(!sideBar);
    }
    return (
        <GlobalContext.Provider value={{ sideBar, toggleSidebar, userDetails, setUserDetails, projects, setProjects }}>
            {children}
        </GlobalContext.Provider>
    )
}

export const useGlobalContext = () => useContext(GlobalContext);