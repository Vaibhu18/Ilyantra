"use client"
import { ArrowRight, Link } from 'lucide-react'
import Image from 'next/image'
import ReactMarkdown from "react-markdown"
import { Skeleton } from "@/components/ui/skeleton"
import React, { useEffect, useRef, useState } from 'react'
import { useGlobalContext } from '@/context/GlobalContext'
import { useParams, useRouter } from 'next/navigation'
import { getAiFilesResponse, getAiTextResponse, getProjectByProjectId, updateProjectByProjectId } from '@/lib/apiCalls'
import { useSession } from 'next-auth/react'

const ChatView = () => {
    const { projectId } = useParams();
    const { data: session } = useSession();
    const router = useRouter();
    const bottomRef = useRef(null);
    const { sideBar, toggleSideba, isLoading, setIsLoading, selectProject, setSelectProject, setProjects } = useGlobalContext();
    const [userInput, setUserInput] = useState("")

    const userInputHandle = async (input) => {
        setIsLoading(true)
        setSelectProject(prev => ({ ...prev, messages: [...prev.messages, { role: "user", content: input }] }))

        const aiResp = await getAiTextResponse(input + JSON.stringify(selectProject?.fileData))
        setSelectProject(prev => ({ ...prev, messages: [...prev.messages, { role: "model", content: aiResp.data.result }] }))

        const aiFileResp = await getAiFilesResponse(input + JSON.stringify(selectProject?.fileData))
        setSelectProject(prev => ({ ...prev, fileData: aiFileResp.data.files }))

        const result = await updateProjectByProjectId(projectId, [{ role: "user", content: input }, { role: "model", content: aiResp.data.result }], aiFileResp.data.files)
        setIsLoading(false)
        setUserInput("")
    }

    const isAuthenticated = async () => {
        const result = await getProjectByProjectId(projectId);
        if (result.data.success) {
            setSelectProject(result.data.project)
        } else {
            router.push("/")
        }
    }

    useEffect(() => {
        isAuthenticated();
    }, [projectId])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [selectProject]);
    return (
        <div className='h-[93.2vh] flex flex-col justify-between'>
            <div className='overflow-y-scroll flex flex-col gap-2 hide-scrollbar p-2'>

                {selectProject?.messages.map((message, index) => (

                    message.role == "user" ? <div key={index} className='border px-2 py-3 bg-white/8 text-sm rounded-md flex items-center gap-2'>
                        {session?.user && <Image src={session.user.image} width={30} height={10} alt="profile" className="bg-white rounded-full" />}
                        {message.content}
                    </div> : <div key={index} className='border px-2 py-3 bg-white/10 text-sm rounded-md'><ReactMarkdown>{message.content}</ReactMarkdown></div>

                ))}

                {isLoading && (
                    <Skeleton className="flex items-center h-[10px] border px-2 py-5 rounded-md text-sm text-white/50">
                        Loading...
                    </Skeleton>
                )}
                <div ref={bottomRef} />
            </div>

            <div className="border bg-white/3 mt-5 h-[150px] rounded-md flex flex-col justify-between py-5 px-3 w-full">
                <div className="flex gap-2 w-full">
                    <textarea rows={4.5}
                        onChange={(e) => setUserInput(e.target.value)}
                        value={userInput}
                        className="w-full items-center resize-none outline-none text-[13px] md:text-sm font-medium"
                        placeholder="How can GenPro help you today?" />
                    {userInput.trim() && <div onClick={() => userInputHandle(userInput)} className="bg-blue-500 hover:bg-blue-600 h-9 w-10 flex items-center justify-center rounded-md cursor-pointer"> <ArrowRight size={17} /></div>}
                </div>
                <h1 title="Under Maintainance" className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[#ffffff1b]"><Link size={16} className="text-white/60 hover:text-white" /></h1>
            </div>
        </div>
    )
}

export default ChatView