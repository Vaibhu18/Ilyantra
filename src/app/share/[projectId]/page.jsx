"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { LuSparkles } from "react-icons/lu"
import AppSandbox from "@/components/AppSandbox"
import { Skeleton } from "@/components/ui/skeleton"
import { getSharedProject } from "@/lib/apiCalls"

// Public, read-only preview of a project whose owner pressed "Share".
const SharedProject = () => {
  const { projectId } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let cancelled = false;
    getSharedProject(projectId).then((result) => {
      if (!cancelled) setState(result.success ? { project: result.project } : { error: result.message });
    });
    return () => { cancelled = true; };
  }, [projectId]);

  if (state.loading) return <div className="p-4"><Skeleton className="h-[70vh] w-full" /></div>;

  if (state.error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-bold">This link is not available</h1>
        <p className="text-sm text-white/60">{state.error}</p>
        <Link href="/" className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold hover:bg-sky-400">Build your own app</Link>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b bg-[#181818] px-3 py-2">
        <p className="truncate text-sm font-semibold">{state.project.title}</p>
        <Link href="/" className="flex shrink-0 items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold hover:bg-sky-400">
          <LuSparkles size={13} /> Build yours with Ilyantra
        </Link>
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
          <AppSandbox files={state.project.fileData} view="preview" height="100%" />
        </div>
      </div>
    </div>
  );
};

export default SharedProject
