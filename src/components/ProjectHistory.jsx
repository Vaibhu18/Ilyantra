"use client"
import { useMemo } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { LuMessageSquare, LuTrash2 } from "react-icons/lu"
import { toast } from "sonner"
import { useGlobalContext } from "@/context/GlobalContext"
import { deleteProjectByProjectId } from "@/lib/apiCalls"
import { Skeleton } from "@/components/ui/skeleton"

const DAY = 24 * 60 * 60 * 1000;

// Buckets chats by last activity. A chat that was just created has no timestamp yet, so it counts as today.
const groupOf = (project, startOfToday) => {
    const stamp = project.updatedAt || project.createdAt;
    if (!stamp) return "Today";
    const t = new Date(stamp).getTime();
    if (Number.isNaN(t) || t >= startOfToday) return "Today";
    if (t >= startOfToday - DAY) return "Yesterday";
    if (t >= startOfToday - 7 * DAY) return "Previous 7 days";
    if (t >= startOfToday - 30 * DAY) return "Previous 30 days";
    return "Older";
}

const ProjectHistory = ({ query = "" }) => {
    const router = useRouter();
    const { projectId } = useParams();
    const { setSelectProject, projects, setProjects, projectsLoading, toggleSidebar } = useGlobalContext();

    const groups = useMemo(() => {
        const needle = query.trim().toLowerCase();
        const startOfToday = new Date().setHours(0, 0, 0, 0);
        const out = [];
        for (const project of projects) {
            if (needle && !(project.title || "").toLowerCase().includes(needle)) continue;
            const label = groupOf(project, startOfToday);
            const last = out[out.length - 1];
            if (last && last.label === label) last.items.push(project);
            else out.push({ label, items: [project] });
        }
        return out;
    }, [projects, query]);

    const deleteProject = async (id, title) => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
        const previous = projects;
        setProjects((prev) => prev.filter((project) => project._id !== id));
        const result = await deleteProjectByProjectId(id);
        if (!result.success) {
            setProjects(previous); // roll back
            return toast.error(result.message || "Could not delete the project");
        }
        if (projectId === id) {
            setSelectProject(null);
            router.push("/");
        }
    }

    if (projectsLoading && !projects.length) {
        return (
            <div className="flex flex-col gap-1.5 p-1">
                {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
        )
    }

    if (!projects.length) {
        return (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-white/45">
                <LuMessageSquare size={24} />
                <p className="text-[14px] font-medium">No previous conversations</p>
                <p className="text-[12.5px] text-white/35">Apps you build will show up here.</p>
            </div>
        )
    }

    if (!groups.length) {
        return <p className="px-3 py-8 text-center text-[14px] text-white/45">No chats match “{query.trim()}”</p>
    }

    return (
        <>
            {groups.map(({ label, items }) => (
                <section key={label} className="mb-2">
                    <h2 className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-white/35">{label}</h2>
                    {items.map((project) => {
                        const active = project._id === projectId;
                        return (
                            <div
                                key={project._id}
                                className={`group relative flex items-center gap-1 rounded-lg pr-1 transition ${active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/6 hover:text-white"}`}
                            >
                                {active && <span aria-hidden className="absolute left-0 top-2 bottom-2 w-0.75 rounded-full bg-sky-400" />}
                                <Link
                                    title={project.title}
                                    href={`/project/${project._id}`}
                                    onClick={toggleSidebar}
                                    className="min-w-0 flex-1 truncate py-2 pl-3 text-[14px] font-medium"
                                >
                                    {project.title}
                                </Link>
                                <button
                                    aria-label={`Delete ${project.title}`}
                                    onClick={() => deleteProject(project._id, project.title)}
                                    className="cursor-pointer rounded-md p-1.5 text-white/45 transition hover:bg-red-500/15 hover:text-red-400 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                                >
                                    <LuTrash2 size={15} />
                                </button>
                            </div>
                        )
                    })}
                </section>
            ))}
        </>
    )
}

export default ProjectHistory
