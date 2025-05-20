"use client"
import { getAiTextResponse, updateMessageByProjectId } from '@/config/apiCalls'
import userContext from '@/context/userContext'
import { ArrowRight, Link } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import React, { useContext, useEffect, useRef, useState } from 'react'
import ReactMarkdown from "react-markdown"

const ChatView = () => {
    const { userInfo, setUserInfo, projects, setProjects, selectedProject, setSelectedProject } = useContext(userContext)
    const [userInput, setUserInput] = useState("");
    const { data: session } = useSession();
    const { projectId } = useParams();
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [selectedProject]);

    const getUserInput = async (input) => {
        const newMessage = {
            role: "user",
            content: input,
        }
        setSelectedProject(prev => ({ ...prev, messages: [...prev.messages, newMessage] }));
        await updateMessageByProjectId(projectId, newMessage);
    }

    const getAiResponse = async (input) => {
        const newMessage = {
            role: "user",
            content: input,
        }
        setSelectedProject(prev => ({ ...prev, messages: [...prev.messages, newMessage] }));
        await updateMessageByProjectId(projectId, newMessage);

        const result = await getAiTextResponse(input);

        if (result.data.success) {
            const aiResponse = {
                role: "model",
                content: result.data.result
            }
            await updateMessageByProjectId(projectId, aiResponse);
            setSelectedProject(prev => ({ ...prev, messages: [...prev.messages, aiResponse] }));
        }
    }

    return (
        <div className='h-[93vh] w-full p-2 flex flex-col justify-between border'>
            <div className='overflow-y-scroll flex flex-col gap-3 hide-scrollbar'>
                {selectedProject?.messages.length > 0 && selectedProject?.messages.map((msg, index) => (
                    msg.role == 'user' ? <p key={index} className='border px-1.5 py-3 bg-white/10 text-sm rounded-md flex items-center gap-2'>
                        {session?.user && <Image src={session?.user.image} width={30} height={10} alt="profile" className="bg-white rounded-full" />}
                        {msg.content}</p> : <h1 key={index} className='border px-2 py-3 bg-white/10 text-sm rounded-md'><ReactMarkdown>{msg.content}</ReactMarkdown></h1>
                ))}
                <div ref={bottomRef} />
            </div>
            <div className='max-w-xl border bg-white/5 mt-5 rounded-md p-5'>
                <div className='flex '>
                    <textarea
                        onChange={(e) => setUserInput(e.target.value)}
                        value={userInput}
                        className=' text-[13.5px] outline-none bg-transparent w-full h-20 max-h-35 resize-none'
                        placeholder='How can GenPro help you today?'
                    />
                    {userInput && <ArrowRight onClick={() => getAiResponse(userInput)} size={25} className='bg-blue-500 w-9 h-8 p-1.5 rounded-md' />}
                </div>
                <Link size={19} className=' text-white/40' />
            </div>

        </div>
    )
}

export default ChatView