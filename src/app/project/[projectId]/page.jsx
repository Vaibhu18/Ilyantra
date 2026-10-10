"use client"
import { useState } from "react"
import { LuMessageSquare, LuMonitor } from "react-icons/lu"
import ChatView from "@/components/ChatView"
import CodeView from "@/components/CodeView"

const Page = () => {
  // On phones the chat and the workspace share the screen via two tabs; from md up they sit side by side.
  const [pane, setPane] = useState("chat");
  const tab = (id) =>
    `flex flex-1 items-center justify-center gap-1.5 py-2 text-sm font-medium ${pane === id ? "bg-white/10 text-white" : "text-white/55"}`;

  return (
    <div className="flex h-full min-h-0 flex-col p-1">
      <div className="mb-1 flex overflow-hidden rounded-md border md:hidden" role="tablist">
        <button role="tab" aria-selected={pane === "chat"} onClick={() => setPane("chat")} className={tab("chat")}><LuMessageSquare size={15} /> Chat</button>
        <button role="tab" aria-selected={pane === "build"} onClick={() => setPane("build")} className={tab("build")}><LuMonitor size={15} /> App</button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] gap-2 md:grid-cols-[minmax(320px,1fr)_2fr]">
        <div className={`${pane === "chat" ? "block" : "hidden"} min-h-0 md:block`}>
          <ChatView />
        </div>
        <div className={`${pane === "build" ? "block" : "hidden"} min-h-0 overflow-hidden rounded-md border md:block`}>
          <CodeView />
        </div>
      </div>
    </div>
  )
}

export default Page
