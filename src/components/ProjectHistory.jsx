"use client"
import { useGlobalContext } from '@/context/GlobalContext'
import { deleteProjectByProjectId } from '@/lib/apiCalls'
import { Trash } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

const ProjectHistory = () => {
    const router = useRouter();
    const { projectId } = useParams();
    const { data: session } = useSession();
    const { sideBar, toggleSideba, isLoading, setIsLoading, selectProject, setSelectProject, projects, setProjects } = useGlobalContext();

    const deleteProject = async (id) => {
        setProjects(prev => prev.filter(project => project._id != id))
        await deleteProjectByProjectId(id);
        if (projectId == id) {
            setSelectProject(null);
            router.push("/");
        }
    }
    return (
        <>
            {projects.length > 0 ? projects.slice().reverse().map((project, index) => (
                <div key={index} className="mb-1 flex items-center justify-between gap-1 border-b-[2px] hover:bg-white/10 px-2 py-1.5 hover:rounded-md text-white/60 hover:text-white">
                    <Link title={project.title.slice(0, 50)} href={`/project/${project._id}`} className="truncate text-[14.5px] font-medium tracking-[0.3px] cursor-pointer">
                        {(project.title).slice(0, 27)} {(project.title).length > 28 ? "..." : null}
                    </Link >
                    <Trash onClick={() => deleteProject(project._id)} size={16} className=" hover:text-red-500 cursor-pointer" />
                </div>
            )) :
                <p className="p-2 text-[14px] font-medium text-white/50">No Previous conversations</p >
            }
        </>
    )
}

export default ProjectHistory