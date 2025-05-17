"use client"
import { MessageContext } from '@/context/MessageContext';
import userContext from '@/context/userContext'
import { useConvex } from 'convex/react';
import { ArrowRight, Link } from 'lucide-react'
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react'
import { toast } from 'sonner';
import { api } from '../../convex/_generated/api';

const ChatView = () => {
    const { id } = useParams();
    const router = useRouter();
    const convex = useConvex();
    const { userDetail, setUserDetail } = useContext(userContext);
    const { messages, setMessages } = useContext(MessageContext);
    const [userInput, setUserInput] = useState();

    useEffect(() => {
        id && GetWorkspaceData();
    }, [id])

    useEffect(() => {
        console.log(messages)
    }, [messages])

    const GetWorkspaceData = async () => {
        const result = await convex.query(api.workspace.GetWorkspace, {
            workspaceId: id
        })
        console.log(GetWorkspaceData)
        setMessages(result?.messages)
    }

    const onGenerate = (input) => {
        if (userDetail?.token <= 100) {
            toast("Insufficient Tokens", {
                description: "You need at least 100 tokens to generate a response.",
                action: {
                    label: "Buy Tokens",
                    onClick: () => {
                        router.push("/pricing");
                    },
                },
            });
            return;
        }
        setMessages(prev => [...prev, { role: "user", content: input }]);
        setUserInput("");
    }
    return (
        <div className='border-2 border-white h-[93vh] w-full p-2 flex flex-col justify-between '>
            <div className='overflow-y-scroll flex flex-col gap-3'>
                {messages?.length > 0 && messages.map((msg, index) => (
                    msg.role == 'user' ? <p key={index} className='border pl-3 py-3 bg-white/10 text-sm rounded-md flex items-center gap-2'>
                        {userDetail !== undefined && <Image src={userDetail.picture} width={100} height={100} alt='' className='bg-white rounded-full w-7 h-7' />}
                        {msg.content}</p> : <p key={index} className='border pl-3 py-3 bg-white/10 text-sm rounded-md'>{msg.content}</p>
                ))}
            </div>

            <div className='max-w-xl border bg-white/5 mt-5 rounded-md p-5'>
                <div className='flex '>
                    <textarea
                        onChange={(e) => setUserInput(e.target.value)}
                        value={userInput}
                        className=' text-[13.5px] outline-none bg-transparent w-full h-20 max-h-35 resize-none'
                        placeholder='How can GenPro help you today?'
                    />
                    {userInput && <ArrowRight onClick={() => onGenerate(userInput)} size={25} className='bg-blue-500 w-9 h-8 p-1.5 rounded-md' />}
                </div>
                <Link size={19} className=' text-white/40' />
            </div>
        </div>
    )
}

export default ChatView