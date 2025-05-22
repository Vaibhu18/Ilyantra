"use client"
import { useGlobalContext } from "@/context/GlobalContext";
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackFileExplorer, SandpackPreview } from "@codesandbox/sandpack-react";
import { useRef, useState } from "react";

const CodeView = () => {
    const previewRef = useRef()
    const [files, setFiles] = useState();
    const [activeTab, setActiveTab] = useState('code');
    const { sideBar, toggleSideba, isLoading, setIsLoading, selectProject, setSelectProject, projects, setProjects } = useGlobalContext();
    console.log(selectProject?.fileData)
    return (
        <>
            <div>
                <div className="bg-[#181818] w-full border p-0.5">
                    <div className="flex items-center flex-wrap shrink-0 p-0.5 bg-black w-[140px] gap-3 justify-center rounded-full">
                        <h2
                            onClick={() => setActiveTab('code')}
                            className={` text-sm cursor-pointer ${activeTab == 'code' && 'text-blue-500 bg-[#006aff5d] p-1 px-2 rounded-full font-medium'}`}>Code</h2>
                        <h2
                            onClick={() => setActiveTab('preview')}
                            className={` text-sm cursor-pointer ${activeTab == 'preview' && 'text-blue-500 bg-[#006aff5d] p-1 px-2 rounded-full font-medium'}`}>Preview</h2>
                    </div>
                </div>
                <SandpackProvider
                    template="react"
                    theme={"dark"}
                    files={selectProject?.fileData || null}
                    customSetup={{
                        dependencies: {
                            "postcss": "^8",
                            "tailwindcss": "^3.4.1",
                            autoprefixer: "^10.0.0",
                            "uuid4": "^2.0.3",
                            "tailwind-merge": "^2.4.0",
                            "tailwindcss-animate": "^1.0.7",
                            "lucide-react": "^0.469.0",
                            "react-router-dom": "^7.1.1",
                            "firebase": "^11.1.0",
                            "@google/generative-ai": "^0.21.0",
                            "date-fns": "^4.1.0",
                            "react-chartjs-2": "^5.3.0",
                            "chart.js": "^4.4.7",
                        }
                    }}
                    options={{
                        externalResources: ["https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"]
                    }}
                >
                    <SandpackLayout>
                        {activeTab == 'code' ? <>
                            <SandpackFileExplorer style={{ height: "88vh" }} />
                            <SandpackCodeEditor style={{ height: "88vh" }} />
                        </> : <>
                            <SandpackPreview
                                ref={previewRef}
                                style={{ height: "88vh" }}
                                showNavigator={true} />
                        </>}
                    </SandpackLayout>
                </SandpackProvider>
            </div>
        </>
    )
}

export default CodeView