"use client"
import React, { useContext, useEffect, useState } from 'react'
import { useSidebar } from './ui/sidebar';
import Link from 'next/link';
import { Trash } from 'lucide-react';
import { MessageContext } from '@/context/MessageContext';
import userContext from '@/context/userContext';
import { useConvex } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { ChatHistoryContext } from '@/context/ChatHistoryContext';

const RecentChats = () => {
    const { toggleSidebar } = useSidebar();
    const [chats, setChats] = useState()
    const convex = useConvex();
    const { messages, setMessages } = useContext(MessageContext);
    const { userDetail, setUserDetail } = useContext(userContext);
    const { chatHistory, setChatHistory } = useContext(ChatHistoryContext);


    const GetWorkspace = async () => {
        const result = await convex.query(api.workspace.GetAllWorkspace, {
            userId: userDetail?._id
        });
        setChatHistory(result);
    }

    useEffect(() => {
        userDetail?._id && GetWorkspace()
    }, [userDetail?._id])
    return (
        <div>
            <h1 className="my-2 text-[17px] font-semibold">Your Chats</h1>
            <div className="w-full flex flex-col gap-2">
                {chatHistory.length > 0 ? chatHistory.map((chat, index) => (
                    <div key={index} className='flex items-center gap-3 px-2 py-2 rounded-md bg-white/7 hover:bg-white/10 '>
                        <Link href={`/workspace/${chat._id}`} onClick={toggleSidebar} className=" w-[170px] truncate">
                            <p className="truncate text-[13px] font-medium">{chat.name}</p>
                        </Link>
                        <Trash size={20} className=" hover:text-red-600 cursor-pointer" />
                    </div>
                )) : <div className='text-sm text-white/50'>
                    No previous conversations
                </div>}



            </div>
        </div>
    )
}

export default RecentChats