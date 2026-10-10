"use client"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { LuDownload, LuMenu, LuShare2, LuX, LuLoaderCircle } from "react-icons/lu"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { useGlobalContext } from "@/context/GlobalContext"
import { setProjectShared } from "@/lib/apiCalls"
import { downloadProjectZip } from "@/lib/downloadZip"
import Avatar from "@/components/Avatar"

const Header = () => {
  const { sideBar, toggleSidebar, openAuth, selectProject, setSelectProject, isLoading } = useGlobalContext();
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [sharing, setSharing] = useState(false);

  const onProjectPage = pathname?.startsWith("/project/") && selectProject?._id;
  const hasFiles = !!selectProject?.fileData && Object.keys(selectProject.fileData).length > 0;

  const exportZip = async () => {
    try {
      await downloadProjectZip(selectProject.fileData, selectProject.title);
      toast.success("Downloaded – run npm install && npm run dev");
    } catch {
      toast.error("Could not create the zip file.");
    }
  };

  const share = async () => {
    setSharing(true);
    const id = selectProject._id;
    const result = await setProjectShared(id, true);
    setSharing(false);
    if (!result.success) return toast.error(result.message || "Could not create a share link");
    setSelectProject((p) => (p && p._id === id ? { ...p, isPublic: true } : p));
    const url = `${window.location.origin}/share/${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch { /* clipboard blocked – the link is still shown in the toast */ }
    toast.success("Share link copied", {
      description: url,
      action: {
        label: "Make private",
        onClick: async () => {
          const r = await setProjectShared(id, false);
          if (r.success) {
            setSelectProject((p) => (p && p._id === id ? { ...p, isPublic: false } : p));
            toast("Link disabled");
          }
        },
      },
    });
  };

  const btn = "flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition disabled:cursor-not-allowed disabled:opacity-40";
  const ghost = `${btn} text-white/75 hover:bg-white/8 hover:text-white`;
  const outline = `${btn} border border-white/15 text-white/85 hover:border-white/30 hover:bg-white/8`;
  const primary = `${btn} bg-linear-to-r from-indigo-500 to-sky-500 font-semibold text-white shadow-[0_0_20px_-6px_rgba(99,102,241,0.8)] hover:brightness-110`;

  return (
    <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b border-white/8 bg-transparent px-4 md:px-6">
      <Link href="/" aria-label="Ilyantra home" className="flex items-center pl-1">
        <Image src="/logo-horizontal.png" width={118} height={32} alt="Ilyantra" priority />
      </Link>

      <div className="flex items-center gap-2">
        {session?.user ? (
          <>
            {onProjectPage && (
              <>
                <button onClick={exportZip} disabled={!hasFiles || isLoading} className={outline} title="Download as a Vite + React project">
                  <LuDownload size={16} /> <span className="hidden sm:inline">Export</span>
                </button>
                <button onClick={share} disabled={!hasFiles || isLoading || sharing} className={primary} title="Create a public read-only link">
                  {sharing ? <LuLoaderCircle size={16} className="animate-spin" /> : <LuShare2 size={16} />}
                  <span className="hidden sm:inline">Share</span>
                </button>
              </>
            )}
            <Avatar user={session.user} size={26} className="hidden sm:block" />
            <button onClick={toggleSidebar} aria-label={sideBar ? "Close menu" : "Open menu"} className="cursor-pointer rounded-full p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white">
              {sideBar ? <LuX size={22} /> : <LuMenu size={22} />}
            </button>
          </>
        ) : (
          status !== "loading" && (
            <>
              <button onClick={openAuth} className={ghost}>Sign In</button>
              <button onClick={openAuth} className={primary}>Get Started</button>
            </>
          )
        )}
      </div>
    </header>
  )
}

export default Header
