"use client"
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { LuPlus, LuSearch, LuX } from "react-icons/lu"
import Image from "next/image"
import Link from "next/link"
import { useGlobalContext } from "@/context/GlobalContext"
import Footer from "./Footer"
import ProjectHistory from "./ProjectHistory"

// mounted only while the panel is open, so the search box resets every time it closes
const SidebarBody = ({ onClose }) => {
    const [query, setQuery] = useState("");

    return (
        <>
            <div className="flex h-14 shrink-0 items-center justify-between px-4">
                <Link href="/" onClick={onClose} aria-label="Ilyantra home">
                    <Image src="/logo-horizontal.png" width={118} height={32} alt="Ilyantra" />
                </Link>
                <button
                    aria-label="Close menu"
                    onClick={onClose}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                    <LuX size={19} />
                </button>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 px-3 pb-3">
                <Link
                    href="/"
                    onClick={onClose}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-indigo-500 to-sky-500 px-3 py-2.5 text-[14px] font-semibold text-white shadow-[0_0_20px_-8px_rgba(99,102,241,0.9)] transition hover:brightness-110"
                >
                    <LuPlus size={17} strokeWidth={2.5} /> Start new chat
                </Link>

                <label className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/4 px-3 py-2 text-white/50 transition focus-within:border-sky-400/50 focus-within:text-white/80">
                    <LuSearch size={15} className="shrink-0" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search chats"
                        aria-label="Search chats"
                        className="min-w-0 flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/40"
                    />
                </label>
            </div>

            <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
                <ProjectHistory query={query} />
            </div>

            <Footer />
        </>
    )
}

const Sidebar = () => {
    const { sideBar, toggleSidebar } = useGlobalContext();

    useEffect(() => {
        if (!sideBar) return;
        const onKey = (e) => e.key === "Escape" && toggleSidebar();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [sideBar, toggleSidebar]);

    return (
        <AnimatePresence>
            {sideBar && (
                <>
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={toggleSidebar}
                        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]"
                    />
                    <motion.aside
                        key="panel"
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "tween", ease: "easeOut", duration: 0.22 }}
                        aria-label="Projects"
                        className="fixed left-0 top-0 z-50 flex h-dvh w-75 max-w-[88vw] flex-col border-r border-white/8 bg-[#0e0e10] shadow-2xl shadow-black/60"
                    >
                        <SidebarBody onClose={toggleSidebar} />
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    )
}

export default Sidebar
