import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, useSidebar, } from "@/components/ui/sidebar"
import { ArrowLeft, DeleteIcon, MessageCircleCode, PanelRightOpen, Trash } from "lucide-react"
import Image from "next/image"
import { Button } from "./ui/button"
import Footer from "./Footer"
import RecentChats from "./RecentChats"

export function AppSidebar() {
    const { toggleSidebar } = useSidebar();


    return (
        <Sidebar>
            <SidebarHeader className="p-5 " >
                <div className="flex flex-row justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Image src={"/logo_icon.png"} width={25} height={30} alt="logo" />
                        <Image src={"/logo_text.png"} width={100} height={40} alt="logo" />
                    </div>
                    <PanelRightOpen onClick={toggleSidebar} className=" cursor-pointer" title="Open Sidebar" />
                </div>
                <button className="text-start mt-10 flex gap-1 text-blue-500 font-medium border pl-2 py-1.5 text-sm items-center rounded-md bg-white/5 hover:bg-white/10">
                    <MessageCircleCode size={20} />Start new chat
                </button>
            </SidebarHeader>
            <SidebarContent className="px-3">
                {/* <SidebarGroup /> */}
                <RecentChats />
            </SidebarContent>
            <SidebarFooter>
                <Footer />
            </SidebarFooter>
        </Sidebar>
    )
}
