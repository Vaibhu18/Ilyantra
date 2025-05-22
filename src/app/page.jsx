"use client"
import { useGlobalContext } from "@/context/GlobalContext";
import { suggestions } from "@/data/suggestions";
import { createNewProject, getAiFilesResponse, getAiTextResponse } from "@/lib/apiCalls";
import { ArrowRight, Link } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ColorRing } from "react-loader-spinner";

const Home = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const { sideBar, toggleSideba, isLoading, setIsLoading, selectProject, setSelectProject, setProjects } = useGlobalContext();
  const [userInput, setUserInput] = useState("");

  const userInputHandle = async (input) => {

    if (!session?.user) {
      toast("Login to continue")
      return;
    }

    setSelectProject(null);
    setIsLoading(true)
    const aiResp = await getAiTextResponse(input)
    const aiFileResp = await getAiFilesResponse(input)
    console.log(aiFileResp.data)
    const newProject = {
      message: [
        {
          role: "user",
          content: input
        }, {
          role: "model",
          content: aiResp.data.result
        }
      ],
      userId: session.user.id,
      title: aiFileResp.data.projectTitle,
      fileData: aiFileResp.data.files
    }
    const result = await createNewProject(newProject);
    if (result.data.success) {
      setIsLoading(false)
      setSelectProject(result.data.newProject);
      setProjects(prev => ([...prev, result.data.newProject]))
      router.push(`/project/${result.data.newProject._id}`)
    }
  }

  return (
    <div className="w-full h-[94vh] flex flex-col items-center ">

      {isLoading && <div className=" absolute top-20 flex items-center">
        <ColorRing
          visible={true}
          height="50"
          width="50"
          ariaLabel="color-ring-loading"
          wrapperStyle={{}}
          wrapperClass="color-ring-wrapper"
          colors={["#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#fff"]}
        /> Creating new project
      </div>}

      <h1 className="font-bold text-2xl md:text-4xl mt-50">What do you want to build?</h1>
      <p className="text-center text-[13px] md:text-lg mt-2 text-white/50 font-medium">Prompt, run, edit, and deploy <span className="text-white">MERN</span> web apps.</p>

      <div className="border bg-white/3 mt-5 h-[150px] rounded-md flex flex-col justify-between p-5">
        <div className="flex w-[300px] md:w-[450px]">
          <textarea rows={3.5}
            onChange={(e) => setUserInput(e.target.value)}
            value={userInput}
            className="w-full items-center resize-none outline-none text-[13px] md:text-sm font-medium"
            placeholder="How can GenPro help you today?" />
          {userInput.trim() && <div onClick={() => userInputHandle(userInput)} className="bg-blue-500 hover:bg-blue-600 h-9 w-10 flex items-center justify-center rounded-md cursor-pointer">
            <ArrowRight size={17} />
          </div>}
        </div>
        <h1 title="Under Maintainance" className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[#ffffff1b]">
          <Link size={16} className="text-white/60 hover:text-white" />
        </h1>
      </div>

      <div className="mt-5 font-medium text-white/60">
        <h1 className="mt-5 font-medium ">Suggested Prompts : </h1>
        <div className="flex gap-3 flex-wrap max-w-[350px] md:max-w-[480px] mt-2">
          {
            suggestions.map((suggestion, index) => (
              <p key={index} onClick={() => userInputHandle(suggestion)} className="border border-white/30 px-2.5 text-[12px] rounded-full py-0.5 hover:bg-white/7 cursor-pointer">{suggestion}</p>
            ))
          }
        </div>
      </div>
      <div className=" absolute bottom-1 text-[13px] text-white/60"><span className="text-[15px]">©</span> 2025-{2025 < new Date(Date.now()).getFullYear() ? new Date(Date.now()).getFullYear() : null} <span className="text-white font-semibold">GenPro</span>. All rights reserved.</div>
    </div>
  )
}

export default Home
