"use client"
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import ReactMarkdown from "react-markdown"
import { LuSparkles } from "react-icons/lu"
import { useGlobalContext } from "@/context/GlobalContext"
import { Skeleton } from "@/components/ui/skeleton"
import Avatar from "@/components/Avatar"
import PromptBox from "@/components/PromptBox"

const FOLLOW_UPS = ["Add a dark mode toggle", "Make it fully responsive", "Add smooth animations", "Add sample data and empty states"];

const ChatView = () => {
    const { projectId } = useParams();
    const { data: session } = useSession();
    const bottomRef = useRef(null);
    const { isLoading, live, selectProject, loadProject, generate, stopGeneration } = useGlobalContext();
    const [userInput, setUserInput] = useState("");

    useEffect(() => {
        loadProject(projectId);
    }, [projectId, loadProject]);

    const messages = selectProject?._id === projectId || isLoading ? selectProject?.messages : undefined;

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: isLoading ? "auto" : "smooth", block: "end" });
    }, [messages, live, isLoading]);

    const send = async (text) => {
        const prompt = (text ?? userInput).trim();
        if (!prompt || isLoading) return;
        setUserInput("");
        const ok = await generate(prompt, projectId);
        if (!ok) setUserInput(prompt); // give the text back so nothing is lost
    };

    const lastMessage = messages?.[messages.length - 1];
    const status = live?.current
        ? `Writing ${live.current}…`
        : live?.order?.length
            ? "Finishing up…"
            : lastMessage?.content
                ? "Planning the build…"
                : "Thinking…";
    const hasFiles = !!selectProject?.fileData && Object.keys(selectProject.fileData).length > 0;

    return (
        <section className="flex h-full min-h-0 flex-col gap-2" aria-label="Chat">
            <div className="hide-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-1" aria-live="polite">
                {!messages && (
                    <>
                        <Skeleton className="h-14 w-full" />
                        <Skeleton className="h-28 w-full" />
                    </>
                )}

                {messages?.map((message, index) =>
                    message.role === "user" ? (
                        <div key={index} className="flex items-start gap-2 rounded-lg border bg-white/[0.06] px-3 py-3 text-sm">
                            <Avatar user={session?.user} size={26} className="mt-0.5 shrink-0" />
                            <p className="min-w-0 whitespace-pre-wrap break-words">{message.content}</p>
                        </div>
                    ) : (
                        <div key={index} className="rounded-lg border bg-white/10 px-3 py-3 text-sm">
                            {message.pending && (
                                <p className="mb-1 flex items-center gap-2 text-xs font-medium text-sky-300">
                                    <span className="relative flex h-2 w-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-400" />
                                    </span>
                                    {status}
                                </p>
                            )}
                            <div className="md-body"><ReactMarkdown>{message.content}</ReactMarkdown></div>
                        </div>
                    )
                )}

                {!isLoading && hasFiles && (
                    <div className="mt-1 flex flex-wrap gap-1.5">
                        {FOLLOW_UPS.map((text) => (
                            <button
                                key={text}
                                onClick={() => send(text)}
                                className="flex cursor-pointer items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[12px] text-white/70 hover:bg-white/10 hover:text-white"
                            >
                                <LuSparkles size={12} /> {text}
                            </button>
                        ))}
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <PromptBox
                value={userInput}
                onChange={setUserInput}
                onSubmit={() => send()}
                loading={isLoading}
                onStop={stopGeneration}
                rows={3}
                placeholder="Ask for a change, e.g. “add a search bar”…"
            />
        </section>
    )
}

export default ChatView
