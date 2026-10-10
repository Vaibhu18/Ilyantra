"use client"
import { useEffect, useRef, useState } from "react"
import { LuCode, LuEye, LuWandSparkles } from "react-icons/lu"
import { useGlobalContext } from "@/context/GlobalContext"
import AppSandbox from "@/components/AppSandbox"
import LiveBuild from "@/components/LiveBuild"
import { Skeleton } from "@/components/ui/skeleton"

const TABS = [
    { id: "code", label: "Code", icon: LuCode },
    { id: "preview", label: "Preview", icon: LuEye },
];

const CodeView = () => {
    const { selectProject, isLoading, live, filesVersion, saveEditedFiles, registerEditFlush } = useGlobalContext();
    const [activeTab, setActiveTab] = useState("preview"); // open on the running app
    const wasLoading = useRef(false);

    const files = selectProject?.fileData;
    const hasFiles = !!files && Object.keys(files).length > 0;

    // when a generation finishes, jump to the running app
    useEffect(() => {
        if (wasLoading.current && !isLoading && hasFiles) setActiveTab("preview");
        wasLoading.current = isLoading;
    }, [isLoading, hasFiles]);

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 items-center justify-between border-b bg-[#181818] p-1.5">
                <div role="tablist" className="flex gap-1 rounded-full bg-black p-0.5">
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            role="tab"
                            aria-selected={activeTab === id}
                            disabled={isLoading}
                            onClick={() => setActiveTab(id)}
                            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-sm transition disabled:cursor-default ${activeTab === id ? "bg-[#006aff5d] font-medium text-blue-400" : "text-white/70 hover:text-white"}`}
                        >
                            <Icon size={14} /> {label}
                        </button>
                    ))}
                </div>
                {selectProject?.title && <p className="ml-3 truncate text-xs text-white/50">{selectProject.title}</p>}
            </div>

            {/* absolute box = definite height, so Sandpack's height:100% resolves to the full pane */}
            <div className="relative min-h-0 flex-1">
              <div className="absolute inset-0">
                {isLoading ? (
                    <LiveBuild live={live} />
                ) : !selectProject ? (
                    <div className="p-4"><Skeleton className="h-64 w-full" /></div>
                ) : !hasFiles ? (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-white/50">
                        <LuWandSparkles size={28} />
                        <p className="text-sm">Describe your app in the chat and it will appear here.</p>
                    </div>
                ) : (
                    <AppSandbox
                        key={`${selectProject._id}-${filesVersion}`}
                        syncKey={`${selectProject._id}-${filesVersion}`}
                        files={files}
                        view={activeTab}
                        height="100%"
                        onFilesChange={saveEditedFiles}
                        registerFlush={registerEditFlush}
                    />
                )}
              </div>
            </div>
        </div>
    )
}

export default CodeView
