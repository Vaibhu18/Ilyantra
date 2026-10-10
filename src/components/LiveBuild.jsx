"use client"
import { useEffect, useRef } from "react"
import { LuCheck, LuFileCode, LuLoaderCircle, LuSparkles } from "react-icons/lu"

/** Shown while the AI is writing: file list on the left, the file being typed on the right. */
const LiveBuild = ({ live }) => {
    const preRef = useRef(null);
    const files = live?.files || {};
    const order = live?.order || [];
    const shown = live?.current || order[order.length - 1];
    const code = shown ? files[shown] || "" : "";

    useEffect(() => {
        if (preRef.current) preRef.current.scrollTop = preRef.current.scrollHeight;
    }, [code]);

    return (
        <div className="flex h-full min-h-0 flex-col md:flex-row" role="status" aria-label="Generating your app">
            <aside className="shrink-0 border-b p-3 md:w-56 md:border-b-0 md:border-r">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-sky-300">
                    <LuSparkles className="animate-pulse" /> Building your app
                </p>
                {order.length === 0 && <p className="text-xs text-white/50">Planning the project…</p>}
                <ul className="flex max-h-32 flex-col gap-1 overflow-y-auto md:max-h-none">
                    {order.map((path) => (
                        <li key={path} className={`flex items-center gap-1.5 truncate text-xs ${path === live.current ? "text-white" : "text-white/55"}`}>
                            {path === live.current
                                ? <LuLoaderCircle className="shrink-0 animate-spin text-sky-400" size={13} />
                                : <LuCheck className="shrink-0 text-emerald-400" size={13} />}
                            <span className="truncate">{path}</span>
                        </li>
                    ))}
                </ul>
            </aside>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#151515]">
                <p className="flex items-center gap-1.5 border-b px-3 py-1.5 text-xs text-white/60">
                    <LuFileCode size={14} /> {shown || "…"}
                </p>
                <pre ref={preRef} className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[12px] leading-5 text-white/85">
                    <code>{code}</code>
                    <span className="caret" aria-hidden="true" />
                </pre>
            </div>
        </div>
    )
}

export default LiveBuild
