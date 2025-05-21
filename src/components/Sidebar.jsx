"use client"
import { useGlobalContext } from "@/context/GlobalContext"
import { motion, AnimatePresence } from "framer-motion"
import { FilePlus2, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Footer from "./Footer";
import ProjectHistory from "./ProjectHistory";

const Sidebar = () => {
    const { sideBar, toggleSidebar } = useGlobalContext();

    return (
        <AnimatePresence>
            {sideBar && (
                <motion.div
                    initial={{ x: -300 }}
                    animate={{ x: 0 }}
                    exit={{ x: -300 }}
                    transition={{ duration: 0.3 }}
                    className="bg-[#171717] border-r border-[#3c3b3b] w-[300px] h-[100vh] absolute top-0 left-0 shadow-xl z-50"
                >
                    <div className="w-full h-screen flex flex-col justify-between px-1 gap-1">
                        <div className="h-[72.5vh]">

                            <div className=" h-[6vh] flex justify-between items-center p-3">
                                <Link href="/">
                                    <Image src={"/logo_text.png"} width={100} height={19} alt="logo" className="" />
                                </Link>
                                <div className="hover:bg-[#ffffff31] w-7 h-7 rounded-md flex justify-center items-center">
                                    <Plus className=' rotate-45 cursor-pointer' size={25} onClick={toggleSidebar} />
                                </div>
                            </div>

                            <div className="h-[5vh] mt-2">
                                <h1 className=" flex items-center gap-1.5 py-2 px-3 bg-[#008cff27] hover:bg-[#008cff33] text-[14px] rounded-sm text-[#00aeff] font-semibold cursor-pointer"><FilePlus2 size={16} />Start new chat</h1>
                            </div>

                            <div className="h-[59.5vh] bg-black rounded-md">
                                <h1 className="h-[5vh] py-2 px-3 mt-2 text-[15px] font-semibold cursor-pointer">Your Chats</h1>
                                <div className=" h-[54vh] scroll-auto overflow-y-scroll hide-scrollbar px-2">
                                    <ProjectHistory />
                                </div>
                            </div>
                        </div>
                        <div className="h-[27.5vh] bg-black rounded-md flex items-end py-2">
                            <Footer />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default Sidebar