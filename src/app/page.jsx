"use client"
import SignInDialog from '@/components/SignInDialog'
import { MessageContext } from '@/context/MessageContext'
import userContext from '@/context/userContext'
import { userLoginContext } from '@/context/userLoginContext'
import { suggestions } from '@/data/suggestions'
import { useMutation } from 'convex/react'
import { ArrowRight, Link } from 'lucide-react'
import React, { useContext, useEffect, useState } from 'react'
import { api } from '../../convex/_generated/api'
import { useRouter } from 'next/navigation'

const Home = () => {
  const router = useRouter();
  const [userInput, setUserInput] = useState("");
  const { userDetail, setUserDetail } = useContext(userContext);
  const { messages, setMessages } = useContext(MessageContext)
  const { openDialog, setOpenDialog } = useContext(userLoginContext);
  const createWorkspace = useMutation(api.workspace.CreateWorkspace);


  useEffect(() => {
    console.log(messages)
  }, [messages])

  const onGenerate = async (input) => {
    if (!userDetail.name) {
      setOpenDialog(true);
      setUserInput("");
      return;
    }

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

    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);

    const workspaceId = await createWorkspace({ userId: userDetail._id, messages: [userMsg] })
    router.push("/workspace/" + workspaceId);
    setUserInput("");
  }

  return (
    <div className='w-full h-[94vh] flex justify-center '>
      <div className='mt-50'>
        <h1 className=' text-4xl font-bold'>What do you want to build?</h1>
        <p className=' text-center mt-2 font-medium text-gray-400'>Prompt, run, edit, and deploy full-stack <span className=' font-semibold text-white'>web</span> apps.</p>
        <div className='max-w-xl border bg-white/5 mt-5 rounded-md p-5'>
          <div className='flex '>
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className=' text-[13.5px] outline-none bg-transparent w-full h-20 max-h-35 resize-none'
              placeholder='How can GenPro help you today?'
            />
            {userInput && <ArrowRight onClick={() => onGenerate(userInput)} size={25} className='bg-blue-500 w-9 h-8 p-1.5 rounded-md' />}
          </div>
          <Link size={19} className=' text-white/40' />
        </div>
        <div className='flex gap-3 flex-wrap max-w-xl mt-10'>
          {suggestions.map((suggestion, index) => (
            <h1
              key={index}
              onClick={() => onGenerate(suggestion)}
              className='px-3 py-1 border border-white/30 rounded-full text-xs text-gray-300 hover:text-white transition-all cursor-pointer'>{suggestion}</h1>
          ))}
        </div>
      </div>
      <div className=' absolute bottom-0 flex justify-center items-center'>
        <p className='text-white/40 text-sm pb-2'>AI-generated, for reference only</p>
      </div>
      <SignInDialog openDialog={openDialog} closeDialog={() => setOpenDialog(false)} />
    </div>
  )
}

export default Home