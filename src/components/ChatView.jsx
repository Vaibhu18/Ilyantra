import { ArrowRight, Link } from 'lucide-react'
import Image from 'next/image'
import ReactMarkdown from "react-markdown"
import React from 'react'

const ChatView = () => {
    const user = { name: "vaibhav", email: "vaibhu@gmail.com", picture: "https://documents.iplt20.com/ipl/IPLHeadshot2025/2.png" }
    return (
        <div className='h-[93.2vh] flex flex-col justify-between'>
            <div className='overflow-y-scroll flex flex-col gap-2 hide-scrollbar p-2'>

                <div className='border px-2 py-3 bg-white/8 text-sm rounded-md flex items-center gap-2'>
                    <Image src={user.picture} width={30} height={10} alt="profile" className="bg-white rounded-full" />
                    Create a react app with navigation bar and also want dashboard
                </div>
                <div className='border px-2 py-3 bg-white/10 text-sm rounded-md'>
                    <ReactMarkdown>{"**i am** creating react app"}</ReactMarkdown>
                </div>
            </div>

            <div className="border bg-white/3 mt-5 h-[150px] rounded-md flex flex-col justify-between p-5 w-full">
                <div className="flex w-full">
                    <textarea rows={4.5}
                        className="w-full items-center resize-none outline-none text-[13px] md:text-sm font-medium"
                        placeholder="How can GenPro help you today?" />
                    <div className="bg-blue-500 hover:bg-blue-600 h-9 w-10 flex items-center justify-center rounded-md cursor-pointer"> <ArrowRight size={17} /></div>
                </div>
                <h1 title="Under Maintainance" className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[#ffffff1b]"><Link size={16} className="text-white/60 hover:text-white" /></h1>
            </div>
        </div>
    )
}

export default ChatView