"use client"
import { useSidebar } from "@/components/ui/sidebar"
import { createNewProject } from "@/config/apiCalls"
import userContext from "@/context/userContext"
import { suggestions } from "@/data/suggestions"
import { ArrowBigRight, ArrowRight, Link, PanelRightClose, PanelRightOpen } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useContext, useState } from "react"
import { toast } from "sonner"

const Home = () => {
  const { userInfo, setUserInfo, projects, setProjects, selectedProject, setSelectedProject } = useContext(userContext)
  const router = useRouter();
  const { toggleSidebar } = useSidebar();
  const [userInput, setUserInput] = useState("");

  const generateResponse = async (input) => {
    const project = {
      title: input.slice(0, 30),
      messages: [{ role: "user", content: input }],
      userId: userInfo._id
    }
    const result = await createNewProject(project);
    if (result.data.success) {
      setSelectedProject(result.data.newProject)
      setProjects(prev => [...prev, result.data.newProject])
      toast(result.data.message)
      router.push(`/project/${result.data.newProject._id}`)
    }
    setUserInput("")
  }
  return (


    <div className='h-[94vh] flex justify-center items-center'>
      <div>
        <h1 className="font-bold text-4xl">What do you want to build?</h1>
        <p className="text-center mt-2 text-white/50 font-medium">Prompt, run, edit, and deploy <span className="text-white">MERN</span> web apps.</p>
        <div className="border bg-white/3 mt-5 h-[150px] rounded-md flex flex-col justify-between p-5">
          <div className="flex">
            <textarea rows={3.5}
              onChange={(e) => setUserInput(e.target.value)}
              value={userInput}
              className="w-full items-center resize-none outline-none text-sm font-medium"
              placeholder="How can GenPro help you today?" />
            {userInput && <div onClick={() => generateResponse(userInput)} className="bg-blue-500 hover:bg-blue-600 h-9 w-10 flex items-center justify-center rounded-md cursor-pointer"> <ArrowRight size={17} /></div>}
          </div>
          <h1 title="Under Maintainance" className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[#ffffff1b]"><Link size={16} className="text-white/60 hover:text-white" /></h1>
        </div>
        <div className="mt-5 font-medium text-white/60">
          <h1 className="mt-10 font-medium ">Suggested Prompts : </h1>
          <div className="flex gap-3 flex-wrap max-w-[478px] mt-2">
            {
              suggestions.map((suggestion, index) => (
                <p key={index} onClick={() => generateResponse(suggestion)} className="border border-white/30 px-2.5 text-[12px] rounded-full py-0.5 hover:bg-white/7 cursor-pointer">{suggestion}</p>
              ))
            }
          </div>
        </div>
      </div>
      <div className=" absolute bottom-1 text-[13px] text-white/60"><span className="text-[15px]">©</span> 2025-{new Date(Date.now()).getFullYear()} <span className="text-white font-semibold">GenPro</span>. All rights reserved.</div>
    </div>

  )
}

export default Home