import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, useSidebar, } from "@/components/ui/sidebar"
import { FilePlus2, PanelRightOpen, Trash } from "lucide-react"
import Image from "next/image"
import Footer from "./Footer"
import ChatHistorySidebar from "./ChatHistorySidebar"
import { useContext } from "react"
import userContext from "@/context/userContext"
import { useSession } from "next-auth/react"
import { createNewProject } from "@/config/apiCalls"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function AppSidebar() {
    const { toggleSidebar } = useSidebar()
    const { data: session } = useSession();
    const router = useRouter();
    const { userInfo, setUserInfo, projects, setProjects } = useContext(userContext);

    const createEmptyProject = async () => {
        const result = await createNewProject({
            title: "New Project",
            message: [],
            userId: userInfo._id
        })
        if (result.data.success) {
            console.log(result.data)
            setProjects(prev => [...prev, result.data.newProject])
            toggleSidebar();
            toast(result.data.message)
            router.push(`/project/${result.data.newProject._id}`)
        }
    }
    return (
        <Sidebar className="">
            <SidebarHeader className="bg-black h-[60px]">
                <div className="flex justify-between items-center mt-2">
                    <Image src={"/logo_text.png"} width={90} height={18} alt="Logo" className="" />
                    <h1 title="Close Sidebar"><PanelRightOpen onClick={toggleSidebar} /></h1>
                </div>
            </SidebarHeader>
            <SidebarContent className="px-2 rounded-md mt-2">
                <SidebarGroup className="bg-black rounded-md">
                    <h1 onClick={createEmptyProject} className=" flex items-center gap-1.5 py-2 px-3 bg-[#008cff27] hover:bg-[#008cff33] text-[14px] rounded-sm text-[#00aeff] font-semibold cursor-pointer"><FilePlus2 size={16} />Start new chat</h1>
                </SidebarGroup>
                <SidebarGroup className=" h-full bg-black rounded-md">
                    <ChatHistorySidebar />
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <Footer />
            </SidebarFooter>
        </Sidebar>
    )
}
