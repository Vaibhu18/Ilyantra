import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, useSidebar, } from "@/components/ui/sidebar"
import { ArrowLeft, MessageCircleCode, PanelRightOpen } from "lucide-react"
import Image from "next/image"
import { Button } from "./ui/button"
import Footer from "./Footer"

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
                    <PanelRightOpen onClick={toggleSidebar} className=" cursor-pointer" title="Open Sidebar"  />
                </div>
                <Button className="mt-5"> <MessageCircleCode /> Start New Chat</Button>
            </SidebarHeader>
            <SidebarContent className="">
                {/* <SidebarGroup /> */}

            </SidebarContent>
            <SidebarFooter>
                <Footer />
            </SidebarFooter>
        </Sidebar>
    )
}
