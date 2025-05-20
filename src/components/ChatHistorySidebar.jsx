import { deleteProjectByProjectId, getAiTextResponse, getProjectByProjectId, getUserByEmail, updateMessageByProjectId } from "@/config/apiCalls"
import userContext from "@/context/userContext"
import { FilePlus2, LassoSelect, PanelRightClose, PanelRightOpen, Trash } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useContext, useEffect } from "react"
import { toast } from "sonner"
import { useSidebar } from "./ui/sidebar"

const ChatHistorySidebar = () => {
    const { userInfo, setUserInfo, projects, setProjects, selectedProject, setSelectedProject } = useContext(userContext)
    const router = useRouter();
    const { toggleSidebar, open } = useSidebar()
    const { projectId: paramsProjectId } = useParams();

    const authenticateProject = async () => {
        const result = await getProjectByProjectId(paramsProjectId);
        if (!result.data.success) {
            router.push("/");
        } else {
            setSelectedProject(result.data.project)
        }
        if (open) {
            toggleSidebar();
        }
    }

    useEffect(() => {
        paramsProjectId && authenticateProject();
    }, [paramsProjectId])

    const selectProject = async (project) => {
        setSelectedProject(project)
        const lestMessage = project.messages[project.messages.length - 1];
        if (lestMessage.role == "user") {
            const result = await getAiTextResponse(lestMessage.content)
            if (result.data.success) {
                const aiResponse = {
                    role: "model",
                    content: result.data.result
                }
                setSelectedProject(prev => ({ ...prev, messages: [...prev?.messages, aiResponse] }));
                await updateMessageByProjectId(project._id, aiResponse)
                router.push(`/project/${project._id}`)
            }
        }
        router.push(`/project/${project._id}`)
    }



    const deleteProject = async (projectId) => {
        const result = await deleteProjectByProjectId(projectId);
        if (result.data.success) {
            setProjects(prev => prev.filter(project => project._id !== projectId));
            if (paramsProjectId == projectId) {
                router.push("/")
            }
            toggleSidebar();
            toast(result.data.message);
        }
    }

    return (
        <div >
            <h1 className="  text-[16px] px-2 font-semibold">Your Chats</h1>
            <div className="mt-3 w-full flex flex-col gap-2">
                {projects.length > 0 ? projects.slice().reverse().map((project, index) => (
                    <div key={index} className="flex items-center justify-between gap-1 border-b-[2px] hover:bg-white/10 px-2 py-1.5 hover:rounded-md text-white/60 hover:text-white">
                        <div
                            onClick={() => selectProject(project)}
                            className="truncate text-[14.5px] font-medium tracking-[0.3px] cursor-pointer">
                            {project.title.slice(0, 30)}{project.title.length > 30 ? "..." : ""}
                        </div>
                        <Trash onClick={() => deleteProject(project._id)} size={16} className=" hover:text-red-500 cursor-pointer" />
                    </div>
                )) : <div className="px-2 text-[15px] font-medium text-white/50">No previous conversations</div>}
            </div>
        </div>
    )
}

export default ChatHistorySidebar